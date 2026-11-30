import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';

import { STAGE_TONE } from '@/components/catalog/catalog-model';
import { NightHero } from '@/components/catalog/NightHero';
import { STAGE_ART } from '@/components/catalog/night-art';
import { NeonWindow } from '@/components/neon/Neon';
import { Grid } from '@/components/layout/Grid';
import { Screen } from '@/components/layout/Screen';
import { Icon } from '@/components/ui';
import { levelOf, splitLevelSlug } from '@/data/study-decks';
import { VOCAB_TOPICS } from '@/data/vocab-topics';
import { useL } from '@/i18n/useL';
import { mergeStagesByBase } from '@/services/vocab/deck-library';
import { buildLevelPlan, partStatus, PLAN_LEVELS, recordCompletions, summarizePlan, type PartStatus, type PlanLevel } from '@/services/vocab/level-plan';
import { studiedLemmas } from '@/services/vocab/topic-fsrs';
import { useLevelPlanStore } from '@/store/useLevelPlanStore';
import { todayKey } from '@/store/persist';
import { useTopicStudyStore } from '@/store/useTopicStudyStore';
import { useVocabStore } from '@/store/useVocabStore';

/**
 * CHỈ TIÊU TỪ VỰNG MỖI NGÀY: 50 chủ đề IELTS × 4 mức = 200 phần, mỗi ngày xong ít nhất một phần.
 * Tiến độ tự cập nhật từ dữ liệu học thật; học thêm phần nào (kể cả nhảy sang mức khác) cũng được tính.
 */

const PLAN = buildLevelPlan(VOCAB_TOPICS, levelOf);
const INK = '#2B2350';
const MUTED = '#6B6590';
const GOOD = '#1E9E6A';

