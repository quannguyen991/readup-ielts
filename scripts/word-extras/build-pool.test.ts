/**
 * Dựng kho ví dụ cho từ IELTS: gom mọi câu ví dụ có sẵn ở các bộ khác (cùng từ),
 * xuất danh sách từ còn thiếu câu thứ hai để viết bổ sung. Chạy: npx tsx --test scripts/word-extras/build-pool.test.ts
 */
import { test } from 'node:test';
import fs from 'node:fs';
import { VOCAB_TOPICS, BOOK_VOCAB_DECKS } from '@/data/vocab-topics';
import { OXFORD_TOPIC_DECKS } from '@/data/oxford-topics-decks';
import { SAT_VOCAB_LESSONS } from '@/data/lessons/vocab-lessons';

const norm = (s: string) => s.toLowerCase().trim();
const stem = (w: string) => norm(w).replace(/(ing|ed|es|s|e|y)$/, '').slice(0, Math.max(3, norm(w).length - 3));

test('build', () => {
  const ex = new Map<string, string[]>();
  const add = (w: string, e?: string) => {
    if (!e || e.length < 12) return;
    const k = norm(w);
    const s = e.trim();
    if (!s.toLowerCase().includes(stem(w))) return;
    const list = ex.get(k) ?? [];
    if (!list.some((x) => x.toLowerCase() === s.toLowerCase())) list.push(s);
    ex.set(k, list);
  };
  for (const t of VOCAB_TOPICS) for (const w of t.words) add(w.word, w.example);
  for (const b of BOOK_VOCAB_DECKS) for (const w of b.words) add(w.word, w.example);
  for (const d of OXFORD_TOPIC_DECKS) for (const w of d.words) add(w.word, w.example);
  for (const l of SAT_VOCAB_LESSONS) for (const w of l.words) add(w.word, w.example);
  const pool: Record<string, string[]> = {};
  const missing: { word: string; pos: string; vi: string; ex: string }[] = [];
  const seen = new Set<string>();
  for (const t of VOCAB_TOPICS)
    for (const w of t.words) {
      const k = norm(w.word);
      if (seen.has(k)) continue;
      seen.add(k);
      const list = (ex.get(k) ?? []).slice(0, 3);
      pool[k] = list;
      if (list.length < 2) missing.push({ word: w.word, pos: w.pos, vi: w.meaningVi, ex: w.example });
    }
  fs.mkdirSync('scripts/word-extras/out', { recursive: true });
  fs.writeFileSync('scripts/word-extras/out/pool.json', JSON.stringify(pool));
  fs.writeFileSync('scripts/word-extras/out/missing.json', JSON.stringify(missing, null, 0));
  console.log('POOL', Object.keys(pool).length, 'MISSING', missing.length);
});
