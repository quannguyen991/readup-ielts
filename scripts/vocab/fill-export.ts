/** Xuất danh sách từ còn thiếu đồng nghĩa/ví dụ ra JSON: npx tsx scripts/vocab/fill-export.ts <out.json> */
import { writeFileSync } from 'node:fs';
import { DESTINATION_DECKS } from '../../src/data/destination-vocab';
import { LISTENING_DECKS } from '../../src/data/vocab-listening';
import { BOOK_VOCAB_DECKS } from '../../src/data/vocab-topics';

const out = new Map<string, { word: string; pos: string; vi: string; needSyn: boolean; needEx: boolean }>();
for (const decks of [DESTINATION_DECKS, LISTENING_DECKS, BOOK_VOCAB_DECKS as any[]]) {
  for (const d of decks as any[]) {
    if (d.language && d.language !== 'en') continue;
    for (const w of d.words) {
      if (/^(name|number|aux|art)$/i.test((w.pos ?? '').trim())) continue;
      const k = w.word.trim().toLowerCase();
      const needSyn = !w.synonyms?.length;
      const needEx = !w.example?.trim();
      const prev = out.get(k);
      if (prev) { prev.needSyn &&= needSyn; prev.needEx &&= needEx; if (!prev.vi && w.meaningVi) prev.vi = w.meaningVi; continue; }
      out.set(k, { word: w.word.trim(), pos: (w.pos ?? '').trim(), vi: w.meaningVi ?? '', needSyn, needEx });
    }
  }
}
const todo = [...out.values()].filter((x) => x.needSyn || x.needEx);
const outPath = process.argv[2];
if (!outPath) throw new Error('Thiếu đường dẫn tệp đầu ra (argv[2]).');
writeFileSync(outPath, JSON.stringify(todo, null, 1));
console.log('todo', todo.length, 'syn', todo.filter((x) => x.needSyn).length, 'ex', todo.filter((x) => x.needEx).length);
