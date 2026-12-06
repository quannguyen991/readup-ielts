import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findDeckRelations, findDeckWord } from './deck-dictionary';

test('tra trong máy: từ của bộ chủ đề có đủ nghĩa, khớp cả dạng chia', async () => {
  const w = await findDeckWord('Apprenticeship');
  assert.ok(w, 'có trong bộ Giáo dục');
  assert.ok(w.meaningVi && w.ipa && w.example);
  assert.equal((await findDeckWord('apprenticeships'))?.word, 'apprenticeship');
  assert.equal(await findDeckWord('zzzzqqq'), null);
});

test('đồng nghĩa/trái nghĩa lấy được từ bộ từ, kể cả khi thẻ ôn không mang theo', async () => {
  const r = await findDeckRelations('assess');
  assert.ok(r.synonyms.length > 0, 'assess có đồng nghĩa trong bộ Destination');
  assert.deepEqual(await findDeckRelations('zzzzqqq'), { synonyms: [], antonyms: [] });
});
