import assert from 'node:assert/strict';
import { test } from 'node:test';

import { VOCAB_TOPICS } from '@/data/vocab-topics';
import { examplesFor, loadWordExtras, relatedFor } from './word-extras';

test('câu của chính mục đứng đầu, không trùng, tối đa 2', async () => {
  await loadWordExtras();
  const w = VOCAB_TOPICS[0]!.words[0]!;
  const ex = examplesFor(w.word, w.example);
  assert.equal(ex[0], w.example);
  assert.ok(ex.length <= 2);
  assert.equal(new Set(ex.map((s) => s.toLowerCase())).size, ex.length);
});

test('từ lạ không có trong kho: chỉ còn câu được truyền vào', async () => {
  await loadWordExtras();
  assert.deepEqual(examplesFor('zzqxwvk', 'A sentence.'), ['A sentence.']);
  assert.deepEqual(examplesFor('zzqxwvk'), []);
});

test('đồng nghĩa / trái nghĩa gộp từ mọi bộ, bỏ chính từ đó, tối đa 6', async () => {
  await loadWordExtras();
  const w = VOCAB_TOPICS[0]!.words[0]!;
  const r = relatedFor(w.word);
  for (const s of w.synonyms ?? []) assert.ok(r.synonyms.includes(s) || r.synonyms.length === 6);
  assert.ok(!r.synonyms.map((s) => s.toLowerCase()).includes(w.word.toLowerCase()));
  assert.ok(r.synonyms.length <= 6 && r.antonyms.length <= 6);
  assert.deepEqual(relatedFor('zzqxwvk', { synonyms: ['a', 'a', 'zzqxwvk'] }), { synonyms: ['a'], antonyms: [] });
});
