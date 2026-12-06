/**
 * Nguồn chỉ mục "phần thêm của từ" cho native và Node (test, script).
 *
 * Bản web nằm ở word-index-source.web.ts và tải HTTP; Metro chọn đúng file theo nền tảng,
 * nên bundle web không chứa JSON chỉ mục này. Sinh bằng `npx tsx scripts/build-word-index.ts`.
 */
import index from '@/data/word-index.json';

export type WordIndexData = {
  examples: Record<string, string[]>;
  related: Record<string, [string[], string[]]>;
};

export async function loadWordIndex(): Promise<WordIndexData | null> {
  return index as unknown as WordIndexData;
}
