import { test } from 'node:test';
import assert from 'node:assert/strict';

import { dueWordPool } from './due-pool';
import type { StudyWord } from './topic-study';

const word = (w: string, deck: string): StudyWord =>
  ({ word: w, definitionEn: `${w} (${deck})`, meaningVi: '', example: '', pos: 'n', ipa: '' }) as unknown as StudyWord;

const NB = 'so-tu';

test('gom từ đến hạn của mọi bộ thành một danh sách, không chỉ bộ đầu tiên', () => {
  const pool = dueWordPool(
    { 'unit-1': ['thesis', 'hypothesis'], 'unit-7': ['vaccine'], [NB]: ['habitat'] },
    [word('thesis', NB), word('hypothesis', NB), word('vaccine', NB), word('habitat', NB), word('ignored', NB)],
    () => [],
    NB,
  );
  assert.deepEqual(pool.map((w) => w.word).sort(), ['habitat', 'hypothesis', 'thesis', 'vaccine']);
});

test('từ không đến hạn không lọt vào danh sách, kể cả khi có trong sổ từ', () => {
  const pool = dueWordPool({ 'unit-1': ['thesis'] }, [word('thesis', NB), word('other', NB)], () => [], NB);
  assert.deepEqual(pool.map((w) => w.word), ['thesis']);
});

test('mỗi từ chỉ xuất hiện một lần dù nằm ở nhiều bộ', () => {
  const pool = dueWordPool(
    { 'unit-1': ['thesis'], 'unit-2': ['thesis'], [NB]: ['thesis'] },
    [word('thesis', NB)],
    () => [word('thesis', 'unit-1')],
    NB,
  );
  assert.equal(pool.length, 1);
});

test('bản chi tiết của bộ được ưu tiên hơn bản trong sổ từ', () => {
  const pool = dueWordPool({ 'unit-1': ['thesis'] }, [word('thesis', NB)], () => [word('thesis', 'unit-1')], NB);
  assert.equal(pool[0]?.definitionEn, 'thesis (unit-1)');
});

test('từ đến hạn không có dữ liệu ở đâu thì bỏ qua, không làm hỏng danh sách', () => {
  const pool = dueWordPool({ 'unit-1': ['ghost', 'thesis'] }, [word('thesis', NB)], () => [], NB);
  assert.deepEqual(pool.map((w) => w.word), ['thesis']);
});

test('không có từ đến hạn thì trả về danh sách rỗng', () => {
  assert.deepEqual(dueWordPool({}, [word('thesis', NB)], () => [], NB), []);
});
