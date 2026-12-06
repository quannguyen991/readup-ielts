import type { getSupabaseAdmin } from '@/lib/supabase-admin';
import { longestStreak, type DayLog } from '@/services/gamification/points';
import { GIFTS, type Gift } from './catalog';
import {
  EMPTY_PARTS,
  QUALIFY_ACTIVE_DAYS,
  cappedMinutes,
  cappedQuestions,
  countActiveDays,
  evaluateStages,
  unlockedGiftIds,
  type GiftStats,
  type PartCounts,
  type StageStatus,
} from './rules';
import { STAGES } from './stages';

/**
 * Phần chạm CSDL của Tủ quà. Luật chấm đợt nằm ở `rules.ts` (hàm thuần); ở đây chỉ đọc số liệu của người dùng,
 * chốt "bạn được mời hợp lệ", và nhớ các đợt đã xong để không thu lại.
 *
 * Đợt đã xong được ghi vào `user_state` khoá 'gifts' (khoá lạ với bộ đồng bộ phía máy, nên không bị máy ghi đè):
 * đứt chuỗi hay số liệu tụt cũng không mất quà đã nhận.
 */

type Admin = ReturnType<typeof getSupabaseAdmin>;

export type GiftMemory = {
  /** Mã các đợt đã xong. */
  stagesDone: string[];
};

const EMPTY_MEMORY: GiftMemory = { stagesDone: [] };

async function loadDaily(admin: Admin, userId: string): Promise<Record<string, DayLog>> {
  const { data } = await admin
    .from('user_state')
    .select('daily:payload->daily')
    .eq('user_id', userId)
    .eq('store_key', 'study')
    .maybeSingle();
  return ((data as unknown as { daily: Record<string, DayLog> | null } | null)?.daily) ?? {};
}

async function loadFrozen(admin: Admin, userId: string): Promise<string[]> {
  const { data } = await admin
    .from('user_state')
    .select('frozen:payload->frozenDays')
    .eq('user_id', userId)
    .eq('store_key', 'reward')
    .maybeSingle();
  const frozen = (data as unknown as { frozen: unknown } | null)?.frozen;
  return Array.isArray(frozen) ? frozen.filter((d): d is string => typeof d === 'string') : [];
}

/** Lấy một mảng nằm trong payload của một kho (ví dụ `sessions`, `attempts`, `submissions`). */
async function loadList(admin: Admin, userId: string, store: string, key: string): Promise<unknown[]> {
  const { data } = await admin.from('user_state').select('list:payload->' + key).eq('user_id', userId).eq('store_key', store).maybeSingle();
  const list = (data as unknown as { list: unknown } | null)?.list;
  return Array.isArray(list) ? list : [];
}

/**
 * Số phần làm trọn vẹn theo kỹ năng, từ các kho đã đồng bộ:
 * đọc = lượt bài đọc không phải SAT, nghe = `listening.attempts`, nói = `speaking.attempts`,
 * viết = `writing.submissions`, SAT = bộ SAT Math (`math.sessions`) + lượt bài đọc SAT.
 * Kho nói và nghe đồng bộ giữ 50 và 100 lượt mới nhất, nên mọi mốc của đợt phải nằm dưới các trần đó.
 */
async function loadPartCounts(admin: Admin, userId: string): Promise<PartCounts> {
  const [study, listening, speaking, writing, math] = await Promise.all([
    loadList(admin, userId, 'study', 'sessions'),
    loadList(admin, userId, 'listening', 'attempts'),
    loadList(admin, userId, 'speaking', 'attempts'),
    loadList(admin, userId, 'writing', 'submissions'),
    loadList(admin, userId, 'math', 'sessions'),
  ]);
  const isSat = (s: unknown) => (s as { exam?: string } | null)?.exam === 'sat';
  return {
    ...EMPTY_PARTS,
    reading: study.filter((s) => !isSat(s)).length,
    listening: listening.length,
    speaking: speaking.length,
    writing: writing.length,
    sat: math.length + study.filter(isSat).length,
  };
}

