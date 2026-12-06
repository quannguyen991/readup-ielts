import { DESTINATION_DECKS } from '../../src/data/destination-vocab';
import { LISTENING_DECKS } from '../../src/data/vocab-listening';
import { BOOK_VOCAB_DECKS } from '../../src/data/vocab-topics';
const show = (name: string, decks: any[]) => {
  const seen = new Set<string>(); const miss: any[] = [];
  for (const d of decks) { if (d.language && d.language !== 'en') continue;
    for (const w of d.words) { const k = w.word.toLowerCase(); if (seen.has(k)) continue; seen.add(k);
      if (!w.synonyms?.length || !w.example?.trim()) miss.push({ s: d.slug, w: w.word, pos: w.pos, noSyn: !w.synonyms?.length, noEx: !w.example?.trim(), vi: w.meaningVi }); } }
  console.log(name, miss.length, JSON.stringify(miss.slice(0, 6)));
  const pos: Record<string, number> = {}; for (const m of miss) pos[m.pos] = (pos[m.pos] ?? 0) + 1; console.log(JSON.stringify(pos));
  const multi = miss.filter(m => m.w.trim().includes(' ')).length; console.log('multiword', multi);
};
show('destination', DESTINATION_DECKS); show('listening', LISTENING_DECKS); show('book', BOOK_VOCAB_DECKS as any[]);
