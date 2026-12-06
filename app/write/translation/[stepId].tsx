import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Screen } from '@/components/layout/Screen';
import { PressScale } from '@/components/motion/Motion';
import { Button, Icon } from '@/components/ui';
import { SENTENCE_DIFFICULTY_LABEL } from '@/data/sentence-drills';
import {
  PATH_STEPS,
  getStep,
  topicsForStep,
  type PathTopic,
} from '@/services/writing/translation-path';
import { useSentenceStore } from '@/store/useSentenceStore';
import { color } from '@/theme/tokens';
import { useL } from '@/i18n/useL';
import { STEP_EN } from '@/components/writing/translation-step-en';

const DIFFICULTY_EN: Record<string, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

/** Bảng màu Band 9, cùng bộ với trang lộ trình. */
const BAND = {
  paper: '#FBF8F1',
  gold: '#B8955A',
  goldSoft: '#E9DCC0',
  navy: '#0F1D33',
  muted: '#6B6253',
};

/** Tên nhóm cấu trúc của Bước 1 khi giao diện tiếng Anh (tra theo id nhóm). */
const STRUCTURE_EN: Record<string, string> = {
  passive: 'Passive voice',
  conditional: 'Conditionals',
  relative: 'Relative clauses',
  comparison: 'Comparisons',
  perfect: 'Perfect tenses',
  continuous: 'Continuous tenses',
  past: 'Past tenses',
  present: 'Present simple',
};

/**
 * Các mục luyện trong MỘT bước, dựng theo phiếu Band 9 như trang lộ trình.
 *
 * Thanh chọn bước vẫn nằm ngay đầu màn để đổi bậc không phải quay ra ngoài. Mỗi
 * mục là một phiếu: cuống navy đánh số, thân ghi tên, một dòng mô tả và số lượt.
 * Số lần đã luyện lấy từ lịch sử thật của người học.
 */

const STEP_TONES: Record<string, string> = {
  structure: '#0F1D33',
  topic: '#B8955A',
  'para-65': '#8C6D3A',
  'para-80': '#5E4A26',
  essay: '#3A2E17',
};

