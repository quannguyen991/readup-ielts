import React, { useMemo } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';

import { Grid } from '@/components/layout/Grid';
import { NeonIcon, NeonWindow, PixelText } from '@/components/neon/Neon';
import type { NeonIconId } from '@/components/neon/neon-art';
import { NEON_PALETTES, NeonTile } from '@/components/neon/NeonTile';
import { OverviewHero } from '@/components/neon/OverviewHero';
import { useL } from '@/i18n/useL';
import { IELTS_SKILL_OF, IELTS_SKILL_ORDER, type IeltsSkill } from '@/navigation/ielts-focus';
import { NAV_GROUPS, navLabel } from '@/navigation/nav-items';

const SKILL_NAME: Record<IeltsSkill, { vi: string; en: string }> = {
  reading: { vi: 'Đọc', en: 'Reading' },
  listening: { vi: 'Nghe', en: 'Listening' },
  writing: { vi: 'Viết', en: 'Writing' },
  speaking: { vi: 'Nói', en: 'Speaking' },
  other: { vi: 'Khác', en: 'Other' },
};

/** Icon pixel neon của từng trang con; trang con mới chưa có ở đây thì lấy icon của nhóm kỹ năng. */
const ITEM_ICON: Record<string, NeonIconId> = {
  'luyen-doc': 'book',
  'ielts-skills': 'gem',
  'mock-tests': 'medal',
  'ielts-source-practice': 'trophy',
  library: 'moon',
  bilingual: 'planet',
  writing: 'star5',
  grammar: 'bolt',
  'video-hub': 'gamepad',
  listening: 'speaker',
  sentence: 'note',
  hub: 'flame',
  'toeic-toefl': 'cloud',
  'hsa-english': 'crown',
};

const SKILL_ICON: Record<IeltsSkill, NeonIconId> = {
  reading: 'book',
  listening: 'speaker',
  writing: 'star5',
  speaking: 'flame',
  other: 'gem',
};

/** Tông màu theo nhóm kỹ năng, xoay vòng trong nhóm. */
const SKILL_TONES: Record<IeltsSkill, string[]> = {
  reading: ['sunset', 'gold', 'berry', 'grape'],
  listening: ['ocean', 'lime', 'grape'],
  writing: ['grape', 'berry'],
  speaking: ['berry', 'sunset', 'ocean'],
  other: ['lime', 'gold', 'ocean', 'grape'],
};

/** Màu ô số của từng bước — cùng bảng với trang SAT. */
const STEP_COLORS = ['#FF5DB1', '#6A3FE0', '#19B8C8', '#FF8A3D'];

/** Bốn bước theo thứ tự nên làm, cùng khuôn với "Lộ trình 4 bước" của SAT. */
const IELTS_STEPS: {
  key: string;
  title: { vi: string; en: string };
  sub: { vi: string; en: string };
  primary: { vi: string; en: string };
  href: string;
  more?: { key: string; vi: string; en: string; href: string }[];
}[] = [
  {
    key: 'read',
    title: { vi: 'Đọc bài thật', en: 'Read real passages' },
    sub: { vi: 'Đọc bài báo song ngữ, tra từ ngay trong bài', en: 'Read bilingual articles, look up words in place' },
    primary: { vi: 'Luyện đọc', en: 'Reading' },
    href: '/luyen-doc',
    more: [{ key: 'lib', vi: 'Kho bài đọc', en: 'Reading library', href: '/library' }],
  },
  {
    key: 'drill',
    title: { vi: 'Luyện theo dạng bài', en: 'Drill by question type' },
    sub: { vi: 'Từng dạng câu hỏi, từ dễ đến khó', en: 'Each question type, easy to hard' },
    primary: { vi: 'Vào luyện', en: 'Start drilling' },
    href: '/ielts/skills',
  },
  {
    key: 'tests',
    title: { vi: 'Đề thật Cambridge', en: 'Real Cambridge tests' },
    sub: { vi: 'Làm đề đầy đủ, chấm ngay và xem lời giải', en: 'Full tests, instant marking and explanations' },
    primary: { vi: 'Chọn đề', en: 'Pick a test' },
    href: '/ielts-source-practice',
    more: [{ key: 'mock', vi: 'Thi thử Reading', en: 'Reading mock', href: '/mock-tests' }],
  },
  {
    key: 'write',
    title: { vi: 'Viết & nói', en: 'Write & speak' },
    sub: { vi: 'Chấm Writing theo tiêu chí, luyện Speaking với gia sư AI', en: 'Writing scored by criteria, Speaking with an AI tutor' },
    primary: { vi: 'Viết bài', en: 'Write' },
    href: '/write',
    more: [{ key: 'speak', vi: 'Luyện nói', en: 'Speaking', href: '/hub/ielts' }],
  },
];

