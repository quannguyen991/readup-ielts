import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  answerLoop,
  doneLevel,
  reshuffleLoop,
  finishesWord,
  kindFor,
  loopDone,
  loopFraction,
  pickNext,
  slotOf,
  startLoop,
  RELEARN_ASKS,
  RELEARN_GAP,
  SPACING,
  type LoopItem,
  type LoopOptions,
  type LoopState,
} from './learn-loop';

const words = ['a', 'b', 'c', 'd', 'e', 'f'].map((word) => ({ word }));
const ALL: LoopOptions = { kinds: ['flash', 'mcq', 'fill', 'type'], interleave: true, canFill: () => true };

/** Chạy cả vòng; `answer` quyết định đúng/sai từng câu. Trả về dãy câu đã hỏi. */
function run(
  o: LoopOptions,
  answer: (item: LoopItem, i: number) => boolean = () => true,
  list = words,
  seed = 1,
) {
  let s: LoopState = startLoop(list, seed);
  const asked: LoopItem[] = [];
  /** Số từ còn chưa xong ngay trước mỗi câu (kể cả từ chưa đưa vào). */
  const open: number[] = [];
  for (let i = 0; i < 500; i += 1) {
    const item = pickNext(s, o);
    if (!item) break;
    asked.push(item);
    open.push(s.pending.length + s.slots.filter((x) => !x.done).length);
    s = answerLoop(s, answer(item, i), o);
  }
  return { s, asked, open };
}

test('không sai câu nào: vòng vẫn xong, mỗi từ gặp lật thẻ + đủ số lần làm đúng', () => {
  const { s, asked } = run(ALL);
  assert.ok(loopDone(s));
  for (const { word } of words) {
    const mine = asked.filter((x) => x.word === word);
    assert.equal(mine[0]!.kind, 'flash', `${word}: lần gặp đầu là lật thẻ`);
    assert.equal(mine.length, 1 + doneLevel(ALL, word), `${word}: đúng rồi vẫn gặp lại tới đủ mức`);
    assert.equal(mine.at(-1)!.kind, 'type', `${word}: lần cuối là dạng khó nhất`);
  }
});

test('bậc câu hỏi: trắc nghiệm nghĩa → điền ABCD → gõ từ', () => {
  const o: LoopOptions = { ...ALL, interleave: false };
  const { asked } = run(o);
  for (const { word } of words) {
    const seq = asked.filter((x) => x.word === word).map((x) => x.kind);
    assert.deepEqual(seq, ['flash', 'mcq', 'fill', 'type'], word);
  }
});

test('không có câu điền chỗ trống khi từ không có câu ví dụ khoét được: đi thẳng trắc nghiệm → gõ', () => {
  const o: LoopOptions = { ...ALL, interleave: false, canFill: () => false };
  const { asked } = run(o, () => true, words.slice(0, 2));
  assert.deepEqual(asked.filter((x) => x.word === 'a').map((x) => x.kind), ['flash', 'mcq', 'type']);
});

test('xen kẽ: mọi từ chưa học được xáo trộn khi mở, không theo thứ tự bộ', () => {
  const { asked } = run(ALL);
  const intros = asked.filter((x) => x.kind === 'flash').map((x) => x.word);
  assert.deepEqual([...intros].sort(), ['a', 'b', 'c', 'd', 'e', 'f']);
  assert.notDeepEqual(intros, ['a', 'b', 'c', 'd', 'e', 'f']);
});

test('tắt xen kẽ: từ mới mở đúng theo thứ tự bộ, bắt đầu từ từ đầu tiên (như `academic`)', () => {
  const { asked } = run({ ...ALL, interleave: false });
  assert.equal(asked[0]!.word, 'a');
  assert.equal(asked[0]!.kind, 'flash');
  const intros = asked.filter((x) => x.kind === 'flash').map((x) => x.word);
  assert.deepEqual(intros, ['a', 'b', 'c', 'd', 'e', 'f']);
});

test('xen kẽ: sau mỗi từ học xong, từ kế tiếp vẫn là ngẫu nhiên trong các từ còn lại (không cố định)', () => {
  // Mỗi lần mở từ mới phải có cơ hội khác nhau: qua nhiều hạt giống, từ mở đầu không luôn là 'a'.
  const firsts = new Set<string>();
  for (let seed = 1; seed <= 12; seed += 1) {
    const { asked } = run(ALL, () => true, words, seed);
    firsts.add(asked[0]!.word);
  }
  assert.ok(firsts.size > 1);
});

