/**
 * PHẦN THÊM CỦA MỘT TỪ: hai câu ví dụ, từ đồng nghĩa, từ trái nghĩa — một nguồn cho mọi màn
 * (bảng sau mỗi câu ở màn học, thẻ tra từ, danh sách ôn lặp ngắt quãng).
 *
 * - Ví dụ: câu của chính mục trước, rồi câu khác trong `word-examples.json` (gom từ mọi bộ có cùng từ,
 *   cộng câu viết bổ sung cho từ chỉ có một câu). Không trùng câu.
 * - Đồng nghĩa / trái nghĩa: của chính mục trước, rồi gộp từ mọi bộ IELTS / SAT có cùng từ.
 *
 * Khoá tra là từ viết thường, bỏ khoảng trắng hai đầu.
 */
import examplePool from '@/data/word-examples.json';
import { VOCAB_TOPICS } from '@/data/vocab-topics';
import { SAT_VOCAB_LESSONS } from '@/data/lessons/vocab-lessons';

const POOL = examplePool as Record<string, string[]>;

type Related = { synonyms: string[]; antonyms: string[] };
let RELATED: Map<string, Related> | null = null;

const keyOf = (w: string) => w.trim().toLowerCase();

function relatedIndex(): Map<string, Related> {
  if (RELATED) return RELATED;
  const map = new Map<string, Related>();
  const add = (word: string, syn?: readonly string[], ant?: readonly string[]) => {
    const k = keyOf(word);
    const cur = map.get(k) ?? { synonyms: [], antonyms: [] };
    for (const s of syn ?? []) if (s && !cur.synonyms.includes(s)) cur.synonyms.push(s);
    for (const a of ant ?? []) if (a && !cur.antonyms.includes(a)) cur.antonyms.push(a);
    map.set(k, cur);
  };
  for (const t of VOCAB_TOPICS) for (const w of t.words) add(w.word, w.synonyms, w.antonyms);
  for (const l of SAT_VOCAB_LESSONS) for (const w of l.words) add(w.word, w.synonyms, w.antonyms);
  RELATED = map;
  return map;
}

function uniq(list: readonly (string | null | undefined)[], self: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>([keyOf(self)]);
  for (const raw of list) {
    const s = (raw ?? '').trim();
    if (!s || seen.has(s.toLowerCase())) continue;
    seen.add(s.toLowerCase());
    out.push(s);
  }
  return out;
}

/** Tối đa `max` câu ví dụ khác nhau, câu của chính mục đứng đầu. */
export function examplesFor(word: string, own?: string | null, max = 2): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of [own, ...(POOL[keyOf(word)] ?? [])]) {
    const s = (raw ?? '').trim();
    const k = s.toLowerCase();
    if (!s || seen.has(k)) continue;
    seen.add(k);
    out.push(s);
    if (out.length >= max) break;
  }
  return out;
}

/** Đồng nghĩa / trái nghĩa đã gộp (tối đa 6 mỗi loại), bỏ chính từ đó. */
export function relatedFor(word: string, own?: { synonyms?: readonly string[] | null; antonyms?: readonly string[] | null }): Related {
  const idx = relatedIndex().get(keyOf(word));
  return {
    synonyms: uniq([...(own?.synonyms ?? []), ...(idx?.synonyms ?? [])], word).slice(0, 6),
    antonyms: uniq([...(own?.antonyms ?? []), ...(idx?.antonyms ?? [])], word).slice(0, 6),
  };
}