/**
 * Trang tổng quan IELTS, theo đúng khuôn trang SAT (`app/sat/index.tsx`): đầu trang neon
 * có chữ IELTS, "Lộ trình 4 bước" với một nút chính mỗi bước, rồi lưới thẻ neon cho mọi
 * tính năng, gom theo kỹ năng bằng nhãn trên mỗi thẻ.
 */
export function IeltsFocusPicker() {
  const { L, locale } = useL();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const tablet = width >= 768;

  const items = useMemo(
    () => NAV_GROUPS.flatMap((g) => g.items).find((i) => i.key === 'ielts')?.children ?? [],
    [],
  );

  const ordered = useMemo(
    () => IELTS_SKILL_ORDER.flatMap((skill) => items.filter((i) => IELTS_SKILL_OF[i.key] === skill).map((item) => ({ item, skill }))),
    [items],
  );

  return (
    <View className="w-full self-center" style={{ gap: 18, maxWidth: 1080 }}>
      <OverviewHero
        variant="neon"
        text="IELTS"
        pills={IELTS_SKILL_ORDER.flatMap((skill) => {
          const n = items.filter((i) => IELTS_SKILL_OF[i.key] === skill).length;
          return n ? [{ icon: SKILL_ICON[skill], label: `${n} ${SKILL_NAME[skill][locale]}` }] : [];
        })}
        primary={{ label: L('Luyện đọc', 'Reading'), onPress: () => router.push('/luyen-doc' as never) }}
        secondary={{ label: L('Theo dạng bài', 'By type'), onPress: () => router.push('/ielts/skills' as never) }}
      />

      <NeonWindow title={L('Lộ trình 4 bước', '4-step path')} icon="rocket" padded={false}>
        {IELTS_STEPS.map((step, i) => (
          <View
            key={step.key}
            style={{
              flexDirection: wide ? 'row' : 'column',
              alignItems: wide ? 'center' : 'stretch',
              gap: wide ? 18 : 10,
              padding: wide ? 18 : 14,
              borderTopWidth: i === 0 ? 0 : 2,
              borderColor: '#E9E4FF',
              backgroundColor: '#FFFFFF',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: wide ? 1 : undefined, minWidth: 0 }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: STEP_COLORS[i % STEP_COLORS.length],
                  borderWidth: 2,
                  borderColor: 'rgba(255,255,255,0.7)',
                  ...({ boxShadow: '0 4px 0 rgba(42,34,181,0.35)' } as object),
                }}
              >
                <PixelText size={40}>{String(i + 1)}</PixelText>
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text className="font-heavy" style={{ fontSize: 18, lineHeight: 24, color: '#0F1D33' }}>
                  {locale === 'en' ? step.title.en : step.title.vi}
                </Text>
                <Text className="font-semi" style={{ fontSize: 13, lineHeight: 19, color: '#4B4670' }}>
                  {locale === 'en' ? step.sub.en : step.sub.vi}
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push(step.href as never)}
                style={({ hovered, pressed }: { hovered?: boolean; pressed?: boolean }) =>
                  ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    minHeight: 46,
                    paddingLeft: 18,
                    paddingRight: 8,
                    borderRadius: 23,
                    backgroundColor: hovered ? '#3A31C8' : '#2A22B5',
                    borderWidth: 2,
                    borderColor: '#8F84FF',
                    transform: [{ translateY: pressed ? 3 : 0 }],
                    boxShadow: pressed ? '0 1px 0 #1A1566' : '0 4px 0 #1A1566',
                  }) as object
                }
              >
                <Text className="font-nun-heavy" style={{ fontSize: 15, color: '#FFFFFF' }}>
                  {locale === 'en' ? step.primary.en : step.primary.vi}
                </Text>
                <NeonIcon name="next" height={30} />
              </Pressable>
              {(step.more ?? []).map((m) => (
                <Pressable key={m.key} accessibilityRole="link" onPress={() => router.push(m.href as never)} style={{ paddingVertical: 4 }}>
                  <Text className="font-semi" style={{ fontSize: 14, color: '#6A4BD9' }}>
                    {locale === 'en' ? m.en : m.vi} →
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </NeonWindow>

      <Grid columns={3} tabletColumns={2} mobileColumns={2} gap={14}>
        {ordered.map(({ item, skill }, index) => (
          <NeonTile
            key={item.key}
            title={navLabel(item, locale)}
            chip={SKILL_NAME[skill][locale].toUpperCase()}
            index={String(index + 1).padStart(2, '0')}
            icon={ITEM_ICON[item.key] ?? SKILL_ICON[skill]}
            palette={NEON_PALETTES[SKILL_TONES[skill][index % SKILL_TONES[skill].length]!]!}
            minHeight={tablet ? 200 : 190}
            onPress={() => router.push(item.href as never)}
          />
        ))}
      </Grid>
    </View>
  );
}
