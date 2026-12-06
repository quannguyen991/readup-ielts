import React, { useMemo } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';

import { Grid } from '@/components/layout/Grid';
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

/** Icon pixel neon của từng nhóm kỹ năng (dùng cho viên số liệu ở đầu trang). */
const SKILL_ICON: Record<IeltsSkill, NeonIconId> = {
  reading: 'book',
  listening: 'speaker',
  writing: 'star5',
  speaking: 'flame',
  other: 'gem',
};

/** Icon riêng từng trang con; trang con mới chưa có ở đây thì lấy icon của nhóm kỹ năng. */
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

/** Bảng màu xoay vòng cho các thẻ, cùng họ với trang SAT. */
const TONES = ['sunset', 'ocean', 'berry', 'lime', 'gold', 'grape'] as const;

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
 * Trang tổng quan IELTS, bố cục như trang SAT: đầu trang hero và một lưới thẻ gọn,
 * mỗi thẻ một tông màu, một icon pixel và nhãn kỹ năng. Không còn mục kỹ năng có
 * thanh tiêu đề và thẻ nổi bật rộng cả hàng.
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

      <Grid columns={3} tabletColumns={2} mobileColumns={2} gap={14}>
        {items.map((item, index) => {
          const skill = IELTS_SKILL_OF[item.key] ?? 'other';
          return (
            <NeonTile
              key={item.key}
              title={navLabel(item, locale)}
              chip={SKILL_NAME[skill][locale].toUpperCase()}
              index={String(index + 1).padStart(2, '0')}
              icon={ITEM_ICON[item.key] ?? SKILL_ICON[skill]}
              palette={NEON_PALETTES[TONES[index % TONES.length]!]!}
              minHeight={wide ? 220 : 215}
              onPress={() => router.push(item.href as never)}
            />
          );
        })}
      </Grid>
    </View>
  );
}
