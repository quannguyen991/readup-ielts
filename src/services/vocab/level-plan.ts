/**
 * CHỈ TIÊU TỪ VỰNG MỖI NGÀY: 50 chủ đề IELTS, học theo mức B1 → B2 → C1 → C2.
 *
 * Mỗi "phần" là một mức của một chủ đề (bộ học `<chủ đề>--B1`…). Thứ tự là hết B1 của 50 chủ đề rồi
 * mới sang B2, nên 200 phần ứng với 200 ngày nếu mỗi ngày học đúng một phần.
 *
 * Tiến độ KHÔNG do người học tự tích: một phần là xong khi mọi từ của nó đã được học thật
 * (chặng 1–2 ở màn học, hoặc đã có lượt ôn). Học thêm phần khác trong ngày vẫn được tính.
 * Hàm ở đây đều thuần để test được; trang chỉ việc đưa dữ liệu học vào.
 */

export const PLAN_LEVELS = ['B1', 'B2', 'C1', 'C2'] as const;
export type PlanLevel = (typeof PLAN_LEVELS)[number];

export type PlanTopic = {
  slug: string;
  nameVi: string;
  name: string;
  words: readonly { word: string; cefr?: string; band: string }[];
};

export type PlanPart = {
  /** Thứ tự 0…199. */
  index: number;
  /** Ngày theo kế hoạch, bắt đầu từ 1. */
  day: number;
  level: PlanLevel;
  topicSlug: string;
  titleVi: string;
  titleEn: string;
  /** Mã bộ học của phần, cũng là khoá lưu ngày xong. */
  id: string;
  words: string[];
};

export function buildLevelPlan(topics: readonly PlanTopic[], levelOf: (w: { cefr?: string; band: string }) => string): PlanPart[] {
  const out: PlanPart[] = [];
  for (const level of PLAN_LEVELS) {
    for (const t of topics) {
      const words = t.words.filter((w) => levelOf(w) === level).map((w) => w.word);
      if (words.length === 0) continue;
      out.push({ index: out.length, day: out.length + 1, level, topicSlug: t.slug, titleVi: t.nameVi, titleEn: t.name, id: `${t.slug}--${level}`, words });
    }
  }
  return out;
}

export type PartStatus = { part: PlanPart; learned: number; mastered: number; total: number; done: boolean };

/** `stages`: từ → chặng (0, 1, 2) đã gộp mọi cấp của chủ đề; `studied`: từ (viết thường) đã có lượt ôn. */
export function partStatus(part: PlanPart, stages: Readonly<Record<string, number>> | undefined, studied?: ReadonlySet<string>): PartStatus {
  let mastered = 0;
  let learned = 0;
  for (const w of part.words) {
    const s = stages?.[w] ?? 0;
    if (s >= 2) mastered += 1;
    if (s >= 1 || studied?.has(w.trim().toLowerCase())) learned += 1;
  }
  const total = part.words.length;
  return { part, learned, mastered, total, done: total > 0 && learned === total };
}

/** Thêm ngày xong cho các phần vừa xong; phần đã có ngày thì giữ nguyên. Trả về cùng đối tượng nếu không đổi gì. */
export function recordCompletions(completedAt: Readonly<Record<string, string>>, statuses: readonly PartStatus[], today: string): Readonly<Record<string, string>> {
  let next: Record<string, string> | null = null;
  for (const s of statuses) {
    if (s.done && !completedAt[s.part.id]) {
      next ??= { ...completedAt };
      next[s.part.id] = today;
    }
  }
  return next ?? completedAt;
}

function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  const dt = new Date(y, m - 1, d + n);
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${dt.getFullYear()}-${mm}-${dd}`;
}

function daysBetween(from: string, to: string): number {
  const [y1, m1, d1] = from.split('-').map(Number) as [number, number, number];
  const [y2, m2, d2] = to.split('-').map(Number) as [number, number, number];
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

export type PlanSummary = {
  total: number;
  doneCount: number;
  /** Phần đầu tiên chưa xong theo thứ tự: chỉ tiêu tiếp theo. */
  next: PartStatus | null;
  /** Số phần xong trong hôm nay (kể cả học thêm). */
  todayDone: number;
  quotaMet: boolean;
  /** Số phần lẽ ra phải xong tính tới hết hôm nay, kể từ ngày bắt đầu. 0 nếu chưa bắt đầu. */
  expected: number;
  /** doneCount − expected: dương là đi trước kế hoạch, âm là đang chậm. */
  ahead: number;
  /** Số ngày liên tiếp đạt chỉ tiêu, tính tới hôm nay (hoặc hôm qua nếu hôm nay chưa xong). */
  streak: number;
};

export function summarizePlan(statuses: readonly PartStatus[], completedAt: Readonly<Record<string, string>>, startDate: string | null, today: string): PlanSummary {
  const total = statuses.length;
  const doneCount = statuses.filter((s) => s.done).length;
  const next = statuses.find((s) => !s.done) ?? null;
  const days = new Set(Object.values(completedAt));
  const todayDone = Object.values(completedAt).filter((d) => d === today).length;
  const expected = startDate ? Math.min(total, Math.max(0, daysBetween(startDate, today) + 1)) : 0;
  let streak = 0;
  let cursor = days.has(today) ? today : addDays(today, -1);
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return { total, doneCount, next, todayDone, quotaMet: todayDone >= 1, expected, ahead: doneCount - expected, streak };
}

export type LevelPlanPayload = { startDate: string | null; completedAt: Record<string, string> };

/** Gộp dữ liệu hai máy: ngày bắt đầu sớm hơn, mỗi phần giữ ngày xong sớm nhất. */
export function mergeLevelPlan(local: LevelPlanPayload | null, remote: LevelPlanPayload | null): LevelPlanPayload {
  if (!remote) return local ?? { startDate: null, completedAt: {} };
  if (!local) return remote;
  const dates = [local.startDate, remote.startDate].filter((d): d is string => !!d).sort();
  const completedAt: Record<string, string> = { ...(remote.completedAt ?? {}) };
  for (const [id, day] of Object.entries(local.completedAt ?? {})) {
    if (!completedAt[id] || day < completedAt[id]!) completedAt[id] = day;
  }
  return { startDate: dates[0] ?? null, completedAt };
}
