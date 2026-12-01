import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useL } from '@/i18n/useL';
import { pronounce } from '@/services/audio/pronounce';

/**
 * Ba khối thêm của một từ, mỗi khối một dòng riêng có nhãn cố định bên trái:
 *
 *   Ví dụ        ① câu 1
 *                ② câu 2
 *   Đồng nghĩa   [chip] [chip] …    (bấm để tra)
 *   Trái nghĩa   [chip] [chip] …    (bấm để tra)
 *
 * Không import màn tra từ để tránh vòng import; nơi gọi truyền `onLookup`, và có thể truyền `renderExample`
 * (ví dụ `ExampleSentence` có nút nghe + dịch). Mặc định câu in thường, từ đang học in đậm, có nút nghe.
 */

const SYN = { bg: '#E7F8EF', border: '#A7E3C2', ink: '#13724A' };
const ANT = { bg: '#FDECEF', border: '#F5B5C2', ink: '#B4233F' };

export function WordExtrasRows({
  word,
  examples,
  synonyms,
  antonyms,
  onLookup,
  renderExample,
  labelWidth = 92,
  compact = false,
  dark = false,
}: {
  word: string;
  examples: readonly string[];
  synonyms: readonly string[];
  antonyms: readonly string[];
  onLookup: (word: string) => void;
  renderExample?: (sentence: string) => React.ReactNode;
  labelWidth?: number;
  compact?: boolean;
  dark?: boolean;
}) {
  const { L } = useL();
  const labelColor = dark ? 'rgba(255,255,255,0.65)' : '#64748B';
  const ink = dark ? '#F8FAFC' : '#0F172A';
  const stack = compact;
  return (
    <View style={{ gap: compact ? 10 : 12 }}>
      {examples.length > 0 ? (
        <Row label={L('Ví dụ', 'Examples')} labelWidth={labelWidth} labelColor={labelColor} stack={stack}>
          <View style={{ gap: 8 }}>
            {examples.map((ex, i) => (
              <View key={ex} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <View style={{ width: 22, height: 22, marginTop: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: dark ? 'rgba(255,255,255,0.14)' : '#EEEAFE' }}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: dark ? '#FFFFFF' : '#5B3FD0' }}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>{renderExample ? renderExample(ex) : <PlainExample sentence={ex} word={word} ink={ink} />}</View>
              </View>
            ))}
          </View>
        </Row>
      ) : null}
      <ChipLine label={L('Đồng nghĩa', 'Synonyms')} words={synonyms} tone={SYN} onLookup={onLookup} labelWidth={labelWidth} labelColor={labelColor} stack={stack} lookupHint={L('Tra từ', 'Look up')} />
      <ChipLine label={L('Trái nghĩa', 'Antonyms')} words={antonyms} tone={ANT} onLookup={onLookup} labelWidth={labelWidth} labelColor={labelColor} stack={stack} lookupHint={L('Tra từ', 'Look up')} />
    </View>
  );
}

function Row({ label, labelWidth, labelColor, stack, children }: { label: string; labelWidth: number; labelColor: string; stack: boolean; children: React.ReactNode }) {
  if (stack)
    return (
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 12, fontWeight: '800', letterSpacing: 0.4, textTransform: 'uppercase', color: labelColor }}>{label}</Text>
        {children}
      </View>
    );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <Text style={{ width: labelWidth, paddingTop: 3, fontSize: 13, fontWeight: '600', color: labelColor }}>{label}</Text>
      <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
    </View>
  );
}

function ChipLine({
  label,
  words,
  tone,
  onLookup,
  labelWidth,
  labelColor,
  stack,
  lookupHint,
}: {
  label: string;
  words: readonly string[];
  tone: { bg: string; border: string; ink: string };
  onLookup: (w: string) => void;
  labelWidth: number;
  labelColor: string;
  stack: boolean;
  lookupHint: string;
}) {
  if (words.length === 0) return null;
  return (
    <Row label={label} labelWidth={labelWidth} labelColor={labelColor} stack={stack}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {words.map((w) => (
          <Pressable
            key={w}
            accessibilityRole="button"
            accessibilityLabel={`${lookupHint}: ${w}`}
            onPress={() => onLookup(w)}
            style={({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              minHeight: 30,
              paddingHorizontal: 11,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: tone.border,
              backgroundColor: hovered || pressed ? '#FFFFFF' : tone.bg,
            })}
          >
            <Text style={{ fontSize: 14, fontWeight: '600', color: tone.ink }}>{w}</Text>
            <Icon name="search" size={12} color={tone.ink} />
          </Pressable>
        ))}
      </View>
    </Row>
  );
}

/** Câu thường: từ đang học in đậm, nút nghe cả câu ở cuối. */
function PlainExample({ sentence, word, ink }: { sentence: string; word: string; ink: string }) {
  const stem = word.toLowerCase().replace(/(e|y)$/, '');
  const parts = sentence.split(/([A-Za-z][A-Za-z'’-]*)/);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
      <Text style={{ flex: 1, fontSize: 14, lineHeight: 21, color: ink }}>
        {parts.map((p, i) =>
          i % 2 === 1 && stem && p.toLowerCase().startsWith(stem) ? (
            <Text key={i} style={{ fontWeight: '800' }}>
              {p}
            </Text>
          ) : (
            p
          ),
        )}
      </Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Play" onPress={() => void pronounce(sentence, { rate: 0.9 })} style={{ padding: 4 }}>
        <Icon name="volume" size={15} color="#6A4BD9" />
      </Pressable>
    </View>
  );
}
