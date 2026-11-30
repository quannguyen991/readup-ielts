import { useEffect, useRef } from 'react';
import { create } from 'zustand';

import { forgetMerged, markMerged, pushAll, registerSyncedStore, resetSyncedStores, syncAll } from '@/services/sync/engine';
import { readOwner, writeOwner } from '@/services/sync/owner';
import { registerAllSyncedStores } from '@/services/sync/stores';
import { courseSyncStore } from './useCourseStore';
import { useAuthStore } from './useAuthStore';
import { flushPersist } from './persist';
import { useMathStore } from './useMathStore';
import { useStudyStore } from './useStudyStore';
import { useVocabStore } from './useVocabStore';
import { useTopicStudyStore } from './useTopicStudyStore';
import { useGameStore } from './useGameStore';
import { useRewardStore } from './useRewardStore';
import { useBillingStore } from './useBillingStore';
import { useWeeklyStore } from './useWeeklyStore';
import { useSatRwStore } from './useSatRwStore';
import { useRoadmapStore } from './useRoadmapStore';
import { useLevelPlanStore } from './useLevelPlanStore';
import { useHsaStore } from './useHsaStore';
import { useTravelStore } from './useTravelStore';
import { useStudyAbroadStore } from './useStudyAbroadStore';

/**
 * Điều phối đồng bộ.
 *
 * BA THỜI ĐIỂM ĐỒNG BỘ, và chỉ ba:
 *
 *   1. Ngay sau khi đăng nhập — gộp hai chiều. Đây là lần quan trọng nhất: nó
 *      mang dữ liệu đang có trên máy vào tài khoản và kéo dữ liệu cũ về.
 *   2. Sau mỗi thay đổi, hoãn 8 giây — chỉ đẩy lên. Hoãn vì làm xong một bài là
 *      hàng loạt thay đổi liên tiếp; đẩy từng cái là hàng chục lượt ghi cho một
 *      việc.
 *   3. Khi người dùng tự bấm nút trong Cài đặt.
 *
 * KHÔNG đồng bộ theo chu kỳ. Một app học bài không có gì đổi khi người dùng
 * đang đọc, nên đánh thức mạng mỗi phút chỉ tốn pin.
 */

export type SyncStatus = 'idle' | 'syncing' | 'ok' | 'error';

type SyncState = {
  status: SyncStatus;
  lastSyncedAt: string | null;
  message: string | null;
  syncNow: (userId: string, mode?: 'merge' | 'push') => Promise<void>;
  reset: () => void;
};

export const useSyncStore = create<SyncState>()((set) => ({
  status: 'idle',
  lastSyncedAt: null,
  message: null,

  syncNow: async (userId, mode = 'merge') => {
    if (!userId) return;
    set({ status: 'syncing', message: null });

    const result = mode === 'merge' ? await syncAll(userId) : await pushAll(userId);

    if (result.ok) {
      if (mode === 'merge') markMerged(userId);
      set({ status: 'ok', lastSyncedAt: new Date().toISOString(), message: null });
      return;
    }

    // Chưa cấu hình máy chủ không phải lỗi — đó là trạng thái bình thường của
    // bản chạy cục bộ. Hiện chữ đỏ ở đây chỉ làm người dùng tưởng app hỏng.
    set({
      status: result.reason === 'not_configured' ? 'idle' : 'error',
      message: result.reason === 'not_configured' ? null : result.message,
    });
  },

  reset: () => set({ status: 'idle', lastSyncedAt: null, message: null }),
}));

/** Hoãn 8 giây sau thay đổi cuối cùng rồi mới đẩy lên. */
const PUSH_DEBOUNCE_MS = 8_000;

/**
 * Gắn một lần ở layout gốc.
 *
 * Đăng ký store trước khi lắng nghe, vì lần gộp đầu tiên có thể xảy ra ngay lập
 * tức nếu phiên đăng nhập đã được khôi phục từ ổ đĩa.
 */
registerAllSyncedStores();
registerSyncedStore(courseSyncStore);

