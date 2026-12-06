import React from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';

import { Screen } from '@/components/layout/Screen';
import { Appear, PressScale } from '@/components/motion/Motion';
import { Icon } from '@/components/ui';
import { TRANSLATION_SETS } from '@/data/translation-sets';
import { PATH_STEPS, stepUnits, topicsForStep, type PathStep } from '@/services/writing/translation-path';
import { color } from '@/theme/tokens';
import { useL } from '@/i18n/useL';
import { STEP_EN } from '@/components/writing/translation-step-en';

/**
 * Lộ trình luyện dịch theo phong cách Band 9: một xấp PHIẾU kem, kẻ vàng kim.
 *
 * Màn này chỉ trả lời một câu: BẮT ĐẦU TỪ ĐÂU. Mỗi bậc là một phiếu có cuống
 * xé bên trái — số bậc 01–05 nằm trên cuống, phần thân ghi tên bậc, một dòng
 * mô tả và số câu phải dịch liền trong một lượt (dãy ô vàng). Các bậc dịch
 * càng dài thì dãy ô càng dài, nên độ khó tăng dần nhìn thấy được ngay.
 *
 * Số mục và số lượt đếm từ dữ liệu thật lúc dựng màn, không gõ tay.
 */

/** Bảng màu Band 9: kem, vàng kim, navy đậm. */
const BAND = {
  cream: '#F3EDE1',
  paper: '#FBF8F1',
  gold: '#B8955A',
  goldSoft: '#E9DCC0',
  navy: '#0F1D33',
  muted: '#6B6253',
};

/**
 * Dòng phụ ngắn cho từng bậc (một ý, dưới ~60 ký tự). Dòng dài trong dữ liệu
 * của bước vẫn còn ở `translation-path.ts` cho màn chi tiết; ở đây chỉ cần
 * biết bậc này luyện gì.
 */
const SHORT_BLURB: Record<string, { vi: string; en: string }> = {
  structure: { vi: 'Gom theo cấu trúc, lấy từ mọi chủ đề.', en: 'Grouped by grammar pattern, across all topics.' },
  topic: { vi: 'Cùng cấu trúc, đổi sang từ vựng từng lĩnh vực.', en: 'Same grammar, new vocabulary for each field.' },
  'para-65': { vi: 'Ba câu liền, giữ mạch giữa các câu.', en: 'Three sentences in a row, keeping the thread.' },
  'para-80': { vi: 'Bốn câu liền, lấy từ những bộ khó nhất.', en: 'Four sentences in a row, from the hardest sets.' },
  essay: { vi: 'Sáu câu liền, đúng khổ một đoạn thân bài.', en: 'Six sentences in a row, one body paragraph.' },
};

const TOTAL_UNITS = PATH_STEPS.reduce((sum, s) => sum + stepUnits(s), 0);

export default function TranslationPathScreen() {
  const wide = useWindowDimensions().width >= 900;
  const { L, en } = useL();

  return (
    <Screen>
      <Pressable onPress={() => router.push('/write' as never)} className="flex-row items-center gap-1.5 self-start">
        <Icon name="chevron-left" size={16} color={color.muted} />
        <Text className="font-semi text-body text-muted">Writing</Text>
      </Pressable>

      <Appear>
        <Text
          className="mt-4 font-heavy text-label"
          style={{ color: BAND.gold, letterSpacing: 1.6 }}
        >
          {L('LỘ TRÌNH DỊCH', 'TRANSLATION PATH')}
        </Text>
        <Text className="mt-1 font-heavy text-pageTitle" style={{ color: BAND.navy }}>
          {L('Luyện dịch', 'Translation practice')}
        </Text>
        <Text className="mt-1 max-w-[640px] font-sans text-bodyLg" style={{ color: BAND.muted }}>
          {L('Từng từ một, leo từ một câu lên trọn đoạn văn.', 'Word by word, climbing from one sentence to a full paragraph.')}
        </Text>

        {/* Bảng số liệu dạng phiếu: ba ô cách nhau bằng vạch vàng. */}
        <View
          className="mt-5 flex-row self-start rounded-panel"
          style={{ backgroundColor: BAND.paper, borderWidth: 1.5, borderColor: BAND.goldSoft }}
        >
          <Stat value={String(PATH_STEPS.length)} label={L('bậc', 'steps')} first />
          <Stat value={TOTAL_UNITS.toLocaleString(en ? 'en-US' : 'vi-VN')} label={L('lượt dịch', 'exercises')} />
          <Stat value={String(TRANSLATION_SETS.length)} label={L('chủ đề', 'topics')} />
        </View>
      </Appear>

      <View className="mt-8" style={{ gap: 16 }}>
        {PATH_STEPS.map((step, i) => (
          // Màn rộng: mỗi bậc thụt thêm một nấc để đọc ra cầu thang. Màn hẹp: xếp thẳng.
          <Appear key={step.id} index={i + 1} style={{ marginLeft: wide ? i * 36 : 0 }}>
            <StepTicket step={step} />
          </Appear>
        ))}
      </View>
      <View className="h-10" />
    </Screen>
  );
}

