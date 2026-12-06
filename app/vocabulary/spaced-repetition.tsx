import React, { useMemo, useState, useEffect } from 'react';
import { Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';

import { Screen } from '@/components/layout/Screen';
import { NeonPageHero } from '@/components/neon/NeonPageHero';
import { NEON_COLORS, NeonWindow, PixelText } from '@/components/neon/Neon';
import { useNow } from '@/lib/clock';
import { Icon } from '@/components/ui/Icon';
import { pronounce } from '@/services/audio/pronounce';
import { WordExtras } from '@/components/vocab/WordExtras';
import { useVocabStore, type VocabEntry } from '@/store/useVocabStore';
import { useTopicStudyStore } from '@/store/useTopicStudyStore';
import { useStudyStore } from '@/store/useStudyStore';
import {
  calculateMemoryLevels,
  importLearnedTopicWords,
  WEEKDAY_LABELS,
} from '@/services/vocab/spaced-repetition';
import { CARD_KINDS, isDue } from '@/services/vocab/schedule';
import { postponeAllDue } from '@/services/vocab/fsrs-due';
import { addDays, dueDayByWord, unifiedLoad } from '@/services/vocab/review-schedule';
import { todayKey } from '@/store/persist';

import { Sticker } from '@/components/illust/Sticker';
import { CuteBook } from '@/components/illust/Cute';
import { Motion } from '@/components/illust/CuteMore';
import { pick, useL } from '@/i18n/useL';
import type { Locale } from '@/i18n/keys';

/** Nhãn thứ bằng tiếng Anh, cùng thứ tự với `WEEKDAY_LABELS` (CN → Th7). */
const WEEKDAY_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MUTED = '#6B6890';

export default function SpacedRepetitionScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 768;
  const { L, en, locale } = useL();

  const entries = useVocabStore((s) => s.entries);
  const cards = useVocabStore((s) => s.cards);
  const gradeCard = useVocabStore((s) => s.gradeCard);
  const stages = useTopicStudyStore((s) => s.stages);
  const lapses = useTopicStudyStore((s) => s.lapses);
  const reviews = useTopicStudyStore((s) => s.reviews);
  const logWordsReviewed = useStudyStore((s) => s.logWordsReviewed);
  const logStudyTime = useStudyStore((s) => s.logStudyTime);

  // Nút "Đặt lại về 0": bấm lần một để hỏi lại, lần hai mới làm (Alert không chạy trên web).
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState<number | null>(null);
  useEffect(() => {
    if (!confirmReset) return;
    const t = setTimeout(() => setConfirmReset(false), 6000);
    return () => clearTimeout(t);
  }, [confirmReset]);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'due' | 'forgetful' | 'mastered'>('all');
  // Số thẻ đang hiện: mỗi thẻ có đủ ví dụ + đồng/trái nghĩa nên hiện từng đợt 30.
  const [shown, setShown] = useState(30);
  useEffect(() => setShown(30), [search, filterMode]);

  // Tự động đồng bộ các từ học ở bộ chủ đề vào sổ từ FSRS nếu chưa có
  useEffect(() => {
    const hasLearnedWords =
      Object.values(stages).some((topic) => Object.values(topic).some((st) => st >= 1)) ||
      Object.values(reviews ?? {}).some((w) => Object.keys(w ?? {}).length > 0);
    if (!hasLearnedWords) return;

    // Từ đã có lịch Leitner (kể cả mới trả lời một lần, chưa lên chặng 1) cũng vào sổ, đúng ngày đã xếp.
    const merged: Record<string, Record<string, number>> = { ...stages };
    for (const [slug, words] of Object.entries(reviews ?? {}))
      for (const w of Object.keys(words ?? {})) merged[slug] = { ...(merged[slug] ?? {}), [w]: Math.max(1, merged[slug]?.[w] ?? 0) };
    const outcome = importLearnedTopicWords(merged, entries, cards, new Date(), (slug, w) => reviews?.[slug]?.[w]?.due);
    if (outcome.addedCount > 0) {
      useVocabStore.setState({
        entries: outcome.entries,
        cards: outcome.cards,
      });
    }
  }, [stages, reviews, entries, cards]);

  const nowMs = useNow();
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const today = todayKey(now);

  // LỊCH ÔN THẬT: lịch Leitner của bộ từ (cập nhật ở MỌI câu trả lời, lưu ngay) + thẻ FSRS của
  // những từ không nằm trong lịch Leitner. Từ nào có ngày ôn thì hiện nhãn "Đã lên lịch".
  // Lịch Leitner cũ đã chuyển sang thẻ FSRS: màn này chỉ còn lịch chung.
  const leitnerDue = useMemo(() => new Map<string, string>(), []);
  const fsrsDueDay = useMemo(() => {
    const out = new Map<string, string>();
    for (const e of Object.values(entries)) {
      let best: number | null = null;
      for (const kind of CARD_KINDS) {
        const c = cards[`${e.id}:${kind}`];
        if (c) best = best === null ? new Date(c.due).getTime() : Math.min(best, new Date(c.due).getTime());
      }
      if (best !== null) out.set(e.id, todayKey(new Date(best)));
    }
    return out;
  }, [entries, cards]);
  const extraDue = useMemo(
    () => Object.values(entries).filter((e) => !leitnerDue.has(e.lemma.trim().toLowerCase())).map((e) => fsrsDueDay.get(e.id)).filter((d): d is string => !!d),
    [entries, leitnerDue, fsrsDueDay],
  );
  const plan = useMemo(() => unifiedLoad({}, extraDue, today, 7), [extraDue, today]);
  // Tóm tắt lấy từ CHÍNH lịch đang vẽ (thẻ FSRS). Bản cũ gọi `scheduleSummary({})` với lịch Leitner rỗng
  // nên luôn báo "Học một vòng để xếp lịch" dù đã có hàng trăm từ được xếp lịch.
  const summary = useMemo(
    () => ({
      scheduled: extraDue.length,
      dueToday: plan[0]?.count ?? 0,
      tomorrow: plan[1]?.count ?? 0,
      week: plan.reduce((n, d) => n + d.count, 0),
    }),
    [extraDue, plan],
  );
  const forecast = useMemo(
    () => plan.map((d, i) => ({ dateKey: d.day, count: d.count, isToday: i === 0, dayLabel: WEEKDAY_LABELS[new Date(`${d.day}T12:00:00Z`).getUTCDay()]! })),
    [plan],
  );
  const dueLabel = (e: VocabEntry): { text: string; hot: boolean } | null => {
    const d = leitnerDue.get(e.lemma.trim().toLowerCase()) ?? fsrsDueDay.get(e.id);
    if (!d) return null;
    if (d <= today) return { text: L('Ôn hôm nay', 'Due today'), hot: true };
    if (d === addDays(today, 1)) return { text: L('Ôn mai', 'Due tomorrow'), hot: false };
    const wd = new Date(`${d}T12:00:00Z`).getUTCDay();
    return { text: L(`Ôn ${WEEKDAY_LABELS[wd]} ${d.slice(8)}/${d.slice(5, 7)}`, `Due ${WEEKDAY_EN[wd]} ${d.slice(5, 7)}/${d.slice(8)}`), hot: false };
  };
  const levels = useMemo(
    () => calculateMemoryLevels(entries, cards, lapses, now),
    [entries, cards, lapses, now],
  );

  // Danh sách từ đến hạn ôn
  const dueEntries = useMemo(() => {
    // Đến hạn trong ngày: tới hết hôm nay, không chỉ tới đúng giờ hiện tại.
    const endOfDay = new Date(nowMs);
    endOfDay.setHours(23, 59, 59, 999);
    return Object.values(entries).filter((entry) => {
      return CARD_KINDS.some((kind) => {
        const c = cards[`${entry.id}:${kind}`];
        return c && new Date(c.due).getTime() <= endOfDay.getTime();
      });
    });
  }, [entries, cards, nowMs]);

  // Danh sách từ hiển thị theo bộ lọc và tìm kiếm
  const wordList = useMemo(() => {
    let list = Object.values(entries);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.definitionVi?.toLowerCase().includes(q) ||
          w.exampleSentence?.toLowerCase().includes(q),
      );
    }

    if (filterMode === 'due') {
      const dueIds = new Set(dueEntries.map((e) => e.id));
      list = list.filter((w) => dueIds.has(w.id));
    } else if (filterMode === 'forgetful') {
      list = list.filter((w) => {
        let maxLapse = 0;
        for (const topicMap of Object.values(lapses)) {
          if (topicMap[w.lemma]) maxLapse = Math.max(maxLapse, topicMap[w.lemma] ?? 0);
        }
        return maxLapse >= 2;
      });
    } else if (filterMode === 'mastered') {
      list = list.filter((w) => {
        const own = CARD_KINDS.map((k) => cards[`${w.id}:${k}`]).filter(Boolean);
        return own.some((c) => c && c.stability >= 21);
      });
    }

    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [entries, cards, lapses, dueEntries, search, filterMode]);

  const maxLevel = Math.max(
    1,
    levels.unmemorized,
    levels.needLearning,
    levels.forgetful,
    levels.temporary,
    levels.mastered,
  );
  const maxForecast = Math.max(1, ...forecast.map((f) => f.count));

  const SOFT_SHADOW = { boxShadow: '0 4px 0 rgba(42,34,181,0.34)' } as object;
  const dueNow = dueEntries.length;
  const total = Object.keys(entries).length;
  const filters: { key: typeof filterMode; label: string; count: number; on: string; onText: string }[] = [
    { key: 'all', label: L('Tất cả', 'All'), count: total, on: NEON_COLORS.indigo, onText: '#FFFFFF' },
    { key: 'due', label: L('Đến hạn', 'Due'), count: dueNow, on: '#FFD84A', onText: '#2B1D00' },
    { key: 'forgetful', label: L('Hay quên', 'Often forgot'), count: levels.forgetful, on: NEON_COLORS.pink, onText: '#FFFFFF' },
    { key: 'mastered', label: L('Nhớ sâu', 'Long-term'), count: levels.mastered, on: NEON_COLORS.cyan, onText: '#06332F' },
  ];
  const shownWords = wordList.slice(0, visible);

  return (
    <Screen>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={L('Quay lại', 'Back')}
        onPress={() => router.back()}
        style={({ pressed }: { pressed: boolean }) => ({ marginBottom: 12, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, paddingHorizontal: 14, borderRadius: 999, borderWidth: 2, borderColor: NEON_COLORS.indigo, backgroundColor: '#FFFFFF', opacity: pressed ? 0.9 : 1, ...SOFT_SHADOW } as object)}
      >
        <Icon name="chevron-left" size={16} color={NEON_COLORS.indigo} />
        <Text className="font-nun-heavy" style={{ fontSize: 14, color: NEON_COLORS.indigo }}>{L('Quay lại', 'Back')}</Text>
      </Pressable>

      {/* Đầu trang cùng khung neon với trang "Hôm nay". */}
      <View style={{ marginBottom: 16 }}>
      <NeonPageHero
        scene="today"
        title={L('Ôn lặp ngắt quãng', 'Spaced review')}
        subtitle={L('Toàn bộ từ đã học, ôn đúng lúc sắp quên', 'Every word you learned, reviewed right before you forget')}
        titleScale={0.8}
        chips={[
          { label: L(`${Object.keys(entries).length} từ`, `${Object.keys(entries).length} words`), icon: 'book' },
          { label: L(`${dueEntries.length} từ đến hạn`, `${dueEntries.length} due`), icon: 'star5' },
        ]}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={L('Ôn ngay với bộ thẻ', 'Review now with flashcards')}
          onPress={() =>
            router.push((dueEntries.length > 0 ? { pathname: '/vocabulary/topic/so-tu', params: { due: '1' } } : '/vocabulary/topic/so-tu') as never)
          }
          style={({ pressed }: { pressed: boolean }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            height: 46,
            paddingHorizontal: 22,
            borderRadius: 999,
            backgroundColor: '#FFD84A',
            opacity: pressed ? 0.92 : 1,
          })}
        >
          <Icon name="book" size={16} color="#2B1D00" />
          <Text className="font-strong" style={{ fontSize: 15, color: '#2B1D00' }}>
            {dueEntries.length > 0 ? L(`Ôn ngay (${dueEntries.length})`, `Review now (${dueEntries.length})`) : L('Ôn tất cả', 'Review all')}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={L("Ôn với thứ tự ngẫu nhiên", "Review in random order")}
          onPress={() => router.push({ pathname: "/vocabulary/topic/so-tu", params: { shuffle: "1" } } as never)}
          style={{ height: 46, justifyContent: "center", paddingHorizontal: 20, borderRadius: 999, borderWidth: 2, borderColor: "rgba(255,255,255,0.6)", backgroundColor: "rgba(255,255,255,0.12)" }}
        >
          <Text className="font-strong" style={{ fontSize: 15, color: "#FFFFFF" }}>{L("Trộn thẻ để ôn", "Shuffle cards to review")}</Text>
        </Pressable>
        </View>
      </NeonPageHero>
      </View>

      {/* Lịch ôn 7 ngày: cùng khung cửa sổ neon với trang "Hôm nay". */}
      <NeonWindow
        style={{ marginBottom: 16 }}
        title={L('Lịch ôn của bạn', 'Your review plan')}
        badge={summary.scheduled === 0 ? undefined : L(`7 ngày: ${summary.week}`, `7 days: ${summary.week}`)}
        icon="clock"
      >
        <Text className="font-nun-strong" style={{ fontSize: 14, color: '#6B6890' }}>
          {summary.scheduled === 0
            ? L('Học một vòng để xếp lịch', 'Study a round to build the plan')
            : L(`Đã lên lịch ${summary.scheduled} từ · hôm nay ${summary.dueToday} · mai ${summary.tomorrow}`, `${summary.scheduled} scheduled · today ${summary.dueToday} · tomorrow ${summary.tomorrow}`)}
        </Text>
        <View style={{ marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {plan.map((d, i) => {
            const wd = new Date(`${d.day}T12:00:00Z`).getUTCDay();
            const label = i === 0 ? L('Hôm nay', 'Today') : i === 1 ? L('Mai', 'Tmrw') : en ? WEEKDAY_EN[wd]! : WEEKDAY_LABELS[wd]!;
            const hot = i === 0;
            return (
              <View
                key={d.day}
                style={{ flexGrow: 1, flexBasis: 74, alignItems: 'center', borderRadius: 14, paddingVertical: 8, backgroundColor: hot ? NEON_COLORS.gold : NEON_COLORS.soft, borderWidth: 2, borderColor: hot ? '#E0B100' : 'rgba(42,34,181,0.18)' }}
              >
                <Text className="font-nun-strong" style={{ fontSize: 13, color: hot ? '#2B1D00' : '#6B6890' }}>{label}</Text>
                <PixelText size={28} color={hot ? '#2B1D00' : NEON_COLORS.indigo}>{d.count}</PixelText>
              </View>
              <Text className="font-nun-heavy" style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>
                {summary.scheduled === 0
                  ? L('Học một vòng để xếp lịch', 'Study a round to build the plan')
                  : L(`Đã lên lịch ${summary.scheduled} từ · mai ${summary.tomorrow} · 7 ngày ${summary.week}`, `${summary.scheduled} scheduled · tomorrow ${summary.tomorrow} · 7 days ${summary.week}`)}
              </Text>
            </View>
            <Text className="font-nun-heavy" style={{ fontSize: wide ? 26 : 21, lineHeight: wide ? 32 : 27, color: '#FFFFFF' }}>
              {dueNow > 0 ? L(`${dueNow} từ đến hạn ôn`, `${dueNow} words due`) : L('Hôm nay chưa có từ đến hạn', 'Nothing due today')}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 4 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={L('Ôn ngay với bộ thẻ', 'Review now with flashcards')}
                onPress={() => router.push('/vocabulary/topic/so-tu' as never)}
                style={({ hovered, pressed }: { hovered?: boolean; pressed?: boolean }) => ({ flexGrow: 1, flexBasis: 200, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, minHeight: 56, paddingLeft: 22, paddingRight: 8, borderRadius: 28, backgroundColor: hovered ? '#FFE680' : '#FFD84A', borderWidth: 2, borderColor: '#FFF1A8', ...({ boxShadow: pressed ? '0 1px 0 #B88A00' : '0 5px 0 #B88A00' } as object), transform: [{ translateY: pressed ? 4 : 0 }] })}
              >
                <Text className="font-nun-heavy" style={{ fontSize: 18, color: '#2B1D00' }}>
                  {dueNow > 0 ? L(`Ôn ngay (${dueNow})`, `Review now (${dueNow})`) : L('Ôn tất cả', 'Review all')}
                </Text>
                <NeonIcon name="next" height={40} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={L('Ôn với thứ tự ngẫu nhiên', 'Review in random order')}
                onPress={() => router.push({ pathname: '/vocabulary/topic/so-tu', params: { shuffle: '1' } } as never)}
                style={({ hovered }: { hovered?: boolean }) => ({ minHeight: 56, paddingHorizontal: 20, borderRadius: 28, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.45)', backgroundColor: hovered ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.08)' })}
              >
                <Text className="font-nun-heavy" style={{ fontSize: 15, color: '#FFFFFF' }}>{L('Trộn thẻ để ôn', 'Shuffle cards')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
        {dueEntries.length > 0 || resetDone !== null ? (
          <View style={{ marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            {resetDone !== null && dueEntries.length === 0 ? (
              <Text className="font-nun-strong" style={{ fontSize: 14, color: '#6B6890' }}>
                {L(`Đã dời ${resetDone} từ sang các ngày sau. Hôm nay còn 0 từ.`, `Moved ${resetDone} words to later days. 0 due today.`)}
              </Text>
            ) : (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={L('Đặt lại số từ cần ôn về 0', 'Reset due words to 0')}
                  onPress={() => {
                    if (!confirmReset) {
                      setConfirmReset(true);
                      return;
                    }
                    const v = useVocabStore.getState();
                    const n = dueEntries.length;
                    const next = postponeAllDue({ entries: v.entries, cards: v.cards }, new Date());
                    if (next.cards !== v.cards) useVocabStore.setState({ cards: next.cards });
                    setConfirmReset(false);
                    setResetDone(n);
                  }}
                  style={{ height: 40, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 999, borderWidth: 2, borderColor: confirmReset ? '#D6336C' : 'rgba(42,34,181,0.35)', backgroundColor: confirmReset ? '#FFE3EC' : 'transparent' }}
                >
                  <Text className="font-nun-strong" style={{ fontSize: 14, color: confirmReset ? '#B0204F' : '#4B4775' }}>
                    {confirmReset
                      ? L(`Bấm lần nữa để dời ${dueEntries.length} từ sang ngày sau`, `Tap again to move ${dueEntries.length} words to later days`)
                      : L('Đặt lại về 0', 'Reset to 0')}
                  </Text>
                </Pressable>
                <Text className="font-nun-strong" style={{ flexShrink: 1, fontSize: 13, color: '#6B6890' }}>
                  {L('Không xoá tiến độ: các từ chỉ được dời sang ngày sau, mỗi ngày tối đa 60 từ.', 'Progress is kept: words are only moved to later days, up to 60 a day.')}
                </Text>
              </>
            )}
          </View>
        ) : null}
      </NeonWindow>

      {/* Hai khối: Mức độ nhớ & Dự báo ôn tập 7 ngày tới, cùng khung neon */}
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, marginBottom: 20 }}>
        <NeonWindow
          style={{ flex: 1 }}
          title={L('Mức độ nhớ', 'Memory levels')}
          badge={L(`${levels.dueCount} đến hạn`, `${levels.dueCount} due`)}
          icon="gem"
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 128, marginTop: 4 }}>
            {[
              { key: 'unmemorized', label: L('Chưa nhớ', 'Not yet'), count: levels.unmemorized, color: '#C9C4E8' },
              { key: 'needLearning', label: L('Cần học', 'To learn'), count: levels.needLearning, color: NEON_COLORS.violet },
              { key: 'forgetful', label: L('Hay quên', 'Often forgot'), count: levels.forgetful, color: NEON_COLORS.pink },
              { key: 'temporary', label: L('Nhớ tạm', 'Short-term'), count: levels.temporary, color: NEON_COLORS.gold },
              { key: 'mastered', label: L('Nhớ sâu', 'Long-term'), count: levels.mastered, color: NEON_COLORS.cyan },
            ].map((col) => {
              const h = col.count > 0 ? Math.max(14, (col.count / maxLevel) * 72) : 6;
              return (
                <View key={col.key} style={{ alignItems: 'center', flex: 1, marginHorizontal: 2 }}>
                  <PixelText size={24} color={NEON_COLORS.indigo}>{col.count}</PixelText>
                  <View style={{ width: '100%', maxWidth: 34, height: h, marginTop: 4, borderRadius: 6, backgroundColor: col.color, borderWidth: 2, borderColor: 'rgba(42,34,181,0.35)' }} />
                  <Text className="font-nun-strong" style={{ fontSize: 13, color: '#4B4775', marginTop: 6, textAlign: 'center' }}>{col.label}</Text>
                </View>
              );
            })}
          </View>
        </NeonWindow>

        <NeonWindow
          style={{ flex: 1 }}
          title={L('Dự báo 7 ngày tới', 'Next 7 days')}
          badge={dueEntries.length > 0 ? L('Ôn hôm nay', 'Review today') : undefined}
          icon="rocket"
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 128, marginTop: 4 }}>
            {forecast.map((item) => {
              const h = item.count > 0 ? Math.max(14, (item.count / maxForecast) * 72) : 6;
              const isToday = item.isToday;
              return (
                <View key={item.dateKey} style={{ alignItems: 'center', flex: 1, marginHorizontal: 2 }}>
                  <PixelText size={24} color={isToday ? '#B07A00' : NEON_COLORS.indigo}>{item.count}</PixelText>
                  <View style={{ width: '100%', maxWidth: 30, height: h, marginTop: 4, borderRadius: 6, backgroundColor: isToday ? NEON_COLORS.gold : NEON_COLORS.violet, opacity: isToday ? 1 : 0.75, borderWidth: 2, borderColor: 'rgba(42,34,181,0.35)' }} />
                  <Text className="font-nun-strong" style={{ fontSize: 13, color: isToday ? '#2B1D00' : '#4B4775', marginTop: 6 }}>
                    {en ? (WEEKDAY_EN[WEEKDAY_LABELS.indexOf(item.dayLabel)] ?? item.dayLabel) : item.dayLabel}
                  </Text>
                </View>
              );
            })}
          </View>
        </NeonWindow>
      </View>

      {/* Danh sách từ: tìm kiếm, lọc, rồi từng thẻ */}
      <View style={{ gap: 14 }}>
        <NeonHeading title={L('Từ đã học', 'Learned words')} icon="book" subtitle={L(`${wordList.length} / ${total} từ`, `${wordList.length} / ${total} words`)} />

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <View style={{ flexGrow: 1, flexBasis: 220, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46, paddingHorizontal: 16, borderRadius: 999, borderWidth: 2, borderColor: NEON_COLORS.indigo, backgroundColor: '#FFFFFF', ...SOFT_SHADOW }}>
            <Icon name="search" size={16} color={NEON_COLORS.indigo} />
            <TextInput
              placeholder={L('Tìm theo từ, nghĩa hoặc ví dụ...', 'Search by word, meaning or example...')}
              value={search}
              onChangeText={changeSearch}
              placeholderTextColor="#8D88B8"
              accessibilityLabel={L('Tìm từ', 'Search words')}
              style={{ flex: 1, minWidth: 0, fontSize: 14, color: NEON_COLORS.ink, outlineStyle: 'none' as never }}
            />
            {search ? (
              <Pressable accessibilityRole="button" accessibilityLabel={L('Xoá tìm kiếm', 'Clear search')} onPress={() => changeSearch('')} hitSlop={10}>
                <Text style={{ fontSize: 14, color: NEON_COLORS.indigo }}>✕</Text>
              </Pressable>
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {filters.map((f) => {
              const on = filterMode === f.key;
              return (
                <Pressable
                  key={f.key}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => changeFilter(f.key)}
                  style={({ pressed }: { pressed: boolean }) => ({ minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 999, borderWidth: 2, borderColor: NEON_COLORS.indigo, backgroundColor: on ? f.on : '#FFFFFF', opacity: pressed ? 0.9 : 1, ...SOFT_SHADOW } as object)}
                >
                  <Text className="font-nun-heavy" style={{ fontSize: 14, color: on ? f.onText : NEON_COLORS.indigo }}>{f.label} ({f.count})</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: 12 }}>
          {shownWords.map((entry) => {
            const b = dueLabel(entry);
            return (
              <View
                key={entry.id}
                style={{ borderRadius: 20, borderWidth: 2, borderColor: NEON_COLORS.indigo, backgroundColor: '#FFFFFF', paddingHorizontal: 18, paddingVertical: 14, flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'flex-start', justifyContent: 'space-between', gap: 12, ...SOFT_SHADOW }}
              >
                <View style={{ flex: wide ? 1.2 : undefined, minWidth: 0 }}>
                  <Text className="font-nun-heavy" style={{ fontSize: 19, color: NEON_COLORS.ink }}>{entry.word}</Text>
                  <Text className="font-nun-strong" style={{ fontSize: 13, color: MUTED, marginTop: 2 }}>
                    {entry.partOfSpeech ?? 'word'}
                    {entry.phonetic ? ` · ${entry.phonetic}` : ''}
                  </Text>
                  <RelatedWords word={entry.lemma || entry.word} synonyms={entry.synonyms} antonyms={entry.antonyms} />
                </View>

                <View style={{ flex: wide ? 1.8 : undefined, minWidth: 0 }}>
                  <Text className="font-nun-heavy" style={{ fontSize: 15, color: NEON_COLORS.ink }}>{entry.definitionVi ?? entry.definitionGeneral ?? '—'}</Text>
                  {entry.exampleSentence ? (
                    <View style={{ marginTop: 3 }}>
                      <ExampleSentence example={entry.exampleSentence} word={entry.word} className="font-sans text-label text-muted" />
                    </View>
                  ) : null}
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: wide ? 'center' : 'flex-end' }}>
                  {b ? (
                    <View style={{ borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: b.hot ? '#FFD84A' : '#F3F0FF' }}>
                      <Text className="font-nun-heavy" style={{ fontSize: 12, color: b.hot ? '#2B1D00' : NEON_COLORS.indigo }}>{b.text}</Text>
                    </View>
                  ) : null}
                  <Text className="font-nun-strong" style={{ fontSize: 12, color: MUTED }}>{formatRelativeTime(entry.createdAt, locale)}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={L(`Phát âm ${entry.word}`, `Pronounce ${entry.word}`)}
                    onPress={() => void pronounce(entry.word)}
                    style={({ pressed }: { pressed: boolean }) => ({ width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: NEON_COLORS.indigo, opacity: pressed ? 0.85 : 1 })}
                  >
                    <NeonIcon name="speaker" height={24} />
                  </Pressable>
                </View>
              </View>
            );
          })}

          {wordList.length > visible ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setVisible((v) => v + 60)}
              style={({ pressed }: { pressed: boolean }) => ({ alignSelf: 'center', minHeight: 48, paddingHorizontal: 24, justifyContent: 'center', borderRadius: 999, borderWidth: 2, borderColor: NEON_COLORS.indigo, backgroundColor: '#FFFFFF', opacity: pressed ? 0.9 : 1, ...SOFT_SHADOW } as object)}
            >
              <Text className="font-nun-heavy" style={{ fontSize: 15, color: NEON_COLORS.indigo }}>{L(`Xem thêm (${wordList.length - visible})`, `Show more (${wordList.length - visible})`)}</Text>
            </Pressable>
          ) : null}

        <View className="flex-row gap-1.5">
          <Pressable
            onPress={() => setFilterMode('all')}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: filterMode === 'all' ? '#6A4BD9' : '#F3F0FB',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: filterMode === 'all' ? '#FFFFFF' : '#64748B' }}>
              {L('Tất cả', 'All')} ({Object.keys(entries).length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilterMode('due')}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: filterMode === 'due' ? '#6A4BD9' : '#F3F0FB',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: filterMode === 'due' ? '#FFFFFF' : '#64748B' }}>
              {L('Đến hạn', 'Due')} ({dueEntries.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilterMode('forgetful')}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: filterMode === 'forgetful' ? '#EF4444' : '#F3F0FB',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: filterMode === 'forgetful' ? '#FFFFFF' : '#64748B' }}>
              {L('Hay quên', 'Often forgot')} ({levels.forgetful})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilterMode('mastered')}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: filterMode === 'mastered' ? '#10B981' : '#F3F0FB',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: filterMode === 'mastered' ? '#FFFFFF' : '#64748B' }}>
              {L('Nhớ sâu', 'Long-term')} ({levels.mastered})
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Danh sách từ */}
      <View style={{ gap: 10 }}>
        {wordList.slice(0, shown).map((entry) => {
          return (
            <View
              key={entry.id}
              style={{
                borderRadius: 16,
                backgroundColor: '#FFFFFF',
                borderWidth: 1,
                borderColor: '#F3F0FB',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                paddingHorizontal: 18,
                paddingVertical: 14,
                flexDirection: wide ? 'row' : 'column',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
              } as never}
            >
              {/* Dòng đầu: từ, phiên âm, từ loại, nghĩa */}
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 10, rowGap: 2 }}>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A' }}>{entry.word}</Text>
                  <Text style={{ fontSize: 13, color: '#64748B' }}>
                    {entry.partOfSpeech ?? 'word'}
                    {entry.phonetic ? ` · ${entry.phonetic}` : ''}
                  </Text>
                </View>
                <Text style={{ marginTop: 4, fontSize: 15, fontWeight: '700', color: '#1E293B' }}>
                  {entry.definitionVi ?? entry.definitionGeneral ?? '—'}
                </Text>
                <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#EEF0F6' }}>
                  <WordExtras word={entry.word} example={entry.exampleSentence} synonyms={entry.synonyms} antonyms={entry.antonyms} labelWidth={wide ? 96 : 80} />
                </View>
              </View>

              {/* Cột phải: Thời gian + nút phát âm */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: wide ? 'flex-start' : 'flex-end' }}>
                {(() => {
                  const b = dueLabel(entry);
                  return b ? (
                    <View style={{ borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3, backgroundColor: b.hot ? '#F3F0FB' : '#F3F0FB' }}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: b.hot ? '#6A4BD9' : '#5A3EBA' }}>{b.text}</Text>
                    </View>
                  ) : null;
                })()}
                <Text style={{ fontSize: 12, color: '#94A3B8' }}>
                  {formatRelativeTime(entry.createdAt, locale)}
                </Text>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={L(`Phát âm ${entry.word}`, `Pronounce ${entry.word}`)}
                  onPress={() => void pronounce(entry.word)}
                  style={{
                    padding: 8,
                    borderRadius: 999,
                    backgroundColor: '#F3F0FB',
                  }}
                >
                  <Icon name="volume" size={15} color="#6A4BD9" />
                </Pressable>
              </View>
            </View>
          );
        })}

        {wordList.length > shown ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setShown((n) => n + 30)}
            style={{ alignSelf: 'center', marginTop: 4, minHeight: 44, paddingHorizontal: 22, justifyContent: 'center', borderRadius: 999, borderWidth: 2, borderColor: '#2A22B5', backgroundColor: '#FFFFFF' }}
          >
            <Text style={{ fontSize: 14, fontWeight: '800', color: '#2A22B5' }}>
              {L(`Hiện thêm (${wordList.length - shown} từ)`, `Show more (${wordList.length - shown} words)`)}
            </Text>
          </Pressable>
        ) : null}

        {wordList.length === 0 ? (
          <View className="items-center rounded-2xl bg-surfaceAlt px-4 py-12">
            <View aria-hidden>
              <Motion kind="float">
                <Sticker tilt={-6}>
                  <CuteBook size={68} />
                </Sticker>
              </Motion>
            </View>
            <Text className="mt-3 font-strong text-cardTitle text-ink">
              {L('Chưa có từ nào trong danh sách này', 'No words in this list yet')}
            </Text>
            <Text className="mt-1 max-w-sm text-center font-sans text-label text-muted">
              {L(
                'Học các từ trong thư viện bộ từ hoặc lưu từ lúc đọc báo để FSRS tự động xếp lịch lặp lại ngắt quãng.',
                'Learn words from the word-set library or save words while reading, and FSRS will schedule spaced reviews for you.',
              )}
            </Text>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

function formatRelativeTime(isoDate: string, lc: Locale): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return pick(lc, 'vừa xong', 'just now');
  if (minutes < 60) return pick(lc, `${minutes} phút trước`, `${minutes} min ago`);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return pick(lc, `${hours} giờ trước`, `${hours} h ago`);
  const days = Math.floor(hours / 24);
  if (days === 1) return pick(lc, 'hôm qua', 'yesterday');
  return pick(lc, `${days} ngày trước`, `${days} days ago`);
}