export default function DailyVocabQuotaScreen() {
  const { L, en } = useL();
  const stages = useTopicStudyStore((s) => s.stages);
  const entries = useVocabStore((s) => s.entries);
  const cards = useVocabStore((s) => s.cards);
  const startDate = useLevelPlanStore((s) => s.startDate);
  const completedAt = useLevelPlanStore((s) => s.completedAt);
  const start = useLevelPlanStore((s) => s.start);
  const setCompletedAt = useLevelPlanStore((s) => s.setCompletedAt);
  const [open, setOpen] = useState<PlanLevel | null>(null);
  const today = todayKey();

  const statuses = useMemo(() => {
    const merged = mergeStagesByBase(stages, (slug) => splitLevelSlug(slug).base);
    const studied = studiedLemmas({ entries, cards });
    return PLAN.map((p) => partStatus(p, merged[p.topicSlug], studied));
  }, [stages, entries, cards]);

  // Phần vừa xong được ghi ngày hôm nay, để biết hôm nay đã đạt chỉ tiêu chưa.
  useEffect(() => {
    if (!startDate) return;
    const next = recordCompletions(completedAt, statuses, today);
    if (next !== completedAt) setCompletedAt(next as Record<string, string>);
  }, [startDate, statuses, completedAt, today, setCompletedAt]);

  const sum = useMemo(() => summarizePlan(statuses, completedAt, startDate, today), [statuses, completedAt, startDate, today]);
  const currentLevel = sum.next?.part.level ?? 'C2';
  const shownLevel = open ?? currentLevel;
  const study = (s: PartStatus) => router.push(`/vocabulary/topic/${s.part.id}` as never);
  const title = (s: PartStatus) => (en ? s.part.titleEn : s.part.titleVi);

  return (
    <Screen>
      <NightHero
        scene="path"
        title={L('Chỉ tiêu từ vựng mỗi ngày', 'Daily vocabulary goal')}
        sub={L('50 chủ đề IELTS, học theo mức B1 → B2 → C1 → C2. Mỗi ngày xong ít nhất một phần.', '50 IELTS topics, level by level from B1 to C2. Finish at least one part a day.')}
        pills={[
          { icon: 'gem', label: L(`${sum.doneCount}/${sum.total} phần`, `${sum.doneCount}/${sum.total} parts`) },
          { icon: 'rocket', label: L(`Chuỗi ${sum.streak} ngày`, `${sum.streak}-day streak`) },
          { icon: 'book', label: 'B1 → C2' },
        ]}
        primary={startDate ? undefined : { label: L('Bắt đầu từ hôm nay', 'Start today'), onPress: () => start(today) }}
      />

      {/* Hôm nay */}
      <NeonWindow style={{ marginTop: 22 }} title={L('Hôm nay', 'Today')} badge={sum.quotaMet ? L('Đạt chỉ tiêu', 'Goal met') : L('Chưa đạt', 'Not yet')} icon="flame" padded={false}>
        <View style={{ padding: 18, gap: 14 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <Stat label={L('Xong hôm nay', 'Done today')} value={startDate ? `${sum.todayDone}` : '–'} tone={sum.quotaMet ? GOOD : INK} />
            <Stat label={L('Đã xong', 'Completed')} value={`${sum.doneCount}/${sum.total}`} />
            <Stat
              label={L('So với kế hoạch', 'Vs. plan')}
              value={!startDate ? '–' : sum.ahead >= 0 ? L(`Trước ${sum.ahead}`, `+${sum.ahead}`) : L(`Chậm ${-sum.ahead}`, `${sum.ahead}`)}
              tone={!startDate ? INK : sum.ahead >= 0 ? GOOD : '#C0392B'}
            />
            <Stat label={L('Chuỗi ngày', 'Streak')} value={`${sum.streak}`} />
          </View>

          {sum.next ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => study(sum.next!)}
              style={({ hovered }: { hovered?: boolean }) => ({ borderRadius: 18, padding: 16, backgroundColor: '#2A22B5', flexDirection: 'row', alignItems: 'center', gap: 14, opacity: hovered ? 0.92 : 1, ...(Platform.OS === 'web' ? ({ boxShadow: '0 4px 0 #1A1566' } as object) : {}) }) as object}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text className="font-semi" style={{ fontSize: 13, color: '#FFD84A' }}>
                  {sum.quotaMet ? L('Học thêm phần tiếp theo', 'Keep going: next part') : L(`Chỉ tiêu hôm nay · Phần ${sum.next.part.day}/${sum.total}`, `Today's goal · Part ${sum.next.part.day}/${sum.total}`)}
                </Text>
                <Text className="font-strong" numberOfLines={1} style={{ fontSize: 20, color: '#FFFFFF', marginTop: 2 }}>
                  {title(sum.next)} · {sum.next.part.level}
                </Text>
                <Text className="font-sans" style={{ fontSize: 14, color: '#D9D4FF', marginTop: 2 }}>
                  {L(`Đã học ${sum.next.learned}/${sum.next.total} từ`, `${sum.next.learned}/${sum.next.total} words studied`)}
                </Text>
              </View>
              <Icon name="chevron-right" size={22} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          ) : (
            <Text className="font-strong" style={{ fontSize: 17, color: GOOD }}>{L('Bạn đã xong cả 200 phần.', 'You have finished all 200 parts.')}</Text>
          )}
          {!startDate ? (
            <Text className="font-sans" style={{ fontSize: 14, color: MUTED }}>{L('Bấm "Bắt đầu từ hôm nay" để app đếm chỉ tiêu và chuỗi ngày.', 'Tap "Start today" to begin counting goals and streaks.')}</Text>
          ) : null}
        </View>
      </NeonWindow>

      {/* Bốn mức */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 24 }}>
        {PLAN_LEVELS.map((lv) => {
          const list = statuses.filter((s) => s.part.level === lv);
          const done = list.filter((s) => s.done).length;
          const on = shownLevel === lv;
          return (
            <Pressable
              key={lv}
              accessibilityRole="button"
              aria-selected={on}
              onPress={() => setOpen(lv)}
              style={{ flexGrow: 1, flexBasis: 150, borderRadius: 18, padding: 14, borderWidth: 2, borderColor: on ? '#2A22B5' : '#E4DFF6', backgroundColor: on ? '#2A22B5' : '#FFFFFF' }}
            >
              <Text className="font-strong" style={{ fontSize: 18, color: on ? '#FFFFFF' : INK }}>{lv}</Text>
              <Text className="font-sans" style={{ fontSize: 14, color: on ? '#D9D4FF' : MUTED }}>{L(`${done}/${list.length} phần`, `${done}/${list.length} parts`)}</Text>
              <Bar value={done / Math.max(1, list.length)} color={on ? '#FFD84A' : STAGE_TONE[lv].mid} />
            </Pressable>
          );
        })}
      </View>

      <NeonWindow style={{ marginTop: 18 }} title={L(`Mức ${shownLevel}`, `Level ${shownLevel}`)} icon={STAGE_ART[shownLevel].icon} padded={false}>
        <View style={{ padding: 16 }}>
          <Grid columns={3} tabletColumns={2} mobileColumns={1} gap={12}>
            {statuses
              .filter((s) => s.part.level === shownLevel)
              .map((s) => {
                const isNext = sum.next?.part.id === s.part.id;
                const tone = STAGE_TONE[s.part.level];
                return (
                  <Pressable
                    key={s.part.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${title(s)} ${s.part.level}`}
                    onPress={() => study(s)}
                    style={({ hovered }: { hovered?: boolean }) =>
                      ({ borderRadius: 16, padding: 12, backgroundColor: s.done ? '#EAF8F1' : '#FFFFFF', borderWidth: 2, borderColor: isNext ? '#2A22B5' : hovered ? tone.mid : '#E4DFF6', gap: 6, minHeight: 92 }) as object
                    }
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text className="font-semi" style={{ fontSize: 12, color: MUTED }}>{L(`Phần ${s.part.day}`, `Part ${s.part.day}`)}</Text>
                      {isNext ? <Text className="font-semi" style={{ fontSize: 12, color: '#2A22B5' }}>· {L('Tiếp theo', 'Next')}</Text> : null}
                      <View style={{ flex: 1 }} />
                      {s.done ? <Icon name="check" size={18} color={GOOD} strokeWidth={3} /> : null}
                    </View>
                    <Text className="font-strong" numberOfLines={1} style={{ fontSize: 16, color: INK }}>{title(s)}</Text>
                    <Text className="font-sans" style={{ fontSize: 13, color: MUTED }}>
                      {s.done && completedAt[s.part.id]
                        ? L(`Xong ngày ${formatDay(completedAt[s.part.id]!)}`, `Done ${completedAt[s.part.id]}`)
                        : L(`${s.learned}/${s.total} từ · đã nhớ ${s.mastered}`, `${s.learned}/${s.total} words · ${s.mastered} mastered`)}
                    </Text>
                    <Bar value={s.learned / Math.max(1, s.total)} color={s.done ? GOOD : tone.mid} />
                  </Pressable>
                );
              })}
          </Grid>
        </View>
      </NeonWindow>
    </Screen>
  );
}

function formatDay(day: string): string {
  const [y, m, d] = day.split('-');
  return `${d}/${m}/${y}`;
}

function Stat({ label, value, tone = INK }: { label: string; value: string; tone?: string }) {
  return (
    <View style={{ flexGrow: 1, flexBasis: 130, borderRadius: 14, padding: 12, backgroundColor: '#F4F1FF' }}>
      <Text className="font-sans" style={{ fontSize: 13, color: MUTED }}>{label}</Text>
      <Text className="font-strong" style={{ fontSize: 22, color: tone, marginTop: 2 }}>{value}</Text>
    </View>
  );
}

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <View style={{ height: 6, borderRadius: 999, backgroundColor: 'rgba(42,34,181,0.12)', overflow: 'hidden', marginTop: 4 }}>
      <View style={{ width: `${Math.round(Math.min(1, value) * 100)}%`, height: '100%', backgroundColor: color }} />
    </View>
  );
}
