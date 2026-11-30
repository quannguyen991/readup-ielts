import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { STORAGE_PREFIX, storage } from './persist';

/**
 * Chỉ tiêu từ vựng mỗi ngày (`services/vocab/level-plan.ts`): chỉ lưu NGÀY BẮT ĐẦU và NGÀY XONG của từng phần.
 * Phần nào đã xong thì suy ra từ dữ liệu học thật mỗi lần mở trang, không lưu ở đây — nên học ở màn nào
 * (Lật thẻ, Quiz, ôn cách quãng…) tiến độ cũng tự cập nhật.
 */
export type LevelPlanState = {
  startDate: string | null;
  /** Mã phần (`<chủ đề>--B1`) → ngày xong (YYYY-MM-DD theo giờ máy). */
  completedAt: Record<string, string>;
  start: (day: string) => void;
  setCompletedAt: (next: Record<string, string>) => void;
  reset: () => void;
};

export { mergeLevelPlan, type LevelPlanPayload } from '@/services/vocab/level-plan';

export const useLevelPlanStore = create<LevelPlanState>()(
  persist(
    (set) => ({
      startDate: null,
      completedAt: {},
      start: (day) => set((s) => (s.startDate ? s : { startDate: day })),
      setCompletedAt: (next) => set({ completedAt: next }),
      reset: () => set({ startDate: null, completedAt: {} }),
    }),
    {
      name: `${STORAGE_PREFIX}level-plan`,
      storage: storage<LevelPlanState>(),
      version: 1,
      partialize: (s) => ({ startDate: s.startDate, completedAt: s.completedAt }) as LevelPlanState,
    },
  ),
);