export default function TranslationStepScreen() {
  const { stepId } = useLocalSearchParams<{ stepId: string }>();
  const step = typeof stepId === 'string' ? getStep(stepId) : undefined;
  const { L, en } = useL();

  if (!step) {
    return (
      <Screen>
        <Text className="font-strong text-cardTitle text-ink">{L('Không có bước này.', "This step doesn't exist.")}</Text>
        <Button
          className="mt-4"
          label={L('Về lộ trình dịch', 'Back to translation path')}
          onPress={() => router.replace('/write/translation' as never)}
        />
      </Screen>
    );
  }

  const topics = topicsForStep(step);
  const structure = step.id === 'structure';

  return (
    <Screen>
      <Pressable
        onPress={() => router.push('/write/translation' as never)}
        className="flex-row items-center gap-1.5"
      >
        <Icon name="chevron-left" size={16} color={color.ink} />
        <Text className="font-semi text-body text-ink">{L('Danh sách bước', 'All steps')}</Text>
      </Pressable>

      {/* Thanh chọn bước — cuộn ngang ở khổ hẹp thay vì xuống dòng thành hai hàng. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-3"
        contentContainerStyle={{ gap: 8, paddingRight: 8 }}
      >
        {PATH_STEPS.map((s) => {
          const active = s.id === step.id;
          const t = STEP_TONES[s.id] ?? BAND.navy;
          return (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              onPress={() => router.replace(`/write/translation/${s.id}` as never)}
              className="rounded-panel px-3 py-2"
              style={{
                borderWidth: 1.5,
                borderColor: active ? t : BAND.goldSoft,
                backgroundColor: active ? t : BAND.paper,
              }}
            >
              <Text
                className="font-heavy text-label"
                style={{ color: active ? BAND.goldSoft : BAND.muted, fontSize: 10, letterSpacing: 0.8 }}
              >
                {L('BƯỚC', 'STEP')} {s.order}
              </Text>
              <Text
                className="font-semi text-label"
                style={{ color: active ? '#FFFFFF' : BAND.navy }}
              >
                {(en ? STEP_EN[s.id]?.title : undefined) ?? s.title}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text className="mt-5 font-heavy text-pageTitle" style={{ color: BAND.navy }}>
        {(en ? STEP_EN[step.id]?.title : undefined) ?? step.title}
      </Text>
      <Text className="mt-1 font-sans text-body" style={{ maxWidth: 640, color: BAND.muted }}>
        {(en ? STEP_EN[step.id]?.blurb : undefined) ?? step.blurb}
      </Text>

      <Text className="mt-6 font-heavy text-label" style={{ letterSpacing: 1.2, color: BAND.gold }}>
        {L(`${topics.length} MỤC`, `${topics.length} SETS`)}
      </Text>

      <View className="mt-3" style={{ gap: 14 }}>
        {topics.map((topic) => (
          <TopicTicket key={topic.id} topic={topic} chunk={step.chunk} structure={structure} />
        ))}
      </View>
      <View className="h-10" />
    </Screen>
  );
}

function TopicTicket({ topic, chunk, structure }: { topic: PathTopic; chunk: number; structure: boolean }) {
  const sessions = useSentenceStore((s) => s.sessions);
  const { L, en } = useL();
  const structureEn = en && structure ? STRUCTURE_EN[topic.id] : undefined;
  const done = useMemo(
    () => (topic.setId ? sessions.filter((x) => x.mode === 'translation' && x.setId === topic.setId).length : 0),
    [sessions, topic.setId],
  );
  const title = structureEn ?? topic.title;
  const blurb = structureEn ? `Every ${structureEn.toLowerCase()} sentence in the bank, drawn from all topics.` : topic.blurb;
  const levelText = topic.level
    ? en
      ? (DIFFICULTY_EN[topic.level] ?? SENTENCE_DIFFICULTY_LABEL[topic.level])
      : SENTENCE_DIFFICULTY_LABEL[topic.level]
    : L('Cấu trúc câu', 'Sentence structure');

  return (
    <PressScale fill onPress={() => router.push(topic.href as never)} accessibilityRole="button" accessibilityLabel={title}>
      <View
        className="flex-row overflow-hidden rounded-panel"
        style={{ backgroundColor: BAND.paper, borderWidth: 1.5, borderColor: BAND.goldSoft, minHeight: 104 }}
      >
        {/* Cuống phiếu: số thứ tự mục, đường xé nét đứt bên phải. */}
        <View
          className="items-center justify-center"
          style={{ width: 64, backgroundColor: BAND.navy, borderRightWidth: 2, borderRightColor: BAND.gold, borderStyle: 'dashed' }}
        >
          <Text className="font-heavy" style={{ color: BAND.goldSoft, fontSize: 24, lineHeight: 28 }}>
            {String(topic.index).padStart(2, '0')}
          </Text>
        </View>

        <View className="flex-1 px-4 py-3" style={{ gap: 4 }}>
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="font-heavy text-cardTitle" style={{ color: BAND.navy }}>
              {title}
            </Text>
            <View className="rounded-pill px-2 py-0.5" style={{ borderWidth: 1.5, borderColor: BAND.gold }}>
              <Text className="font-heavy" style={{ color: BAND.gold, fontSize: 10, letterSpacing: 0.8 }}>
                {levelText.toUpperCase()}
              </Text>
            </View>
          </View>
          <Text className="font-sans text-label" style={{ color: BAND.muted }} numberOfLines={2}>
            {blurb}
          </Text>
          <View className="mt-1 flex-row flex-wrap items-center gap-3">
            <Text className="font-semi text-label" style={{ color: BAND.navy }}>
              {L(`${topic.units} lượt`, `${topic.units} rounds`)}
            </Text>
            {chunk > 1 ? (
              <Text className="font-semi text-label" style={{ color: BAND.navy }}>
                {L(`${chunk} câu mỗi lượt`, `${chunk} sentences per round`)}
              </Text>
            ) : null}
            {done > 0 ? (
              <Text className="font-semi text-label" style={{ color: BAND.gold }}>
                {L(`Đã luyện ${done} lần`, `Practised ${done}×`)}
              </Text>
            ) : null}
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
