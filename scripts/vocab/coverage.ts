/** Đo độ phủ đồng nghĩa / trái nghĩa / ví dụ của mọi bộ từ vựng tiếng Anh. Chạy: npx tsx scripts/vocab/coverage.ts */
import { VOCAB_TOPICS, GLOBAL_SUCCESS_DECKS, BOOK_VOCAB_DECKS, type VocabTopic } from '../../src/data/vocab-topics';
import { LISTENING_DECKS } from '../../src/data/vocab-listening';
import { VFI_DECKS } from '../../src/data/vocab-for-ielts';
import { VFIA_DECKS } from '../../src/data/vocab-for-ielts-advanced';
import { DESTINATION_DECKS } from '../../src/data/destination-vocab';
import { DAILY_TALK_TOPICS } from '../../src/data/vocab-daily';

const groups: Record<string, VocabTopic[]> = {
  topics: VOCAB_TOPICS, globalSuccess: GLOBAL_SUCCESS_DECKS, book: BOOK_VOCAB_DECKS as VocabTopic[],
  listening: LISTENING_DECKS, vfi: VFI_DECKS as VocabTopic[], vfia: VFIA_DECKS as VocabTopic[],
  destination: DESTINATION_DECKS, daily: DAILY_TALK_TOPICS,
};
for (const [name, decks] of Object.entries(groups)) {
  const seen = new Set<string>(); let n = 0, syn = 0, ant = 0, ex = 0;
  for (const d of decks) {
    if (d.language && d.language !== 'en') continue;
    for (const w of d.words) {
      const k = w.word.toLowerCase(); if (seen.has(k)) continue; seen.add(k); n++;
      if (w.synonyms?.length) syn++; if (w.antonyms?.length) ant++; if (w.example?.trim()) ex++;
    }
  }
  console.log(`${name.padEnd(12)} unique=${n} syn=${syn} ant=${ant} ex=${ex}`);
}
