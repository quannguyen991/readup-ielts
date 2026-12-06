import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { findDeckRelations } from '@/services/dictionary/deck-dictionary';
import { resolveWord, type ResolvedWord } from '@/services/dictionary/word-lookup';
import { pronounce } from '@/services/audio/pronounce';
import { addMyWord, findMyWord, undoMyWord } from '@/services/vocab/my-words';
import { useVocabStore } from '@/store/useVocabStore';
import { examplesFor, relatedFor } from '@/services/vocab/word-extras';
import { WordExtrasRows } from '@/components/vocab/WordExtrasRows';
import { color } from '@/theme/tokens';
import { currentLocale, pick, useL } from '@/i18n/useL';

/**
 * Chạm vào BẤT KỲ từ nào trong câu ví dụ → thẻ nhỏ có nghĩa, không cần AI.
 * Nghĩa lấy từ `resolveWord` (bộ từ trong máy → từ điển → mạng); nút "Thêm vào từ
 * mới" ghi vào sổ từ chung (`useVocabStore`) nên từ vào luôn lịch ôn.
 */

const WORD_RE = /([A-Za-z][A-Za-z'’-]*)/;

export function TappableSentence({
  text,
  highlight,
  source,
  className = 'font-sans text-body text-muted',
}: {
  text: string;
  /** Từ đang học: in đậm. */
  highlight?: string;
  /** Nơi gặp từ, lưu cùng từ khi thêm. */
  source?: string;
  className?: string;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const stem = highlight ? highlight.toLowerCase().replace(/(e|y)$/, '') : '';
  const parts = useMemo(() => text.split(WORD_RE), [text]);

  return (
    <>
      <Text className={className}>
        {parts.map((p, i) => {
          if (i % 2 === 0) return p;
          const strong = stem && p.toLowerCase().startsWith(stem);
          return (
            <Text
              key={i}
              accessibilityRole="button"
              onPress={() => setPicked(p)}
              className={strong ? 'font-semi text-ink' : undefined}
              style={{ textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: '#CBD5E1' }}
            >
              {p}
            </Text>
          );
        })}
      </Text>
      {picked ? <WordInfoModal word={picked} sentence={text} source={source} onClose={() => setPicked(null)} /> : null}
    </>
  );
}

/**
 * Thẻ tra một từ. Ngoài nghĩa còn có hai câu ví dụ và hai dòng Đồng nghĩa / Trái nghĩa; bấm một từ ở hai dòng đó thì
 * thẻ chuyển sang tra từ ấy (nút ← quay lại từ trước).
 */
export function WordInfoModal({ word: firstWord, sentence: firstSentence, source, onClose }: { word: string; sentence: string; source?: string; onClose: () => void }) {
  const { L } = useL();
  const [trail, setTrail] = useState<string[]>([firstWord]);
  const word = trail[trail.length - 1]!;
  const sentence = trail.length === 1 ? firstSentence : '';
  const extras = useMemo(() => ({ examples: examplesFor(word), ...relatedFor(word) }), [word]);
  const goTo = useCallback((w: string) => {
    setTrail((t) => [...t, w]);
    setState('loading');
    setData(null);
  }, []);
  const [data, setData] = useState<ResolvedWord | null>(null);
  const [state, setState] = useState<'loading' | 'done' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [related, setRelated] = useState<Related | null>(null);
  const reqKey = `${current}|${attempt}`;

  useEffect(() => {
    // resolveWord thử bộ từ của app trước, nên từ có sẵn không gọi mạng.
    let live = true;
    void resolveWord(current, current === word ? sentence : current).then((r) => {
      if (live) setLookup({ key: reqKey, data: r });
    });
    return () => {
      live = false;
    };
  }, [current, word, sentence, attempt, reqKey]);

  useEffect(() => {
    let live = true;
    void findDeckRelations(current)
      .then((r) => {
        if (live) setRelated({ key: current, synonyms: r.synonyms, antonyms: r.antonyms });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [current]);

  const ready = lookup && lookup.key === reqKey ? lookup : null;
  const data = ready?.data ?? null;
  const state: 'loading' | 'done' | 'failed' = !ready ? 'loading' : data ? 'done' : 'failed';
  const syn = related && related.key === current ? related.synonyms : [];
  const ant = related && related.key === current ? related.antonyms : [];

  const entries = useVocabStore((s) => s.entries);
  const saveWord = useVocabStore((s) => s.saveWord);
  const removeWord = useVocabStore((s) => s.removeWord);
  const lemma = (data?.lemma ?? current).toLowerCase();
  const saved = !!findMyWord(entries, lemma) || !!findMyWord(entries, current);

  const toggle = useCallback(() => {
    const api = { entries: useVocabStore.getState().entries, saveWord, removeWord };
    if (saved) {
      undoMyWord(api, lemma);
      undoMyWord(api, current);
      return;
    }
    addMyWord(
      api,
      {
        word: data?.word ?? current,
        lemma,
        phonetic: data?.phonetic ?? null,
        partOfSpeech: data?.partOfSpeech ?? null,
        definitionVi: data?.definitionVi ?? null,
        definitionGeneral: data?.definitionGeneral ?? null,
        definitionContext: data?.definitionContext ?? null,
      },
      { sentence, source: source ?? pick(currentLocale(), 'Từ mới của tôi', 'My new words') },
    );
  }, [saved, lemma, current, data, sentence, source, saveWord, removeWord]);

  const meta = [data?.partOfSpeech, data?.phonetic].filter(Boolean).join(' · ');
  const examples = data?.examples ?? [];

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel={L('Đóng', 'Close')}
        onPress={onClose}
        style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.4)', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      >
        <Pressable
          onPress={() => undefined}
          style={{ width: '100%', maxWidth: 420, maxHeight: '88%', overflow: 'auto' as never, borderRadius: 20, backgroundColor: '#FFFFFF', padding: 16 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {trail.length > 1 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={L('Quay lại từ trước', 'Back to previous word')}
                onPress={() => setTrail((t) => t.slice(0, -1))}
                style={{ width: 36, height: 36, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F0FB' }}
              >
                <Icon name="chevron-left" size={18} color="#475569" />
              </Pressable>
            ) : null}
            <Text className="font-heavy" numberOfLines={2} style={{ flex: 1, fontSize: 20, color: '#0F172A' }}>
              {word}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={L('Nghe phát âm', 'Play pronunciation')}
              onPress={() => void pronounce(current, { rate: 0.85 })}
              style={{ width: 36, height: 36, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F0FB' }}
            >
              <Icon name="volume" size={18} color={color.primary} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={L('Đóng', 'Close')}
              onPress={onClose}
              style={{ width: 36, height: 36, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F5F9' }}
            >
              <Icon name="close" size={16} color="#475569" />
            </Pressable>
          </View>

          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 16, gap: 18 }} showsVerticalScrollIndicator={false}>
            {state === 'loading' ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 }}>
                <ActivityIndicator color={color.primary} />
                <Text className="font-sans" style={{ fontSize: 13, color: '#64748B' }}>
                  {L('Đang tra…', 'Looking up…')}
                </Text>
              </View>
            ) : null}

            {state === 'failed' ? (
              <View style={{ gap: 8 }}>
                <Text className="font-sans" style={{ fontSize: 14, color: '#475569' }}>
                  {L('Chưa tra được từ này.', "Couldn't find that word.")}
                </Text>
                <Pressable accessibilityRole="button" onPress={() => setAttempt((n) => n + 1)} style={{ alignSelf: 'flex-start' }}>
                  <Text className="font-strong" style={{ fontSize: 14, color: color.primary }}>
                    {L('Thử lại', 'Try again')}
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {data ? (
              <>
                {data.definitionVi ? (
                  <Section label={L('Nghĩa tiếng Việt', 'Vietnamese meaning')}>
                    <Text className="font-strong" style={{ fontSize: 17, lineHeight: 24, color: '#0F172A' }}>
                      {data.definitionVi}
                    </Text>
                  </Section>
                ) : null}

                {data.definitionGeneral ? (
                  <Section label={data.englishOnly ? 'English' : L('Nghĩa tiếng Anh', 'English meaning')}>
                    <Text className="font-sans" style={{ fontSize: 14, lineHeight: 21, color: '#475569' }}>
                      {data.definitionGeneral}
                    </Text>
                  </Section>
                ) : null}

                {examples.length > 0 ? (
                  <Section label={L('Ví dụ', 'Examples')}>
                    <View style={{ gap: 10 }}>
                      {examples.map((example, index) => (
                        <View key={index} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                          <View style={{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEF2FF', marginTop: 1 }}>
                            <Text className="font-strong" style={{ fontSize: 11, color: '#4338CA' }}>{index + 1}</Text>
                          </View>
                          <Text className="font-sans" style={{ flex: 1, fontSize: 14, lineHeight: 21, color: '#334155' }}>
                            {example}
                          </Text>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={L('Nghe câu ví dụ', 'Play example')}
                            onPress={() => void pronounce(example, { rate: 0.9 })}
                            hitSlop={8}
                            style={{ marginTop: 2 }}
                          >
                            <Icon name="volume" size={15} color="#64748B" />
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  </Section>
                ) : null}

                {syn.length > 0 ? (
                  <Section label={L('Đồng nghĩa', 'Synonyms')}>
                    <ChipRow words={syn} onPick={setCurrent} bg="#ECFDF3" ink="#15803D" />
                  </Section>
                ) : null}

                {ant.length > 0 ? (
                  <Section label={L('Trái nghĩa', 'Antonyms')}>
                    <ChipRow words={ant} onPick={setCurrent} bg="#FEF2F2" ink="#B91C1C" />
                  </Section>
                ) : null}

              </>
            ) : null}
          </ScrollView>

          {data ? (
            <View style={{ paddingHorizontal: 20, paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#EEF2F7' }}>
              <Pressable
                accessibilityRole="button"
                onPress={toggle}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 14, paddingVertical: 12, backgroundColor: saved ? '#DCFCE7' : color.primary }}
              >
                <Icon name={saved ? 'check' : 'bookmark'} size={16} color={saved ? '#15803D' : '#FFFFFF'} strokeWidth={2.2} />
                <Text className="font-strong" style={{ fontSize: 14, color: saved ? '#15803D' : '#FFFFFF' }}>
                  {saved ? L('Đã thêm ✓ · Hoàn tác', 'Added ✓ · Undo') : L('Thêm vào từ mới', 'Add to my words')}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {data ? (
            <View style={{ marginTop: 8, gap: 6 }}>
              {data.definitionVi ? (
                <Text className="font-strong" style={{ fontSize: 17, lineHeight: 24, color: '#0F172A' }}>
                  {data.definitionVi}
                </Text>
              ) : null}
              {data.definitionGeneral ? (
                <Text className="font-sans" style={{ fontSize: 14, lineHeight: 20, color: '#475569' }}>
                  {data.englishOnly ? 'EN · ' : ''}
                  {data.definitionGeneral}
                </Text>
              ) : null}
            </View>
          ) : null}

          {extras.examples.length > 0 || extras.synonyms.length > 0 || extras.antonyms.length > 0 ? (
            <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#EEF0F6' }}>
              <WordExtrasRows word={word} examples={extras.examples} synonyms={extras.synonyms} antonyms={extras.antonyms} onLookup={goTo} compact />
            </View>
          ) : null}

          {data ? (
            <Pressable
              accessibilityRole="button"
              onPress={toggle}
              style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 12, paddingVertical: 10, backgroundColor: saved ? '#DCFCE7' : color.primary }}
            >
              <Icon name={saved ? 'check' : 'bookmark'} size={16} color={saved ? '#15803D' : '#FFFFFF'} strokeWidth={2.2} />
              <Text className="font-strong" style={{ fontSize: 14, color: saved ? '#15803D' : '#FFFFFF' }}>
                {saved ? L('Đã thêm ✓ · Hoàn tác', 'Added ✓ · Undo') : L('Thêm vào từ mới', 'Add to my words')}
              </Text>
            </Pressable>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Một khối nội dung trong thẻ: nhãn nhỏ phía trên, nội dung bên dưới. */
function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text className="font-strong" style={{ fontSize: 11, letterSpacing: 0.6, color: '#94A3B8' }}>
        {label.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

/** Dãy chip từ, bấm một chip để tra từ đó ngay trong thẻ. */
function ChipRow({ words, onPick, bg, ink }: { words: readonly string[]; onPick: (w: string) => void; bg: string; ink: string }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {words.map((w) => (
        <Pressable
          key={w}
          accessibilityRole="button"
          accessibilityLabel={w}
          onPress={() => onPick(w)}
          style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5, backgroundColor: bg }}
        >
          <Text className="font-mid" style={{ fontSize: 13, color: ink }}>{w}</Text>
        </Pressable>
      ))}
    </View>
  );
}