export async function loadMemory(admin: Admin, userId: string): Promise<GiftMemory> {
  const { data } = await admin.from('user_state').select('payload').eq('user_id', userId).eq('store_key', 'gifts').maybeSingle();
  const p = (data as { payload?: Partial<GiftMemory> } | null)?.payload;
  const done = Array.isArray(p?.stagesDone) ? p!.stagesDone!.filter((x): x is string => typeof x === 'string') : [];
  return { ...EMPTY_MEMORY, stagesDone: done };
}

export async function saveMemory(admin: Admin, userId: string, memory: GiftMemory): Promise<void> {
  await admin.from('user_state').upsert({ user_id: userId, store_key: 'gifts', payload: memory }, { onConflict: 'user_id,store_key' });
}

/** Người này đã học đủ số ngày khác nhau để tính là bạn được mời "hợp lệ" chưa. */
export async function isQualifiedLearner(admin: Admin, userId: string): Promise<boolean> {
  return countActiveDays(await loadDaily(admin, userId)) >= QUALIFY_ACTIVE_DAYS;
}

/** Chốt các lượt mời còn treo; trả về số lượt hợp lệ. Lượt đã chốt trước đó giữ nguyên. */
async function qualifiedInviteCount(admin: Admin, userId: string): Promise<number> {
  const { data } = await admin.from('referrals').select('invited_id, qualified_at').eq('referrer_id', userId);
  const rows = (data ?? []) as { invited_id: string; qualified_at: string | null }[];
  let qualified = rows.filter((r) => r.qualified_at).length;
  for (const row of rows.filter((r) => !r.qualified_at)) {
    if (await isQualifiedLearner(admin, row.invited_id)) {
      await admin.from('referrals').update({ qualified_at: new Date().toISOString() }).eq('invited_id', row.invited_id).is('qualified_at', null);
      qualified += 1;
    }
  }
  return qualified;
}

export type GiftsSnapshot = {
  stats: GiftStats;
  statuses: StageStatus[];
  gifts: (Gift & { unlocked: boolean; stageId: string })[];
  newlyDone: string[];
};

/** Tính số liệu, chấm các đợt, nhớ đợt vừa xong, trả về ảnh chụp để vẽ Tủ quà. */
export async function snapshot(admin: Admin, userId: string): Promise<GiftsSnapshot> {
  const [daily, frozen, memory, parts, invites] = await Promise.all([
    loadDaily(admin, userId),
    loadFrozen(admin, userId),
    loadMemory(admin, userId),
    loadPartCounts(admin, userId),
    qualifiedInviteCount(admin, userId),
  ]);

  const stats: GiftStats = {
    activeDays: countActiveDays(daily),
    longestStreak: longestStreak(daily, frozen),
    questions: cappedQuestions(daily),
    minutes: cappedMinutes(daily),
    invites,
    parts,
  };

  const statuses = evaluateStages(stats, memory.stagesDone);
  const done = new Set(memory.stagesDone);
  const newlyDone: string[] = [];
  for (const st of statuses) {
    if (st.complete && !done.has(st.id)) {
      done.add(st.id);
      newlyDone.push(st.id);
    }
  }
  if (newlyDone.length) await saveMemory(admin, userId, { stagesDone: [...done] });

  const unlocked = unlockedGiftIds(statuses);
  const stageOf = new Map<string, string>();
  for (const s of STAGES) for (const g of s.gifts) stageOf.set(g, s.id);
  const gifts = GIFTS.map((g) => ({ ...g, unlocked: unlocked.has(g.id), stageId: stageOf.get(g.id) ?? '' }));
  return { stats, statuses, gifts, newlyDone };
}

/** Quà này đã mở chưa (nhớ ở máy chủ hoặc tính lại ngay, để người vừa xong đợt không phải đợi). */
export async function isGiftUnlocked(admin: Admin, userId: string, giftId: string): Promise<boolean> {
  const memory = await loadMemory(admin, userId);
  const stage = STAGES.find((s) => s.gifts.includes(giftId));
  if (!stage) return false;
  if (memory.stagesDone.includes(stage.id)) return true;
  const snap = await snapshot(admin, userId);
  return !!snap.gifts.find((g) => g.id === giftId)?.unlocked;
}
