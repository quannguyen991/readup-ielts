/** Nguồn bảng glossary cho native, Node và test: import tĩnh (bản web ở glossary-source.web.ts). */
import glossary from '@/data/seed/bilingual/glossary.json';

export type GlossaryTable = Record<string, [string, string]>;

export async function loadGlossaryTable(): Promise<GlossaryTable> {
  return glossary as unknown as GlossaryTable;
}
