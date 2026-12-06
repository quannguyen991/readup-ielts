import React, { useMemo, useState, useEffect } from 'react';
import { Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';

import { Screen } from '@/components/layout/Screen';
import { NEON_COLORS, NeonBackdrop, NeonHeading, NeonIcon, NeonPill, NeonWindow, PixelText } from '@/components/neon/Neon';
import { useNow } from '@/lib/clock';
import { Icon } from '@/components/ui/Icon';
import { pronounce } from '@/services/audio/pronounce';
import { ExampleSentence } from '@/components/vocab/ExampleSentence';
import { RelatedWords } from '@/components/lookup/TapChip';
import { useVocabStore, type VocabEntry } from '@/store/useVocabStore';
import { useTopicStudyStore } from '@/store/useTopicStudyStore';
import { useStudyStore } from '@/store/useStudyStore';
import {
  calculateMemoryLevels,
  importLearnedTopicWords,
  WEEKDAY_LABELS,
} from '@/services/vocab/spaced-repetition';
import { CARD_KINDS, isDue } from '@/services/vocab/schedule';
import { addDays, dueDayByWord, scheduleSummary, unifiedLoad } from '@/services/vocab/review-schedule';
import { todayKey } from '@/store/persist';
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

  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'due' | 'forgetful' | 'mastered'>('all');
  // Chỉ dựng một phần danh sách mỗi lần: hàng trăm thẻ cùng lúc làm trang giật.
  const [visible, setVisible] = useState(60);
  const changeSearch = (t: string) => { setSearch(t); setVisible(60); };
  const changeFilter = (m: typeof filterMode) => { setFilterMode(m); setVisible(60); };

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
  const summary = useMemo(() => scheduleSummary({}, today), [today]);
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

      {/* Đầu trang: cùng khung neon với Hôm nay và Lộ trình — chữ pixel, số liệu ngắn, một nút vàng để bắt đầu. */}
      <View
        accessibilityLabel={L(`Ôn lặp ngắt quãng. ${dueNow} từ đến hạn.`, `Spaced review. ${dueNow} words due.`)}
        style={{ borderRadius: 28, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(160,150,255,0.35)', marginBottom: 20 }}
      >
        <NeonBackdrop scene="vocab" />
        <View style={{ padding: wide ? 28 : 16, paddingLeft: wide ? 120 : 16, gap: wide ? 20 : 16 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: wide ? 'flex-start' : 'center' }}>
            <NeonPill icon="book" label={L(`${total} từ`, `${total} words`)} />
            <NeonPill icon="clock" label={L(`${dueNow} đến hạn`, `${dueNow} due`)} />
          </View>

          <View style={{ alignItems: wide ? 'flex-start' : 'center', gap: 4 }}>
            <PixelText size={wide ? 58 : 38} glow="rgba(140,200,255,0.9)">{L('Ôn lặp ngắt quãng', 'Spaced review')}</PixelText>
            <Text className="font-nun-strong" style={{ fontSize: 15, color: 'rgba(255,255,255,0.85)' }}>{L('Toàn bộ từ đã học', 'All learned words')}</Text>
          </View>

          <View style={{ alignSelf: wide ? 'flex-start' : 'stretch', width: '100%', maxWidth: 640, backgroundColor: 'rgba(10,8,70,0.58)', borderRadius: 22, borderWidth: 2, borderColor: 'rgba(255,255,255,0.22)', padding: wide ? 20 : 14, gap: 10, ...({ boxShadow: '0 6px 0 rgba(8,6,50,0.55)' } as object) }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <View style={{ backgroundColor: '#FFD84A', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 }}>
                <Text className="font-nun-heavy" style={{ fontSize: 12, color: '#2B1D00' }}>{L('Hôm nay', 'Today')}</Text>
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
      </View>

      {/* Lịch ôn 7 ngày: số từ đến hạn mỗi ngày, cộng dồn khi học thêm */}
      <NeonWindow title={L('Lịch ôn của bạn', 'Your plan')} icon="clock" badge={L('7 ngày', '7 days')} style={{ marginBottom: 20 }}>
        <View accessibilityLabel={L('Lịch ôn 7 ngày tới', 'Review plan, next 7 days')} style={{ gap: 12 }}>
          <Text className="font-nun-strong" style={{ fontSize: 13, color: MUTED }}>
            {summary.scheduled === 0
              ? L('Học một vòng để xếp lịch.', 'Study a round to build the plan.')
              : L(`Đã lên lịch ${summary.scheduled} từ · hôm nay ${summary.dueToday} · mai ${summary.tomorrow} · 7 ngày ${summary.week}`, `${summary.scheduled} scheduled · today ${summary.dueToday} · tomorrow ${summary.tomorrow} · 7 days ${summary.week}`)}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {plan.map((d, i) => {
              const wd = new Date(`${d.day}T12:00:00Z`).getUTCDay();
              const label = i === 0 ? L('Hôm nay', 'Today') : i === 1 ? L('Mai', 'Tmrw') : en ? WEEKDAY_EN[wd]! : WEEKDAY_LABELS[wd]!;
              const first = i === 0;
              return (
                <View
                  key={d.day}
                  style={{ flexGrow: 1, flexBasis: 74, alignItems: 'center', borderRadius: 14, paddingVertical: 9, backgroundColor: first ? '#FFD84A' : '#F5F2FF', borderWidth: 2, borderColor: first ? '#E0B400' : '#E4DDFB' }}
                >
                  <Text className="font-nun-strong" style={{ fontSize: 12, color: first ? '#2B1D00' : MUTED }}>{label}</Text>
                  <Text className="font-nun-heavy" style={{ fontSize: 20, lineHeight: 26, color: first ? '#2B1D00' : NEON_COLORS.ink }}>{d.count}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </NeonWindow>

      {/* Hai khối: Mức độ nhớ & Dự báo ôn tập 7 ngày tới */}
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 20, marginBottom: 24 }}>
        <NeonWindow title={L('Mức độ nhớ', 'Memory levels')} icon="gem" badge={String(levels.dueCount)} style={{ flex: wide ? 1 : undefined, minWidth: 0 }}>
          <Text className="font-nun-strong" style={{ fontSize: 13, color: MUTED }}>{L(`${levels.dueCount} từ đến hạn ôn`, `${levels.dueCount} words due`)}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 120, marginTop: 12, gap: 6 }}>
            {[
              { key: 'unmemorized', label: L('Chưa nhớ', 'Not yet'), count: levels.unmemorized, color: '#D5CFEF' },
              { key: 'needLearning', label: L('Cần học', 'To learn'), count: levels.needLearning, color: '#B9A9FF' },
              { key: 'forgetful', label: L('Hay quên', 'Often forgot'), count: levels.forgetful, color: NEON_COLORS.pink },
              { key: 'temporary', label: L('Nhớ tạm', 'Short-term'), count: levels.temporary, color: '#FFD84A' },
              { key: 'mastered', label: L('Nhớ sâu', 'Long-term'), count: levels.mastered, color: NEON_COLORS.cyan },
            ].map((col) => {
              const h = col.count > 0 ? Math.max(14, (col.count / maxLevel) * 70) : 6;
              return (
                <View key={col.key} style={{ flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'flex-end', gap: 5 }}>
                  <Text className="font-nun-heavy" style={{ fontSize: 13, color: NEON_COLORS.ink }}>{col.count}</Text>
                  <View style={{ width: '100%', maxWidth: 30, height: h, borderRadius: 999, backgroundColor: col.color }} />
                  <Text numberOfLines={1} className="font-nun-strong" style={{ fontSize: 12, color: MUTED }}>{col.label}</Text>
                </View>
              );
            })}
          </View>
        </NeonWindow>

        <NeonWindow title={L('Dự báo 7 ngày', 'Next 7 days')} icon="star5" badge={dueNow > 0 ? L('Ôn hôm nay', 'Today') : undefined} style={{ flex: wide ? 1 : undefined, minWidth: 0 }}>
          <Text className="font-nun-strong" style={{ fontSize: 13, color: MUTED }}>{L('Số từ đến hạn mỗi ngày', 'Words due each day')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 120, marginTop: 12, gap: 6 }}>
            {forecast.map((item) => {
              const h = item.count > 0 ? Math.max(14, (item.count / maxForecast) * 70) : 6;
              return (
                <View key={item.dateKey} style={{ flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'flex-end', gap: 5 }}>
                  <Text className="font-nun-heavy" style={{ fontSize: 13, color: NEON_COLORS.ink }}>{item.count}</Text>
                  <View style={{ width: '100%', maxWidth: 28, height: h, borderRadius: 999, backgroundColor: item.isToday ? NEON_COLORS.pink : '#B9A9FF' }} />
                  <Text className="font-nun-strong" style={{ fontSize: 12, color: MUTED }}>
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

          {wordList.length === 0 ? (
            <View style={{ alignItems: 'center', borderRadius: 22, borderWidth: 2, borderColor: NEON_COLORS.indigo, backgroundColor: '#F9F7FF', paddingHorizontal: 16, paddingVertical: 36, ...SOFT_SHADOW }}>
              <NeonIcon name="book" height={56} />
              <Text className="font-nun-heavy" style={{ marginTop: 10, fontSize: 18, color: NEON_COLORS.ink }}>
                {L('Chưa có từ nào trong danh sách này', 'No words in this list yet')}
              </Text>
              <Text className="font-nun-strong" style={{ marginTop: 4, maxWidth: 380, textAlign: 'center', fontSize: 14, color: MUTED }}>
                {L(
                  'Học các từ trong thư viện bộ từ hoặc lưu từ lúc đọc báo để FSRS tự động xếp lịch lặp lại ngắt quãng.',
                  'Learn words from the word-set library or save words while reading, and FSRS will schedule spaced reviews for you.',
                )}
              </Text>
            </View>
          ) : null}
        </View>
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
