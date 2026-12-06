import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { NeonBackdrop, NeonIcon, NeonPill, PixelText, NEON_COLORS } from '@/components/neon/Neon';
import type { NeonIconId } from '@/components/neon/neon-art';

/**
 * Đầu trang Tủ quà, cùng kiểu với "Hôm nay" và "Lộ trình" (`DailyPlanStage`): nền xanh tím có lưới và sao,
 * chữ pixel lớn nhiều màu, vài viên số liệu, rồi MỘT thẻ tối với nút vàng — ở đây là "quà tiếp theo".
 *
 * Tiêu đề của hai trang kia là ảnh do ChatGPT vẽ; Tủ quà chưa có ảnh nên chữ được vẽ bằng chính phông pixel,
 * mỗi chữ một màu và đổ bóng lệch để ra cảm giác nổi khối. Thay bằng ảnh thật thì chỉ đổi khối `Title` bên dưới.
 */

const GOLD = '#FFD84A';
const INK = '#2B1D00';
const LETTER_COLORS = ['#FF5DB1', '#19D3C5', '#7CFF9B', '#FFD84A', '#FF8A3D', '#8AB4FF'];

export type GiftPill = { label: string; icon: NeonIconId };

function Title({ text, wide }: { text: string; wide: boolean }) {
  const size = wide ? 156 : 100;
  const letters = Array.from(text);
  let n = 0;
  return (
    <View accessibilityRole="header" accessibilityLabel={text} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignSelf: 'center' }}>
      {letters.map((ch, i) => {
        if (ch === ' ') return <View key={i} style={{ width: size * 0.32 }} />;
        const c = LETTER_COLORS[n++ % LETTER_COLORS.length]!;
        return (
          <PixelText
            key={i}
            size={size}
            color={c}
            style={{ textShadow: '3px 3px 0 #1A1566, 6px 6px 0 rgba(10,8,60,0.55), 0 0 22px rgba(160,200,255,0.55)', paddingHorizontal: 1 } as object}
          >
            {ch}
          </PixelText>
        );
      })}
    </View>
  );
}

export function GiftStage({
  wide,
  title,
  pills,
  tag,
  tagColor = '#6A4BD9',
  headline,
  detail,
  progress,
  cta,
  onCta,
  secondary,
  onSecondary,
}: {
  wide: boolean;
  title: string;
  pills: GiftPill[];
  tag: string;
  tagColor?: string;
  headline: string;
  detail?: string;
  /** 0..1 của đường gần mở nhất; bỏ trống thì không vẽ thanh. */
  progress?: number;
  cta: string;
  onCta: () => void;
  secondary?: string;
  onSecondary?: () => void;
}) {
  return (
    <View accessibilityLabel={`${title}. ${headline}`} style={{ borderRadius: 28, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(160,150,255,0.35)' }}>
      <NeonBackdrop scene="rank" />
      <View style={{ padding: wide ? 28 : 16, paddingTop: wide ? 24 : 16, gap: wide ? 22 : 16, alignItems: 'stretch' }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: wide ? 'flex-start' : 'center' }}>
          {pills.map((p) => (
            <NeonPill key={p.label} icon={p.icon} label={p.label} />
          ))}
        </View>

        <Title text={title} wide={wide} />

        <View style={{ alignSelf: 'center', width: '100%', maxWidth: 640 }}>
          <View style={{ backgroundColor: 'rgba(10,8,70,0.58)', borderRadius: 22, borderWidth: 2, borderColor: 'rgba(255,255,255,0.22)', padding: wide ? 20 : 14, gap: 10, ...({ boxShadow: '0 6px 0 rgba(8,6,50,0.55)' } as object) }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <View style={{ backgroundColor: tagColor, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 }}>
                <Text className="font-nun-heavy" style={{ fontSize: 12, color: '#FFFFFF' }}>
                  {tag}
                </Text>
              </View>
              {detail ? (
                <Text className="font-nun-heavy" style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>
                  {detail}
                </Text>
              ) : null}
            </View>
            <Text className="font-nun-heavy" style={{ fontSize: wide ? 26 : 21, lineHeight: wide ? 32 : 27, color: '#FFFFFF' }}>
              {headline}
            </Text>
            {progress !== undefined ? (
              <View style={{ height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.16)', overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)' }}>
                <View style={{ width: `${Math.max(4, Math.round(progress * 100))}%`, height: '100%', backgroundColor: NEON_COLORS.cyan }} />
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={cta}
                onPress={onCta}
                style={({ hovered, pressed }: { hovered?: boolean; pressed?: boolean }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, minHeight: 56, paddingLeft: 22, paddingRight: 8, borderRadius: 28, backgroundColor: hovered ? '#FFE680' : GOLD, borderWidth: 2, borderColor: '#FFF1A8', ...({ boxShadow: pressed ? '0 1px 0 #B88A00' : '0 5px 0 #B88A00' } as object), transform: [{ translateY: pressed ? 4 : 0 }] })}
              >
                <Text className="font-nun-heavy" style={{ fontSize: 18, color: INK }}>
                  {cta}
                </Text>
                <NeonIcon name="next" height={40} />
              </Pressable>
              {secondary && onSecondary ? (
                <NeonPill label={secondary} onPress={onSecondary} />
              ) : null}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
