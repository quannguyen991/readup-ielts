import React, { useCallback, useMemo } from 'react';
import { Platform, Text, View } from 'react-native';

import { NeonBackdrop, NeonPill } from '@/components/neon/Neon';
import type { NeonScene } from '@/components/neon/Neon';
import { deckProgress, type DeckProgress } from '@/services/vocab/deck-library';
import { studiedLemmas } from '@/services/vocab/topic-fsrs';
import { useTopicStudyStore } from '@/store/useTopicStudyStore';
import { useVocabStore } from '@/store/useVocabStore';

/**
 * Tiến độ của một nhóm buổi học (sách, chủ đề). Cùng luật với thư viện bộ từ: mỗi buổi giữ mức nhớ theo từng từ,
 * gộp các buổi lại rồi đếm đã nhớ / đang học. Chỉ đọc dữ liệu học thật của người dùng, không tự bịa số.
 */
type StageMap = Parameters<typeof deckProgress>[1];

export function useBookProgress(): (slugs: readonly string[], words: readonly { word: string }[]) => DeckProgress {
  const stages = useTopicStudyStore((s) => s.stages);
  const lastAt = useTopicStudyStore((s) => s.lastAt);
  const entries = useVocabStore((s) => s.entries);
  const cards = useVocabStore((s) => s.cards);
  const studied = useMemo(() => studiedLemmas({ entries, cards }), [entries, cards]);

  return useCallback(
    (slugs, words) => {
      const merged: Record<string, NonNullable<StageMap>[string]> = {};
      let last: string | null = null;
      for (const slug of slugs) {
        Object.assign(merged, stages[slug] ?? {});
        const at = lastAt?.[slug];
        if (at && (!last || at > last)) last = at;
      }
      return deckProgress(words, merged, last, studied);
    },
    [stages, lastAt, studied],
  );
}

const WEB = Platform.OS === 'web';
const INK = '#2B1D00';
const GOLD = '#FFD84A';

/**
 * Đầu trang sách / chủ đề, cùng khung với đầu trang "Hôm nay": nền neon tím xanh có sao, viên số liệu,
 * nhãn vàng và tên lớn màu trắng. Chỉ là giao diện; chữ do nơi gọi đưa vào.
 */
export function BookStageHeader({
  wide,
  scene = 'vocab',
  eyebrow,
  title,
  blurb,
  chips,
}: {
  wide: boolean;
  scene?: NeonScene;
  eyebrow: string;
  title: string;
  blurb?: string;
  chips: string[];
}) {
  return (
    <View style={{ borderRadius: 28, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(160,150,255,0.35)' }}>
      <NeonBackdrop scene={scene} />
      <View style={{ padding: wide ? 28 : 18, paddingTop: wide ? 24 : 18, gap: wide ? 16 : 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          <View style={{ backgroundColor: GOLD, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1, borderColor: '#FFF1A8' }}>
            <Text className="font-nun-heavy" style={{ fontSize: 12, color: INK }}>
              {eyebrow}
            </Text>
          </View>
          {chips.map((label) => (
            <NeonPill key={label} icon="star5" label={label} />
          ))}
        </View>
        <Text
          className="font-nun-heavy"
          style={{
            fontSize: wide ? 36 : 26,
            lineHeight: wide ? 42 : 32,
            color: '#FFFFFF',
            ...(WEB ? ({ textShadow: '0 2px 0 rgba(20,8,70,0.45), 0 4px 16px rgba(20,8,70,0.5)' } as object) : {}),
          }}
        >
          {title}
        </Text>
        {blurb ? (
          <Text className="font-nun-strong" style={{ fontSize: 14, lineHeight: 20, color: 'rgba(255,255,255,0.9)' }}>
            {blurb}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
