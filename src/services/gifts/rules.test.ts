import assert from 'node:assert/strict';
import { test } from 'node:test';

import { GIFTS, findGift, giftCoverPath, giftDownloadName } from './catalog';
import {
  DAILY_MINUTE_CAP,
  DAILY_QUESTION_CAP,
  EMPTY_PARTS,
  EMPTY_STATS,
  cappedMinutes,
  cappedQuestions,
  countActiveDays,
  currentStage,
  evaluateStages,
  isRealDay,
  missionProgress,
  unlockedGiftIds,
  type GiftStats,
} from './rules';
import { STAGES, findStage, previousStage } from './stages';

const stats = (over: Partial<GiftStats> = {}): GiftStats => ({ ...EMPTY_STATS, ...over, parts: { ...EMPTY_PARTS, ...(over.parts ?? {}) } });
const sid = (id: string) => (list: ReturnType<typeof evaluateStages>) => list.find((s) => s.id === id)!;

/** Một người đã đạt mọi yêu cầu của đợt `n` của đường IELTS (và các đợt trước). */
function eachStageStats(n: number): GiftStats {
  const s = stats();
  for (const stage of STAGES.filter((x) => x.track === 'ielts' && x.no <= n)) {
    for (const m of stage.missions) {
      if (m.kind === 'days') s.activeDays = Math.max(s.activeDays, m.need);
      if (m.kind === 'streak') s.longestStreak = Math.max(s.longestStreak, m.need);
      if (m.kind === 'questions') s.questions = Math.max(s.questions, m.need);
      if (m.kind === 'hours') s.minutes = Math.max(s.minutes, m.need * 60);
      if (m.kind === 'invites') s.invites = Math.max(s.invites, m.need);
      if (m.kind === 'parts') {
        for (const [k, v] of Object.entries(m.min ?? {})) s.parts[k as keyof typeof s.parts] = Math.max(s.parts[k as keyof typeof s.parts], v);
        const total = s.parts.writing + s.parts.speaking + s.parts.listening + s.parts.reading;
        if (total < m.need) s.parts.reading += m.need - total;
      }
    }
  }
  return s;
}

test('đợt 0 mở khi đã học thật một ngày, chưa học thì chưa xong', () => {
  assert.equal(sid('ielts-0')(evaluateStages(stats())).complete, false);
  assert.equal(sid('ielts-0')(evaluateStages(stats({ activeDays: 1 }))).complete, true);
});

test('mời bạn là bắt buộc: đủ mọi thứ khác mà thiếu bạn thì đợt chưa xong', () => {
  const s = eachStageStats(1);
  s.invites = 0;
  const st = evaluateStages(s);
  assert.equal(sid('ielts-1')(st).missionsDone, false);
  assert.equal(sid('ielts-1')(st).complete, false);
  s.invites = 1;
  assert.equal(sid('ielts-1')(evaluateStages(s)).complete, true);
});

test('mọi đợt từ 1 trở đi đều có nhiệm vụ mời bạn', () => {
  for (const st of STAGES.filter((x) => x.id !== 'ielts-0')) assert.ok(st.missions.some((m) => m.kind === 'invites'), st.id);
});

test('đợt sau chỉ mở khi đợt trước xong, dù số liệu đã đủ cho đợt sau', () => {
  const s = eachStageStats(3);
  s.invites = 0; // đợt 1 thiếu bạn
  const st = evaluateStages(s);
  assert.equal(sid('ielts-1')(st).complete, false);
  assert.equal(sid('ielts-2')(st).open, false);
  assert.equal(sid('ielts-2')(st).complete, false);
});

test('xong đợt thì nhận quà của đợt đó, chưa xong thì chưa', () => {
  const s = eachStageStats(2);
  const ids = unlockedGiftIds(evaluateStages(s));
  for (const g of findStage('ielts-2')!.gifts) assert.ok(ids.has(g), g);
  for (const g of findStage('ielts-3')!.gifts) assert.ok(!ids.has(g), g);
});

test('đợt đã xong thì không bị thu lại khi số liệu tụt', () => {
  const st = evaluateStages(stats(), ['ielts-0', 'ielts-1']);
  assert.equal(sid('ielts-1')(st).complete, true);
  assert.equal(sid('ielts-2')(st).open, true);
});