function Stat({ value, label, first }: { value: string; label: string; first?: boolean }) {
  return (
    <View
      className="px-4 py-2.5"
      style={first ? undefined : { borderLeftWidth: 1.5, borderLeftColor: BAND.goldSoft }}
    >
      <Text className="font-heavy text-cardTitle" style={{ color: BAND.navy }}>
        {value}
      </Text>
      <Text className="font-sans text-label" style={{ color: BAND.muted }}>
        {label}
      </Text>
    </View>
  );
}

function StepTicket({ step }: { step: PathStep }) {
  const topics = topicsForStep(step);
  const { L, en } = useL();
  const tx = en ? STEP_EN[step.id] : undefined;
  const title = tx?.title ?? step.title;
  const badge = tx ? tx.badge : step.badge;
  const short = SHORT_BLURB[step.id];
  const num = String(step.order).padStart(2, '0');

  return (
    <PressScale
      fill
      onPress={() => router.push(`/write/translation/${step.id}` as never)}
      accessibilityRole="button"
      accessibilityLabel={L(`Bậc ${step.order}: ${step.title}`, `Step ${step.order}: ${title}`)}
    >
      <View
        className="flex-row overflow-hidden rounded-panel"
        style={{ backgroundColor: BAND.paper, borderWidth: 1.5, borderColor: BAND.goldSoft, minHeight: 124 }}
      >
        {/* Cuống phiếu: số bậc trên nền navy, đường xé nét đứt bên phải. */}
        <View
          className="items-center justify-center"
          style={{
            width: 84,
            backgroundColor: BAND.navy,
            borderRightWidth: 2,
            borderRightColor: BAND.gold,
            borderStyle: 'dashed',
          }}
        >
          <Text className="font-heavy" style={{ color: BAND.goldSoft, fontSize: 32, lineHeight: 36 }}>
            {num}
          </Text>
          <Text className="mt-0.5 font-heavy" style={{ color: BAND.gold, fontSize: 9, letterSpacing: 1.2 }}>
            {L('BẬC', 'STEP')}
          </Text>
        </View>

        {/* Thân phiếu. */}
        <View className="flex-1 px-4 py-3.5" style={{ gap: 6 }}>
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="font-heavy text-cardTitle" style={{ color: BAND.navy }}>
              {title}
            </Text>
            {badge ? (
              <View className="rounded-pill px-2 py-0.5" style={{ borderWidth: 1.5, borderColor: BAND.gold }}>
                <Text className="font-heavy" style={{ color: BAND.gold, fontSize: 10, letterSpacing: 0.8 }}>
                  {badge}
                </Text>
              </View>
            ) : null}
          </View>

          {short ? (
            <Text className="font-sans text-label" style={{ color: BAND.muted }}>
              {en ? short.en : short.vi}
            </Text>
          ) : null}

          <View className="mt-1 flex-row flex-wrap items-center justify-between gap-2">
            {/* Dãy ô vàng: mỗi ô là một câu phải dịch liền trong một lượt. */}
            <View className="flex-row items-center gap-1">
              {Array.from({ length: step.chunk }, (_, k) => (
                <View key={k} style={{ width: 12, height: 12, backgroundColor: BAND.gold, borderRadius: 2 }} />
              ))}
              <Text className="ml-1.5 font-semi text-label" style={{ color: BAND.navy }}>
                {step.chunk === 1 ? L('1 câu mỗi lượt', '1 sentence per round') : L(`${step.chunk} câu liền`, `${step.chunk} sentences in a row`)}
              </Text>
            </View>
            <Text className="font-semi text-label" style={{ color: BAND.muted }}>
              {L(
                `${topics.length} mục · ${stepUnits(step).toLocaleString('vi-VN')} lượt`,
                `${topics.length} sets · ${stepUnits(step).toLocaleString('en-US')} exercises`,
              )}
            </Text>
          </View>
        </View>

        <View className="items-center justify-center pr-4">
          <View className="h-9 w-9 items-center justify-center rounded-pill" style={{ backgroundColor: BAND.navy }}>
            <Icon name="arrow-right" size={15} color={BAND.goldSoft} strokeWidth={2.4} />
          </View>
        </View>
      </View>
    </PressScale>
  );
}