test('từ mới không chen lên trước câu đang đến hạn; câu đến hạn thì được hỏi ngay khi tới lượt', () => {
  let s = startLoop(words, 3);
  const o: LoopOptions = { ...ALL, interleave: false };
  const first = pickNext(s, o)!;
  assert.deepEqual([first.word, first.kind], ['a', 'flash']);
  s = answerLoop(s, false, o); // lật thẻ "chưa nhớ" → hỏi lại sau 1 câu
  const second = pickNext(s, o)!;
  assert.deepEqual([second.word, second.kind], ['b', 'flash'], 'chưa đến hạn thì mở từ mới');
  s = answerLoop(s, true, o);
  const third = pickNext(s, o)!;
  assert.deepEqual([third.word, third.kind], ['a', 'mcq'], 'tới hạn thì hỏi lại từ vừa chưa nhớ');
});

test('lần gặp lại đổi sang dạng khác nếu còn dạng khác (không hỏi nguyên câu vừa sai)', () => {
  const o: LoopOptions = { ...ALL, kinds: ['mcq', 'fill', 'type'] };
  let s = startLoop(words.slice(0, 2), 5);
  // Từ đầu tiên của vòng đi qua lật thẻ, rồi tới câu trắc nghiệm đầu tiên.
  for (let guard = 0; guard < 20; guard += 1) {
    const item = pickNext(s, o)!;
    if (item.kind === 'mcq') break;
    s = answerLoop(s, true, o);
  }
  const head = pickNext(s, o)!;
  assert.equal(head.kind, 'mcq');
  s = answerLoop(s, false, o);
  const slot = slotOf(s, head.word);
  assert.equal(slot.level, 0, 'sai ở bậc đầu thì vẫn ở bậc đầu');
  assert.notEqual(kindFor(slot, s, o), 'mcq', 'lần hỏi lại không lặp đúng dạng vừa sai');
});

test('xen kẽ: không hai câu liền nhau cùng một từ, và các dạng trộn lẫn chứ không thành từng dãy', () => {
  const { asked, open } = run(ALL, (_, i) => i % 5 !== 3);
  // Chỉ được hỏi lại đúng từ vừa hỏi khi đó là từ cuối cùng chưa xong.
  for (let i = 1; i < asked.length; i += 1) if (open[i]! > 1) assert.notEqual(asked[i]!.word, asked[i - 1]!.word, `câu ${i} lặp từ`);
  // Không có dãy 3 thẻ lật liền nhau.
  const kinds = asked.map((x) => x.kind).join(',');
  assert.ok(!kinds.includes('flash,flash,flash'), kinds);
  // Đủ các dạng đều xuất hiện.
  for (const k of ['flash', 'mcq', 'fill', 'type'] as const) assert.ok(kinds.includes(k), `thiếu dạng ${k}`);
});

test('xáo trộn: hai hạt giống cho hai thứ tự câu khác nhau', () => {
  // Vòng thật tối đa 50 từ (ROUND_SIZE); với ít từ hơn thì thứ tự gần như cố định.
  const round = Array.from({ length: 50 }, (_, i) => ({ word: `w${i}` }));
  const a = run(ALL, () => true, round, 1).asked.map((x) => `${x.word}:${x.kind}`).join(' ');
  const b = run(ALL, () => true, round, 2).asked.map((x) => `${x.word}:${x.kind}`).join(' ');
  assert.notEqual(a, b);
});

test('lật thẻ không bắt buộc: tắt hết thì mỗi từ chỉ hiện một lần lật thẻ', () => {
  const o: LoopOptions = { ...ALL, kinds: [] };
  const { asked, s } = run(o, () => true, words.slice(0, 3));
  assert.ok(loopDone(s));
  assert.equal(asked.length, 3);
  for (const w of words.slice(0, 3)) {
    assert.deepEqual(asked.filter((x) => x.word === w.word).map((x) => x.kind), ['flash']);
  }
});

test('ABCD không bắt buộc: chỉ bật ABCD thì không có lật thẻ', () => {
  const o: LoopOptions = { ...ALL, kinds: ['mcq'] };
  const { asked, s } = run(o, () => true, words.slice(0, 3));
  assert.ok(loopDone(s));
  assert.ok(asked.every((x) => x.kind === 'mcq'));
});

