import { STAGES, previousStage, type IeltsSkill, type Mission, type Stage } from './stages';

/**
 * Luật chấm đợt nhiệm vụ — HÀM THUẦN, không chạm mạng hay kho, để test được từng mốc.
 * Số liệu (`GiftStats`) do `/api/gifts` tính từ nhật ký học đã đồng bộ rồi đưa vào đây.
 */

/** Trần mỗi ngày khi cộng dồn: chặn cày một buổi chiều lấy cả đợt. */
export const DAILY_QUESTION_CAP = 100;
export const DAILY_MINUTE_CAP = 120;
/** Bạn được mời phải học đủ ngần này ngày khác nhau mới tính là "hợp lệ". */
export const QUALIFY_ACTIVE_DAYS = 3;

export type PartCounts = Record<IeltsSkill, number> & { sat: number };

export type GiftStats = {
  /** Số ngày có học thật. */
  activeDays: number;
  /** Chuỗi ngày dài nhất từng đạt. */
  longestStreak: number;
  /** Tổng câu đã làm, mỗi ngày tính tối đa `DAILY_QUESTION_CAP`. */
  questions: number;
  /** Tổng phút học, mỗi ngày tính tối đa `DAILY_MINUTE_CAP`. */
  minutes: number;
  /** Số bạn được mời đã học đủ ngày. */
  invites: number;
  /** Số phần làm trọn vẹn theo kỹ năng. */
  parts: PartCounts;
};

export const EMPTY_PARTS: PartCounts = { writing: 0, speaking: 0, listening: 0, reading: 0, sat: 0 };
export const EMPTY_STATS: GiftStats = { activeDays: 0, longestStreak: 0, questions: 0, minutes: 0, invites: 0, parts: EMPTY_PARTS };

// ------------------------------------------------------------------ nhật ký ngày

export type DayLike = { minutes?: number; questions?: number; wordsReviewed?: number; events?: number };

/** Một ngày có học thật: phút, câu, từ ôn hoặc việc đã xong — cùng luật với chuỗi ngày. */
export function isRealDay(day: DayLike | undefined | null): boolean {
  if (!day) return false;
  return (day.minutes ?? 0) > 0 || (day.questions ?? 0) > 0 || (day.wordsReviewed ?? 0) > 0 || (day.events ?? 0) > 0;
}

export function countActiveDays(daily: Record<string, DayLike> | null | undefined): number {
  if (!daily) return 0;
  let n = 0;
  for (const day of Object.values(daily)) if (isRealDay(day)) n += 1;
  return n;
}

/** Tổng câu, mỗi ngày bị cắt ở `DAILY_QUESTION_CAP`. */
export function cappedQuestions(daily: Record<string, DayLike> | null | undefined): number {
  if (!daily) return 0;
  let total = 0;
  for (const day of Object.values(daily)) total += Math.min(DAILY_QUESTION_CAP, Math.max(0, day?.questions ?? 0));
  return total;
}

/** Tổng phút, mỗi ngày bị cắt ở `DAILY_MINUTE_CAP`. */
export function cappedMinutes(daily: Record<string, DayLike> | null | undefined): number {
  if (!daily) return 0;
  let total = 0;
  for (const day of Object.values(daily)) total += Math.min(DAILY_MINUTE_CAP, Math.max(0, day?.minutes ?? 0));
  return total;
}

// ------------------------------------------------------------------ chấm nhiệm vụ

export type MissionProgress = {
  mission: Mission;
  met: boolean;
  have: number;
  need: number;
  /** Với nhiệm vụ phần: tiến độ tối thiểu từng kỹ năng (chỉ những kỹ năng bị đòi). */
  perSkill?: { skill: IeltsSkill; have: number; need: number }[];
};

const SKILLS: IeltsSkill[] = ['writing', 'speaking', 'listening', 'reading'];

function ieltsParts(p: PartCounts): number {
  return p.writing + p.speaking + p.listening + p.reading;
}

