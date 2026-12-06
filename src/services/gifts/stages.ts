/**
 * Các ĐỢT nhiệm vụ của Tủ quà. Làm xong mọi nhiệm vụ của một đợt thì nhận quà của đợt đó; đợt sau mở khi đợt trước xong.
 *
 * Toàn bộ con số nằm ở đây để chỉnh một chỗ. Điều kiện là số TÍCH LUỸ từ lúc tạo tài khoản (không đếm lại từng đợt),
 * nên người học nhanh có thể xong nhiều đợt liền. Không có hạn lịch.
 *
 * Mời bạn là BẮT BUỘC từ Đợt 1 (người dùng đã chốt 20/11/2026): web phi lợi nhuận sống nhờ người học rủ nhau.
 * Thiết kế đầy đủ: docs/superpowers/specs/2026-11-19-tu-qua-dot-nhiem-vu-design.md
 */

export type Pair = { vi: string; en: string };

export type IeltsSkill = 'writing' | 'speaking' | 'listening' | 'reading';

export type Mission =
  | { kind: 'days'; need: number }
  | { kind: 'streak'; need: number }
  | { kind: 'questions'; need: number }
  | { kind: 'hours'; need: number }
  /** Tổng số phần IELTS làm trọn vẹn, kèm tối thiểu từng kỹ năng (bỏ trống = không đòi). */
  | { kind: 'parts'; need: number; min?: Partial<Record<IeltsSkill, number>> }
  /** Số bộ SAT Math làm xong (nhánh SAT). */
  | { kind: 'satParts'; need: number }
  | { kind: 'invites'; need: number };

export type Stage = {
  id: string;
  track: 'ielts' | 'sat';
  /** Số thứ tự hiển thị trong đường của nó. */
  no: number;
  name: Pair;
  tagline: Pair;
  missions: Mission[];
  /** Mã quà (`catalog.ts`) nhận được khi xong đợt. */
  gifts: string[];
};

/** Nhánh SAT chỉ mở sau khi xong đợt này. */
export const SAT_UNLOCK_AFTER = 'ielts-3';

