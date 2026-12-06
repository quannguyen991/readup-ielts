/**
 * Nguồn chỉ mục "phần thêm của từ" cho web: tải `/data/word-index.json` (sinh bởi
 * scripts/build-word-index.ts, sao chép vào public/data/).
 *
 * Máy chủ (SSR) không tải gì và trả null, nên lần vẽ đầu trên máy chủ và trên trình duyệt
 * giống nhau; dữ liệu đến sau khi trang đã mở.
 */
import type { WordIndexData } from './word-index-source';

export async function loadWordIndex(): Promise<WordIndexData | null> {
  if (typeof window === 'undefined') return null;
  const res = await fetch('/data/word-index.json');
  if (!res.ok) throw new Error(`word-index: HTTP ${res.status}`);
  return (await res.json()) as WordIndexData;
}