export function missionProgress(m: Mission, s: GiftStats): MissionProgress {
  switch (m.kind) {
    case 'days':
      return { mission: m, met: s.activeDays >= m.need, have: Math.min(s.activeDays, m.need), need: m.need };
    case 'streak':
      return { mission: m, met: s.longestStreak >= m.need, have: Math.min(s.longestStreak, m.need), need: m.need };
    case 'questions':
      return { mission: m, met: s.questions >= m.need, have: Math.min(s.questions, m.need), need: m.need };
    case 'hours': {
      const hours = Math.floor(s.minutes / 60);
      return { mission: m, met: hours >= m.need, have: Math.min(hours, m.need), need: m.need };
    }
    case 'invites':
      return { mission: m, met: s.invites >= m.need, have: Math.min(s.invites, m.need), need: m.need };
    case 'satParts':
      return { mission: m, met: s.parts.sat >= m.need, have: Math.min(s.parts.sat, m.need), need: m.need };
    case 'parts': {
      const total = ieltsParts(s.parts);
      const perSkill = SKILLS.filter((k) => (m.min?.[k] ?? 0) > 0).map((k) => ({
        skill: k,
        have: Math.min(s.parts[k], m.min![k]!),
        need: m.min![k]!,
      }));
      const met = total >= m.need && perSkill.every((p) => s.parts[p.skill] >= p.need);
      return { mission: m, met, have: Math.min(total, m.need), need: m.need, perSkill };
    }
  }
}

export type StageStatus = {
  id: string;
  missions: MissionProgress[];
  /** Mọi nhiệm vụ của đợt đã đủ (không tính đợt trước). */
  missionsDone: boolean;
  /** Đợt trước (nếu có) đã xong, tức đợt này đang mở. */
  open: boolean;
  /** Đã xong: nhiệm vụ đủ VÀ đợt đã mở — lúc đó mới nhận quà. */
  complete: boolean;
  /** Tỉ lệ 0..1 hoàn thành các nhiệm vụ, để vẽ thanh tổng. */
  fraction: number;
};

/**
 * Chấm tất cả các đợt theo thứ tự. `alreadyDone` là các đợt đã xong từ trước (nhớ ở máy chủ): đã xong thì không bị
 * thu lại, và đợt sau của nó vẫn mở dù số liệu hiện tại có tụt.
 */
export function evaluateStages(stats: GiftStats, alreadyDone: readonly string[] = []): StageStatus[] {
  const done = new Set(alreadyDone);
  const byId = new Map<string, StageStatus>();
  for (const stage of STAGES) {
    const prev = previousStage(stage);
    const open = !prev || done.has(prev.id) || byId.get(prev.id)?.complete === true;
    const missions = stage.missions.map((m) => missionProgress(m, stats));
    const missionsDone = missions.every((m) => m.met);
    const complete = done.has(stage.id) || (open && missionsDone);
    const fraction = missions.length ? missions.reduce((sum, m) => sum + m.have / Math.max(1, m.need), 0) / missions.length : 1;
    byId.set(stage.id, { id: stage.id, missions, missionsDone, open, complete, fraction });
  }
  return STAGES.map((s) => byId.get(s.id)!);
}

/** Quà đã mở theo các đợt xong. */
export function unlockedGiftIds(statuses: readonly StageStatus[]): Set<string> {
  const ids = new Set<string>();
  for (const st of statuses) {
    if (!st.complete) continue;
    const stage = STAGES.find((s) => s.id === st.id) as Stage;
    for (const g of stage.gifts) ids.add(g);
  }
  return ids;
}

/** Đợt hiện tại: đợt mở đầu tiên chưa xong của mỗi đường (null nếu đã xong cả đường). */
export function currentStage(statuses: readonly StageStatus[], track: Stage['track']): StageStatus | null {
  return statuses.find((st) => STAGES.find((s) => s.id === st.id)?.track === track && st.open && !st.complete) ?? null;
}
