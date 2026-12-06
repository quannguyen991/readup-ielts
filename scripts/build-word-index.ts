/**
 * Sinh chỉ mục "phần thêm của từ" (câu ví dụ, đồng nghĩa, trái nghĩa) từ kho bộ từ.
 *
 * VÌ SAO PHẢI SINH SẴN. Bản cũ import thẳng `vocab-topics` và các kho từ (khoảng 39 MB
 * JSON) từ `word-extras.ts`, mà màn hình gốc của app lại đi qua file đó. Hậu quả: mọi
 * trang, kể cả trang chủ, đều tải toàn bộ kho từ trước khi vẽ. Chỉ mục gọn (vài MB)
 * tách ra file riêng: web tải nó khi người học mở một bài có từ, không tải lúc mở app.
 *
 * Ghi ra hai nơi:
 *   - src/data/word-index.json        — native và test (import tĩnh)
 *   - public/data/word-index.json     — web (tải HTTP)
 *
 * Chạy lại mỗi khi đổi kho bộ từ:
 *     npx tsx scripts/build-word-index.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';

import examplePool from '../src/data/word-examples.json';
import { VOCAB_TOPICS } from '../src/data/vocab-topics';
import { SAT_MATH_VOCAB_LESSONS, SAT_VOCAB_LESSONS } from '../src/data/lessons/vocab-lessons';

const keyOf = (w: string) => w.trim().toLowerCase();

type Rel = { s: string[]; a: string[] };
const related = new Map<string, Rel>();

function add(word: string, syn?: readonly string[] | null, ant?: readonly string[] | null) {
  const k = keyOf(word);
  const cur = related.get(k) ?? { s: [], a: [] };
  for (const x of syn ?? []) if (x && !cur.s.includes(x)) cur.s.push(x);
  for (const x of ant ?? []) if (x && !cur.a.includes(x)) cur.a.push(x);
  related.set(k, cur);
}

for (const t of VOCAB_TOPICS) for (const w of t.words) add(w.word, w.synonyms, w.antonyms);
for (const l of SAT_VOCAB_LESSONS) for (const w of l.words) add(w.word, w.synonyms, w.antonyms);

const out = {
  examples: examplePool as Record<string, string[]>,
  related: Object.fromEntries([...related.entries()].map(([k, v]) => [k, [v.s, v.a]])),
};
const json = JSON.stringify(out);

writeFileSync('src/data/word-index.json', json);

// Từ của các bài toán SAT (chỉ slug + từ): sat-slug-migration dùng để tìm từ thuộc bài nào,
// mà không kéo cả kho bài SAT Verbal vào lúc khởi động.
const mathWords = Object.fromEntries(SAT_MATH_VOCAB_LESSONS.map((l) => [l.slug, l.words.map((w) => w.word)]));
writeFileSync('src/data/sat-math-lesson-words.json', JSON.stringify(mathWords));
mkdirSync('public/data', { recursive: true });
writeFileSync('public/data/word-index.json', json);
console.log(`word-index: ${related.size} từ có đồng/trái nghĩa, ${Object.keys(out.examples).length} từ có câu ví dụ, ${(json.length / 1e6).toFixed(2)} MB`);
