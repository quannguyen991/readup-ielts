/**
 * Nguồn bảng glossary cho web: `import()` động, nên Metro tách bảng ~0,5 MB thành một chunk riêng
 * và chỉ tải khi app mở (không nằm trong bundle chung).
 */
import type { GlossaryTable } from './glossary-source';

export async function loadGlossaryTable(): Promise<GlossaryTable> {
  const m = await import('@/data/seed/bilingual/glossary.json');
  return ((m as { default?: unknown }).default ?? m) as GlossaryTable;
}