export function useSyncBootstrap() {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const status = useAuthStore((s) => s.status);
  const syncNow = useSyncStore((s) => s.syncNow);
  const reset = useSyncStore((s) => s.reset);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousUser = useRef<string | null>(null);

  // Gộp hai chiều ngay khi có phiên đăng nhập. Đổi sang tài khoản khác thì xoá dữ liệu học
  // của người trước khỏi máy trước khi gộp, để không ai nhận lịch sử của người khác.
  useEffect(() => {
    if (status !== 'signed_in' || !userId) {
      const leaving = previousUser.current;
      if (leaving) {
        previousUser.current = null;
        // Đăng xuất: đẩy nốt thay đổi lên tài khoản, rồi mới xoá khỏi máy. Đẩy lỗi thì giữ
        // nguyên dữ liệu và chủ sở hữu để không mất gì; lần đăng nhập sau sẽ tự xử lý.
        void (async () => {
          const pushed = await pushAll(leaving);
          forgetMerged(leaving);
          reset();
          if (pushed.ok && resetSyncedStores().ok) await writeOwner(null);
        })();
      }
      return;
    }
    if (previousUser.current === userId) return;
    previousUser.current = userId;
    void (async () => {
      const owner = await readOwner();
      if (owner && owner !== userId) {
        const cleared = resetSyncedStores();
        if (!cleared.ok) {
          useSyncStore.setState({ status: 'error', message: 'Không xoá được dữ liệu của tài khoản trước trên máy này. Hãy tải lại trang rồi thử lại.' });
          return;
        }
      }
      await writeOwner(userId);
      await syncNow(userId, 'merge');
    })();
  }, [reset, status, syncNow, userId]);

  // Đẩy lên sau khi ngừng thao tác.
  useEffect(() => {
    if (status !== 'signed_in' || !userId) return;

    const schedule = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void syncNow(userId, 'push'), PUSH_DEBOUNCE_MS);
    };

    // Tab ẩn / đóng: đẩy NGAY thay vì chờ 8 giây, để học xong rồi thoát không mất lịch ôn ở máy khác.
    const flushNow = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'hidden') return;
      if (!timer.current) return;
      clearTimeout(timer.current);
      timer.current = null;
      flushPersist();
      void syncNow(userId, 'push');
    };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', flushNow);

    const unsubscribers = [
      () => {
        if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', flushNow);
      },
      useMathStore.subscribe(schedule),
      useStudyStore.subscribe(schedule),
      useVocabStore.subscribe(schedule),
      useTopicStudyStore.subscribe(schedule),
      // Đổi quà, vé gói, XP trận đấu, đề tuần… cũng phải được đẩy lên, không chờ lần học kế tiếp.
      useGameStore.subscribe(schedule),
      useRewardStore.subscribe(schedule),
      useBillingStore.subscribe(schedule),
      useWeeklyStore.subscribe(schedule),
      useSatRwStore.subscribe(schedule),
      useRoadmapStore.subscribe(schedule),
      useLevelPlanStore.subscribe(schedule),
      // HSA: đổi hồ sơ, đánh dấu xong bài, lưu kế hoạch hay lượt làm bài đều phải lên tài khoản, không chờ store khác đổi.
      useHsaStore.subscribe(schedule),
      useTravelStore.subscribe(schedule),
      useStudyAbroadStore.subscribe(schedule),
    ];

    return () => {
      if (timer.current) clearTimeout(timer.current);
      for (const off of unsubscribers) off();
    };
  }, [status, syncNow, userId]);
}

export function useSyncLabel(): string {
  const status = useSyncStore((s) => s.status);
  const lastSyncedAt = useSyncStore((s) => s.lastSyncedAt);
  const message = useSyncStore((s) => s.message);

  if (status === 'syncing') return 'Đang đồng bộ…';
  if (status === 'error') return message ?? 'Đồng bộ lỗi';
  if (lastSyncedAt) {
    return `Đã đồng bộ lúc ${new Date(lastSyncedAt).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }
  return 'Chưa đồng bộ';
}