test('đánh dấu xong đúng lúc, thanh tiến độ nhích theo mức', () => {
  const o: LoopOptions = { ...ALL, kinds: ['flash', 'mcq', 'type'] };
  let s = startLoop(words.slice(0, 2));
  assert.equal(loopFraction(s, 'a', o), 0);
  const seen: number[] = [];
  for (let guard = 0; guard < 30 && !loopDone(s); guard += 1) {
    const item = pickNext(s, o)!;
    const fin = finishesWord(s, item, true, o);
    s = answerLoop(s, true, o);
    if (item.word === 'a') seen.push(loopFraction(s, 'a', o));
    if (fin) assert.equal(slotOf(s, item.word).done, true);
  }
  assert.deepEqual(seen, [0.12, 0.5, 1]);
  assert.equal(pickNext(s, o), null);
});

test('hỏi lại sau khi đúng cách SPACING câu, sau khi quên cách RELEARN_GAP câu', () => {
  const o: LoopOptions = { ...ALL, kinds: ['flash', 'mcq', 'type'] };
  const s = startLoop(words.slice(0, 4), 7);
  const first = pickNext(s, o)!;
  const wrong = answerLoop(s, false, o);
  assert.equal(slotOf(wrong, first.word).due - wrong.now, RELEARN_GAP);
  // Lật thẻ đúng thì hỏi ABCD sau 2 câu; ABCD đúng thì giãn đúng SPACING câu.
  let st = answerLoop(s, true, o);
  let item = pickNext(st, o)!;
  while (!(item.word === first.word && item.kind === 'mcq')) {
    st = answerLoop(st, true, o);
    item = pickNext(st, o)!;
  }
  const right = answerLoop(st, true, o);
  assert.equal(slotOf(right, first.word).due - right.now, SPACING);
  assert.equal(SPACING, 8);
  assert.equal(RELEARN_GAP, 3);
});

test('quên rồi thì phải hỏi lại đúng RELEARN_ASKS lần nữa mới được coi là nhớ', () => {
  const o: LoopOptions = { kinds: ['mcq'], interleave: false, canFill: () => false };
  let st = startLoop([{ word: 'solemn' }], 3);
  st = answerLoop(st, false, o);
  assert.equal(slotOf(st, 'solemn').owe, RELEARN_ASKS);
  let asksAfterMiss = 0;
  for (let i = 0; i < 40 && !loopDone(st); i += 1) {
    st = answerLoop(st, true, o);
    asksAfterMiss += 1;
  }
  assert.ok(loopDone(st), 'vòng phải xong');
  assert.equal(asksAfterMiss, RELEARN_ASKS);
});

test('"Tôi không biết" (sai) cũng kích hoạt hỏi lại đủ số lần', () => {
  const o: LoopOptions = { kinds: ['mcq'], interleave: false, canFill: () => false };
  const st = answerLoop(startLoop([{ word: 'lucid' }], 5), false, o);
  assert.equal(slotOf(st, 'lucid').owe, RELEARN_ASKS);
  assert.equal(slotOf(st, 'lucid').due - st.now, RELEARN_GAP);
});

test('từ không quên thì không bị ép hỏi thêm: xong sau đúng hai lần', () => {
  const o: LoopOptions = { kinds: ['flash', 'mcq'], interleave: false, canFill: () => false };
  let st = startLoop([{ word: 'clear' }], 9);
  let asks = 0;
  for (let i = 0; i < 20 && !loopDone(st); i += 1) {
    st = answerLoop(st, true, o);
    asks += 1;
  }
  assert.equal(asks, 2);
});

test('Trộn: đổi thứ tự cả từ chưa mở lẫn mốc đến hạn, giữ nguyên số mốc', () => {
  const words = Array.from({ length: 12 }, (_, i) => ({ word: `t${i}` }));
  const o = { kinds: ['flash', 'mcq'] as const, interleave: false, canFill: () => false };
  let st = startLoop(words, 3);
  for (let i = 0; i < 6; i++) st = answerLoop(st, true, o as never);
  const dueBefore = st.slots.filter((s) => !s.done).map((s) => s.due).sort((a, b) => a - b);
  const pendingBefore = st.pending.join(',');
  let k = 0;
  const rng = () => ((k = (k * 9301 + 49297) % 233280) / 233280);
  const next = reshuffleLoop(st, rng, 99);
  assert.equal(next.seed, 99);
  assert.deepEqual(next.slots.filter((s) => !s.done).map((s) => s.due).sort((a, b) => a - b), dueBefore);
  assert.notEqual(next.pending.join(','), pendingBefore);
  assert.equal(next.pending.length, st.pending.length);
});