export const STAGES: readonly Stage[] = [
  {
    id: 'ielts-0',
    track: 'ielts',
    no: 0,
    name: { vi: 'Chào mừng', en: 'Welcome' },
    tagline: { vi: 'Học thật một ngày là có quà đầu tiên.', en: 'Study for one real day to get your first gift.' },
    missions: [{ kind: 'days', need: 1 }],
    gifts: ['y-tuong-task2'],
  },
  {
    id: 'ielts-1',
    track: 'ielts',
    no: 1,
    name: { vi: 'Khởi động', en: 'Warm-up' },
    tagline: { vi: 'Giữ nhịp ba ngày và rủ người bạn đầu tiên.', en: 'Keep a three-day rhythm and bring your first friend.' },
    missions: [
      { kind: 'streak', need: 3 },
      { kind: 'questions', need: 60 },
      { kind: 'parts', need: 2 },
      { kind: 'hours', need: 3 },
      { kind: 'invites', need: 1 },
    ],
    gifts: ['dong-luc-30-ngay', 'tu-vung-speaking'],
  },
  {
    id: 'ielts-2',
    track: 'ielts',
    no: 2,
    name: { vi: 'Vào guồng', en: 'Finding your rhythm' },
    tagline: { vi: 'Một tuần liền, thử đủ Writing và Speaking.', en: 'A full week, with some Writing and Speaking.' },
    missions: [
      { kind: 'streak', need: 7 },
      { kind: 'questions', need: 250 },
      { kind: 'parts', need: 5, min: { writing: 1, speaking: 1 } },
      { kind: 'hours', need: 8 },
      { kind: 'invites', need: 3 },
    ],
    gifts: ['15-minute-english', 'speaking-part1', 'tu-vung-reading-listening'],
  },
  {
    id: 'ielts-3',
    track: 'ielts',
    no: 3,
    name: { vi: 'Bứt tốc', en: 'Picking up speed' },
    tagline: { vi: 'Hai tuần đều đặn, đủ ba kỹ năng.', en: 'Two steady weeks across three skills.' },
    missions: [
      { kind: 'streak', need: 14 },
      { kind: 'questions', need: 700 },
      { kind: 'parts', need: 12, min: { writing: 3, speaking: 3, listening: 2 } },
      { kind: 'hours', need: 20 },
      { kind: 'invites', need: 5 },
    ],
    gifts: ['mau-task2', 'ngan-hang-y-tuong'],
  },
  {
    id: 'ielts-4',
    track: 'ielts',
    no: 4,
    name: { vi: 'Chinh phục', en: 'Conquering' },
    tagline: { vi: 'Ba tuần liền, cả bốn kỹ năng.', en: 'Three weeks running, all four skills.' },
    missions: [
      { kind: 'streak', need: 21 },
      { kind: 'questions', need: 1400 },
      { kind: 'parts', need: 24, min: { writing: 6, speaking: 6, listening: 4, reading: 4 } },
      { kind: 'hours', need: 45 },
      { kind: 'invites', need: 10 },
    ],
    gifts: ['mau-task1', 'tuyen-tap-40-task2', 'tuyen-tap-24-task1'],
  },
  {
    id: 'ielts-5',
    track: 'ielts',
    no: 5,
    name: { vi: 'Bứt phá 7+', en: 'Breaking through 7+' },
    tagline: { vi: 'Một tháng không bỏ ngày, luyện sâu từng kỹ năng.', en: 'A whole month without a gap, practising each skill in depth.' },
    missions: [
      { kind: 'streak', need: 30 },
      { kind: 'questions', need: 2500 },
      { kind: 'parts', need: 40, min: { writing: 10, speaking: 10, listening: 6, reading: 6 } },
      { kind: 'hours', need: 90 },
      { kind: 'invites', need: 20 },
    ],
    gifts: ['speaking-part2', 'tu-vung-writing', 'speaking-part3', 'paraphrase', 'sach-tu-vung-20-unit'],
  },
  {
    id: 'ielts-6',
    track: 'ielts',
    no: 6,
    name: { vi: 'Về đích', en: 'The home stretch' },
    tagline: { vi: 'Bốn mươi lăm ngày bền bỉ, trọn bộ sách.', en: 'Forty-five days of persistence, the full library.' },
    missions: [
      { kind: 'streak', need: 45 },
      { kind: 'questions', need: 4000 },
      { kind: 'parts', need: 70, min: { writing: 18, speaking: 18, listening: 10, reading: 10 } },
      { kind: 'hours', need: 150 },
      { kind: 'invites', need: 30 },
    ],
    gifts: ['cam-nang-khung', 'sach-writing-task1', 'sach-writing-task2', 'sach-speaking', 'sach-reading', 'sach-listening', 'sach-doc-song-ngu'],
  },
  {
    id: 'sat-1',
    track: 'sat',
    no: 1,
    name: { vi: 'SAT khởi đầu', en: 'SAT start' },
    tagline: { vi: 'Làm quen SAT Math đều tay.', en: 'Get comfortable with SAT Math.' },
    missions: [
      { kind: 'streak', need: 14 },
      { kind: 'questions', need: 700 },
      { kind: 'satParts', need: 10 },
      { kind: 'hours', need: 20 },
      { kind: 'invites', need: 10 },
    ],
    gifts: ['sach-sat-math-20-tuan', 'sach-sat-rw-16-tuan'],
  },
  {
    id: 'sat-2',
    track: 'sat',
    no: 2,
    name: { vi: 'SAT bứt phá', en: 'SAT breakthrough' },
    tagline: { vi: 'Ba mươi bộ SAT Math và một tháng đều đặn.', en: 'Thirty SAT Math sets and a steady month.' },
    missions: [
      { kind: 'streak', need: 30 },
      { kind: 'questions', need: 2000 },
      { kind: 'satParts', need: 30 },
      { kind: 'hours', need: 60 },
      { kind: 'invites', need: 20 },
    ],
    gifts: ['sach-sat-math-30-unit', 'sach-sat-rw-16-unit'],
  },
];

export function findStage(id: string | null | undefined): Stage | undefined {
  return STAGES.find((s) => s.id === id);
}

/** Đợt đứng ngay trước trong cùng đường (đợt đầu của nhánh SAT đứng sau `SAT_UNLOCK_AFTER`). */
export function previousStage(stage: Stage): Stage | undefined {
  const same = STAGES.filter((s) => s.track === stage.track);
  const i = same.findIndex((s) => s.id === stage.id);
  if (i > 0) return same[i - 1];
  return stage.track === 'sat' ? findStage(SAT_UNLOCK_AFTER) : undefined;
}