test('nhiệm vụ phần đòi tối thiểu từng kỹ năng, không cày một loại', () => {
  const m = findStage('ielts-3')!.missions.find((x) => x.kind === 'parts')!;
  const lopsided = stats({ parts: { ...EMPTY_PARTS, reading: 40 } });
  assert.equal(missionProgress(m, lopsided).met, false);
  const ok = stats({ parts: { ...EMPTY_PARTS, writing: 3, speaking: 3, listening: 2, reading: 4 } });
  assert.equal(missionProgress(m, ok).met, true);
  assert.deepEqual(
    missionProgress(m, lopsided).perSkill?.map((p) => p.skill),
    ['writing', 'speaking', 'listening'],
  );
});

test('nhánh SAT chỉ mở sau đợt 3 IELTS và dùng bộ SAT Math làm phần', () => {
  const s = stats({ longestStreak: 14, questions: 700, minutes: 20 * 60, invites: 10, parts: { ...EMPTY_PARTS, sat: 10 } });
  const locked = evaluateStages(s);
  assert.equal(sid('sat-1')(locked).open, false);
  assert.equal(sid('sat-1')(locked).complete, false);
  const unlocked = evaluateStages(s, ['ielts-0', 'ielts-1', 'ielts-2', 'ielts-3']);
  assert.equal(sid('sat-1')(unlocked).complete, true);
  assert.equal(previousStage(findStage('sat-1')!)?.id, 'ielts-3');
});

test('trần mỗi ngày: một buổi cày không đủ cả đợt', () => {
  const daily = { a: { questions: 5000, minutes: 900 }, b: { questions: 30, minutes: 20 } };
  assert.equal(cappedQuestions(daily), DAILY_QUESTION_CAP + 30);
  assert.equal(cappedMinutes(daily), DAILY_MINUTE_CAP + 20);
  // Đợt 5 cần 2.500 câu: ở trần 100 câu/ngày phải học ít nhất 25 ngày.
  assert.ok(Math.ceil(2500 / DAILY_QUESTION_CAP) >= 25);
});

test('đợt hiện tại là đợt mở đầu tiên chưa xong của đường', () => {
  const st = evaluateStages(eachStageStats(1));
  assert.equal(currentStage(st, 'ielts')?.id, 'ielts-2');
  assert.equal(currentStage(st, 'sat'), null);
});

test('các đợt tăng dần: mỗi nhiệm vụ cùng loại không giảm theo đợt', () => {
  for (const track of ['ielts', 'sat'] as const) {
    const list = STAGES.filter((s) => s.track === track);
    for (const kind of ['streak', 'questions', 'hours', 'invites'] as const) {
      let last = 0;
      for (const st of list) {
        const m = st.missions.find((x) => x.kind === kind);
        if (!m) continue;
        assert.ok(m.need >= last, `${st.id} ${kind}`);
        last = m.need;
      }
    }
  }
});

test('mỗi quà thuộc đúng một đợt, và đủ 27 quà', () => {
  const all = STAGES.flatMap((s) => s.gifts);
  assert.equal(all.length, 27);
  assert.equal(new Set(all).size, 27);
  for (const id of all) assert.ok(findGift(id), id);
  for (const g of GIFTS) assert.ok(all.includes(g.id), g.id);
});

test('danh mục: id và file duy nhất, sách ở thư mục sach/, đường dẫn bìa đúng', () => {
  assert.equal(new Set(GIFTS.map((g) => g.id)).size, GIFTS.length);
  assert.equal(new Set(GIFTS.map((g) => g.file)).size, GIFTS.length);
  assert.equal(GIFTS.filter((g) => g.kind === 'book').length, 11);
  for (const g of GIFTS) assert.ok(g.file.endsWith('.pdf'));
  for (const g of GIFTS.filter((x) => x.kind === 'book')) assert.ok(g.file.startsWith('sach/'), g.id);
  assert.equal(giftCoverPath(findGift('sach-reading')!), '/gifts/covers/sach-01-IELTS-Reading-Duong-toi-7.5.webp');
  assert.equal(giftDownloadName(findGift('sach-reading')!), '01-IELTS-Reading-Duong-toi-7.5.pdf');
});

test('đếm ngày học thật bỏ ngày trống', () => {
  const daily = { a: { minutes: 10 }, b: { minutes: 0 }, c: { questions: 3 }, d: {} };
  assert.equal(countActiveDays(daily), 2);
  assert.equal(isRealDay(undefined), false);
});
