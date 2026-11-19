import React from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { SIDEBAR_WIDTH, useSidebarStore } from '@/store/useSidebarStore';

import { JA_MOTIF, ZH_MOTIF } from './motifs';
import { useEaSidebar } from './useEaSidebar';
import type { EaSkin } from './skins';

/**
 * Skin đang dùng cho NỀN TRANG: màn lộ trình, trang sách, trang bộ và trang bài học của sách Trung/Nhật.
 * Màn làm bài con (`/vocabulary/topic/<bài>/learn|quiz…`) cũng dùng nền này (chủ đề study sinh từ skin). Trang khác `null`.
 */
export function useEaPageSkin(): EaSkin | null {
  const ea = useEaSidebar();
  return ea ? ea.skin : null;
}

type Deco = { m: number; w: number; h: number; op?: number };

/**
 * Mỗi lề là MỘT dải họa tiết xếp chồng theo cột, cùng mép, không xoay và không lật ngẫu nhiên.
 * Dải được phủ mờ dần về phía nội dung (`EdgeFade`), nên đọc như một viền liền thay vì các hình rải rác.
 * Dải cố định khi cuộn: nội dung trượt qua.
 */
const EDGE: Record<'ja' | 'zh', { l: Deco[]; r: Deco[] }> = {
  ja: {
    l: [
      { m: JA_MOTIF.sakuraR, w: 190, h: 136, op: 0.9 },
      { m: JA_MOTIF.cloudBand, w: 200, h: 52, op: 0.7 },
      { m: JA_MOTIF.petals, w: 64, h: 52, op: 0.85 },
      { m: JA_MOTIF.maple, w: 150, h: 120, op: 0.9 },
      { m: JA_MOTIF.petals, w: 56, h: 46, op: 0.85 },
      { m: JA_MOTIF.cloud, w: 180, h: 78, op: 0.7 },
    ],
    r: [
      { m: JA_MOTIF.cloud, w: 170, h: 74, op: 0.7 },
      { m: JA_MOTIF.sakuraL, w: 200, h: 140, op: 0.9 },
      { m: JA_MOTIF.petals, w: 56, h: 46, op: 0.85 },
      { m: JA_MOTIF.wisteria, w: 116, h: 140, op: 0.9 },
      { m: JA_MOTIF.cloudBand, w: 190, h: 50, op: 0.7 },
      { m: JA_MOTIF.petals, w: 50, h: 42, op: 0.85 },
    ],
  },
  zh: {
    l: [
      { m: ZH_MOTIF.plum, w: 190, h: 140, op: 0.95 },
      { m: ZH_MOTIF.cloudScroll, w: 210, h: 76, op: 0.6 },
      { m: ZH_MOTIF.butterflies, w: 80, h: 60, op: 0.9 },
      { m: ZH_MOTIF.bamboo, w: 110, h: 170, op: 0.9 },
      { m: ZH_MOTIF.lantern, w: 50, h: 90, op: 0.95 },
    ],
    r: [
      { m: ZH_MOTIF.ruyiCloud, w: 170, h: 80, op: 0.7 },
      { m: ZH_MOTIF.peach, w: 200, h: 150, op: 0.95 },
      { m: ZH_MOTIF.butterflies, w: 76, h: 56, op: 0.9 },
      { m: ZH_MOTIF.peony, w: 140, h: 130, op: 0.9 },
      { m: ZH_MOTIF.lantern, w: 46, h: 84, op: 0.95 },
    ],
  },
};

/** Khoảng đầu/cuối dải (phần trăm chiều cao) và độ rộng cột lề. */
const EDGE_TOP = 4;
const EDGE_SPAN = 92;
const COL_WIDE = 220;
const COL_PHONE = 128;

/** Lớp phủ mờ dần từ mép ngoài vào trong, để họa tiết tan vào nền thay vì nổi như sticker. */
function EdgeFade({ bg, side }: { bg: string; side: 'l' | 'r' }) {
  const from = side === 'l' ? { x: 0, y: 0 } : { x: 1, y: 0 };
  const to = side === 'l' ? { x: 1, y: 0 } : { x: 0, y: 0 };
  return <LinearGradient pointerEvents="none" colors={[`${bg}00`, `${bg}e6`]} start={from} end={to} locations={[0.35, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />;
}

/** Nền tràn viền của màn lộ trình: màu skin, tranh hero mờ dần xuống nền, họa tiết ở hai lề. */
export function EaPageBackdrop({ skin }: { skin: EaSkin }) {
  const bg = skin.c.bg;
  const { width } = useWindowDimensions();
  const collapsed = useSidebarStore((s) => s.collapsed);
  // Lề trái chừa chỗ thanh bên (chỉ từ màn rộng, nơi thanh bên cố định).
  const left = width >= 1024 ? (collapsed ? SIDEBAR_WIDTH.collapsed : SIDEBAR_WIDTH.expanded) : 0;
  const wide = width >= 700;
  const scale = wide ? 1 : 0.6;
  const colW = wide ? COL_WIDE : COL_PHONE;
  const edge = EDGE[skin.lang];

  const column = (side: 'l' | 'r', list: Deco[]) => {
    const items = wide ? list : list.slice(0, 3);
    const step = EDGE_SPAN / items.length;
    return (
      <View key={side} pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, width: colW, [side === 'l' ? 'left' : 'right']: 0 }}>
        {items.map((d, i) => (
          <Image
            key={i}
            source={d.m}
            contentFit="contain"
            style={{
              position: 'absolute',
              top: `${EDGE_TOP + i * step}%` as never,
              [side === 'l' ? 'left' : 'right']: -24,
              width: d.w * scale,
              height: d.h * scale,
              opacity: d.op ?? 1,
            }}
          />
        ))}
        <EdgeFade bg={bg} side={side} />
      </View>
    );
  };

  return (
    <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: bg }, Platform.OS === 'web' ? ({ willChange: 'transform', contain: 'strict' } as object) : null]}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1000 }}>
        <Image source={skin.hero} contentFit="cover" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: skin.dark ? 0.3 : 0.38 }} />
        <LinearGradient colors={[`${bg}00`, `${bg}cc`, bg]} locations={[0, 0.55, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
      </View>
      <View style={{ position: 'absolute', left, right: 0, top: 0, bottom: 0, overflow: 'hidden' }}>
        {column('l', edge.l)}
        {column('r', edge.r)}
      </View>
    </View>
  );
}
