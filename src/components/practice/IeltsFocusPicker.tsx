import React, { useMemo } from 'react';
import { View, useWindowDimensions } from 'react-native';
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

/**
 * Trang tổng quan IELTS, bố cục như trang SAT: đầu trang hero và một lưới thẻ gọn,
 * mỗi thẻ một tông màu, một icon pixel và nhãn kỹ năng. Không còn mục kỹ năng có
 * thanh tiêu đề và thẻ nổi bật rộng cả hàng.
 */
export function IeltsFocusPicker() {
  const { L, locale } = useL();
  const { width } = useWindowDimensions();
  const wide = width >= 768;

  const items = useMemo(
    () => NAV_GROUPS.flatMap((g) => g.items).find((i) => i.key === 'ielts')?.children ?? [],
    [],
  );

  return (
    <View style={{ gap: 22 }}>
      <OverviewHero
        variant="sunset"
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
