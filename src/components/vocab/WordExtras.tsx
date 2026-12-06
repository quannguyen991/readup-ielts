import React, { useMemo, useState } from 'react';

import { WordInfoModal } from '@/components/lookup/TapWord';
import { ExampleSentence } from '@/components/vocab/ExampleSentence';
import { examplesFor, relatedFor, useWordExtrasReady } from '@/services/vocab/word-extras';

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
  // Chỉ mục nạp bất đồng bộ: `ready` đổi khi xong để bảng vẽ lại với câu và từ liên quan.
  const ready = useWordExtrasReady();
  const data = useMemo(
    () => ({ examples: examplesFor(word, example), ...relatedFor(word, { synonyms, antonyms }) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [word, example, synonyms, antonyms, ready],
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
