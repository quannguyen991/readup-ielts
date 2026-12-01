import React, { useMemo, useState } from 'react';

import { WordInfoModal } from '@/components/lookup/TapWord';
import { ExampleSentence } from '@/components/vocab/ExampleSentence';
import { examplesFor, relatedFor } from '@/services/vocab/word-extras';

import { WordExtrasRows } from './WordExtrasRows';

/**
 * Hai câu ví dụ + dòng Đồng nghĩa + dòng Trái nghĩa của một từ; bấm từ đồng/trái nghĩa mở thẻ tra từ.
 * Dùng ở bảng sau mỗi câu của màn học và ở danh sách ôn lặp ngắt quãng.
 */
export function WordExtras({
  word,
  example,
  synonyms,
  antonyms,
  labelWidth,
  dark,
}: {
  word: string;
  example?: string | null;
  synonyms?: readonly string[] | null;
  antonyms?: readonly string[] | null;
  labelWidth?: number;
  dark?: boolean;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const data = useMemo(
    () => ({ examples: examplesFor(word, example), ...relatedFor(word, { synonyms, antonyms }) }),
    [word, example, synonyms, antonyms],
  );
  return (
    <>
      <WordExtrasRows
        word={word}
        examples={data.examples}
        synonyms={data.synonyms}
        antonyms={data.antonyms}
        onLookup={setPicked}
        labelWidth={labelWidth}
        dark={dark}
        renderExample={(s) => <ExampleSentence example={s} word={word} />}
      />
      {picked ? <WordInfoModal word={picked} sentence="" onClose={() => setPicked(null)} /> : null}
    </>
  );
}
