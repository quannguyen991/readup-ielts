import React, { useEffect, useState } from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { WordInfoModal } from '@/components/lookup/TapWord';
import { useStudyTheme } from '@/components/vocab/study/useStudyTheme';
import { useL } from '@/i18n/useL';
import { findDeckRelations } from '@/services/dictionary/deck-dictionary';

/**
 * Dùng chung: chạm vào BẤT KỲ từ nào (kể cả đồng nghĩa, trái nghĩa) → thẻ nghĩa của từ đó.
 * Thẻ là `WordInfoModal` của chạm-vào-từ: bộ từ trong máy → từ điển → mạng, có nút phát âm,
 * ví dụ, và lưu kết quả tra mạng để lần sau khỏi tra lại. Không tra được thì nói rõ, không bịa nghĩa.
 */

/** Bọc một chip bất kỳ: bấm thì mở thẻ nghĩa của `word`. */
export function TapChip({ word, sentence, children, className, style }: {
  word: string;
  sentence?: string;
  children: React.ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { L } = useL();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={L(`Xem nghĩa của ${word}`, `Meaning of ${word}`)}
        onPress={() => setOpen(true)}
        className={className}
        style={style}
      >
        {children}
      </Pressable>
      {open ? <WordInfoModal word={word} sentence={sentence ?? word} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

/** Dải chip từ, mỗi chip bấm được. `words` rỗng thì không vẽ gì. */
export function TapWordChips({ words, sentence, big, tone }: {
  words: readonly string[];
  sentence?: string;
  big?: boolean;
  tone?: { bg: string; ink: string };
}) {
  const theme = useStudyTheme();
  const bg = tone?.bg ?? theme.chipBg;
  const ink = tone?.ink ?? theme.chipInk;
  if (!words.length) return null;
  return (
    <View className="flex-row flex-wrap gap-1.5">
      {words.map((w) => (
        <TapChip key={w} word={w} sentence={sentence} className="rounded-pill px-2.5 py-0.5" style={{ backgroundColor: bg }}>
          <Text className={`font-mid ${big ? 'text-bodyLg' : 'text-label'}`} style={{ color: ink }}>{w}</Text>
        </TapChip>
      ))}
    </View>
  );
}

/**
 * Đồng nghĩa + trái nghĩa của một từ, mỗi từ bấm được. Dùng dữ liệu đã lưu trên thẻ; thẻ cũ (lưu trước khi
 * có hai trường này, hoặc từ lưu lúc đọc báo) thì bù từ các bộ từ của app — nên không còn "mất" đồng nghĩa.
 */
export function useRelations(word: string, synonyms?: readonly string[] | null, antonyms?: readonly string[] | null) {
  const haveBoth = !!synonyms?.length && !!antonyms?.length;
  const [found, setFound] = useState<{ synonyms: string[]; antonyms: string[] } | null>(null);
  useEffect(() => {
    setFound(null);
    if (haveBoth) return;
    let live = true;
    void findDeckRelations(word).then((r) => {
      if (live) setFound(r);
    });
    return () => {
      live = false;
    };
  }, [word, haveBoth]);
  return {
    synonyms: synonyms?.length ? [...synonyms] : found?.synonyms ?? [],
    antonyms: antonyms?.length ? [...antonyms] : found?.antonyms ?? [],
  };
}

export function RelatedWords({ word, synonyms, antonyms, max = 4, sentence }: {
  word: string;
  synonyms?: readonly string[] | null;
  antonyms?: readonly string[] | null;
  max?: number;
  sentence?: string;
}) {
  const { L } = useL();
  const theme = useStudyTheme();
  const rel = useRelations(word, synonyms, antonyms);
  const rows = [
    { key: 'syn', label: L('Đồng nghĩa', 'Synonyms'), words: rel.synonyms.slice(0, max) },
    { key: 'ant', label: L('Trái nghĩa', 'Antonyms'), words: rel.antonyms.slice(0, max) },
  ].filter((r) => r.words.length > 0);
  if (!rows.length) return null;
  return (
    <View className="mt-1.5 gap-1">
      {rows.map((r) => (
        <View key={r.key} className="flex-row flex-wrap items-center gap-1.5">
          <Text className="mr-0.5 font-sans text-label text-muted">{r.label}</Text>
          {r.words.map((w) => (
            <TapChip key={w} word={w} sentence={sentence} className="rounded-pill px-2 py-0.5" style={{ backgroundColor: theme.chipBg }}>
              <Text className="font-mid text-label" style={{ color: theme.chipInk }}>{w}</Text>
            </TapChip>
          ))}
        </View>
      ))}
    </View>
  );
}
