import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildLevelPlan, partStatus, recordCompletions, summarizePlan, type PlanTopic } from './level-plan';

const levelOf = (w: { cefr?: string; band: string }) => w.cefr ?? w.band;
const topic = (slug: string, levels: string[]): PlanTopic => ({
  slug,
  nameVi: slug,
  name: slug,
  words: levels.map((cefr, i) => ({ word: `${slug}-${cefr}-${i}`, cefr, band: '5-6' })),
});

test('xếp theo mức trước, chủ đề sau', () => {
  const plan = buildLevelPlan([topic('a', ['B1', 'B2']), topic('b', ['B1', 'C1'])], levelOf);
  assert.deepEqual(plan.map((p) => p.id), ['a--B1', 'b--B1', 'a--B2', 'b--C1']);
  assert.deepEqual(plan.map((p) => p.day), [1, 2, 3, 4]);
});

test('phần xong khi mọi từ đã học, kể cả qua lượt ôn', () => {
  const [p] = buildLevelPlan([topic('a', ['B1', 'B1'])], levelOf);
  assert.equal(partStatus(p!, { 'a-B1-0': 2 }).done, false);
  const s = partStatus(p!, { 'a-B1-0': 2 }, new Set(['a-b1-1']));
  assert.equal(s.done, true);
  assert.equal(s.mastered, 1);
  assert.equal(s.learned, 2);
});

test('ghi ngày xong một lần, không ghi đè', () => {
  const plan = buildLevelPlan([topic('a', ['B1']), topic('b', ['B1'])], levelOf);
  const statuses = plan.map((p) => partStatus(p, Object.fromEntries(p.words.map((w) => [w, 1]))));
  const first = recordCompletions({ 'a--B1': '2026-11-29' }, statuses, '2026-11-30');
  assert.deepEqual(first, { 'a--B1': '2026-11-29', 'b--B1': '2026-11-30' });
  assert.equal(recordCompletions(first, statuses, '2026-12-01'), first);
});

test('tóm tắt: học thêm trong ngày, đi trước kế hoạch, chuỗi ngày', () => {
  const plan = buildLevelPlan([topic('a', ['B1']), topic('b', ['B1']), topic('c', ['B1']), topic('d', ['B1'])], levelOf);
  const statuses = plan.map((p, i) => partStatus(p, i < 3 ? Object.fromEntries(p.words.map((w) => [w, 1])) : {}));
  const sum = summarizePlan(statuses, { 'a--B1': '2026-11-29', 'b--B1': '2026-11-30', 'c--B1': '2026-11-30' }, '2026-11-29', '2026-11-30');
  assert.equal(sum.doneCount, 3);
  assert.equal(sum.todayDone, 2);
  assert.equal(sum.quotaMet, true);
  assert.equal(sum.expected, 2);
  assert.equal(sum.ahead, 1);
  assert.equal(sum.streak, 2);
  assert.equal(sum.next?.part.id, 'd--B1');
});

test('chuỗi vẫn giữ khi hôm nay chưa học, đứt khi bỏ một ngày', () => {
  const sum = summarizePlan([], { x: '2026-11-28', y: '2026-11-29' }, '2026-11-28', '2026-11-30');
  assert.equal(sum.streak, 2);
  assert.equal(sum.quotaMet, false);
  assert.equal(summarizePlan([], { x: '2026-11-27' }, null, '2026-11-30').streak, 0);
});

test('gộp hai máy: ngày bắt đầu sớm hơn, ngày xong sớm nhất', async () => {
  const { mergeLevelPlan } = await import('./level-plan');
  const m = mergeLevelPlan(
    { startDate: '2026-12-02', completedAt: { a: '2026-12-03', b: '2026-12-02' } },
    { startDate: '2026-12-01', completedAt: { a: '2026-12-01', c: '2026-12-04' } },
  );
  assert.deepEqual(m, { startDate: '2026-12-01', completedAt: { a: '2026-12-01', b: '2026-12-02', c: '2026-12-04' } });
  assert.deepEqual(mergeLevelPlan({ startDate: null, completedAt: {} }, null), { startDate: null, completedAt: {} });
});
