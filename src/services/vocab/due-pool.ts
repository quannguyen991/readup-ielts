import type { StudyWord } from './topic-study';

const key = (word: string) => word.trim().toLowerCase();

/**
 * Gom mọi từ đến hạn của MỌI bộ thành một danh sách phẳng để xáo chung ("Trộn thẻ để ôn").
 *
 * - `dueByDeck`: kết quả `dueBySlugToday` — bộ → các từ (chữ thường) đến hạn hôm nay. Đây cũng là nguồn của
 *   con số "N từ đến hạn" ở trang chủ, nên hai chỗ luôn khớp nhau.
 * - `notebookWords`: mọi mục trong sổ từ. Từ không thuộc bộ nào (lưu lúc đọc bài) chỉ có ở đây.
 * - `deckWordsOf(slug)`: từ chi tiết của một bộ. Bản của bộ được ưu tiên hơn bản trong sổ từ.
 *
 * Từ đến hạn không tìm thấy dữ liệu ở đâu thì bỏ qua. Mỗi từ xuất hiện đúng một lần.
 */
export function dueWordPool(
  dueByDeck: Readonly<Record<string, readonly string[]>>,
  notebookWords: readonly StudyWord[],
  deckWordsOf: (deckSlug: string) => readonly StudyWord[],
  notebookSlug: string,
): StudyWord[] {
  const dueKeys = new Set<string>();
  for (const lemmas of Object.values(dueByDeck)) for (const lemma of lemmas) dueKeys.add(key(lemma));

  const byKey = new Map<string, StudyWord>();
  for (const w of notebookWords) {
    if (dueKeys.has(key(w.word))) byKey.set(key(w.word), w);
  }
  for (const deckSlug of Object.keys(dueByDeck)) {
    if (deckSlug === notebookSlug) continue;
    for (const w of deckWordsOf(deckSlug)) {
      if (dueKeys.has(key(w.word))) byKey.set(key(w.word), w);
    }
  }

  const out: StudyWord[] = [];
  for (const k of dueKeys) {
    const w = byKey.get(k);
    if (w) out.push(w);
  }
  return out;
}
