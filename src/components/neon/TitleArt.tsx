import React from 'react';
import { Image } from 'react-native';

import { TITLE_ART, type TitleArt } from './title-art';

/**
 * Tra ảnh tiêu đề pixel (đã cắt nền, có bản VI và EN) theo đúng chữ đang hiển thị.
 * Tiêu đề động (số liệu, tên, ngày) không có trong bảng nên trả về null và giữ nguyên chữ.
 */
export function titleArtFor(text: string | undefined | null): TitleArt | null {
  if (!text) return null;
  const key = text.trim().replace(/[,.:;!?]+$/, '').toLowerCase();
  return TITLE_ART[key] ?? null;
}

/** Ảnh tiêu đề giữ tỉ lệ gốc; chiều cao lấy theo cỡ chữ để khớp với chữ pixel cạnh nó. */
export function TitleArtImage({ art, height, label }: { art: TitleArt; height: number; label: string }) {
  return (
    <Image
      source={art.source}
      accessible
      accessibilityRole="header"
      accessibilityLabel={label}
      style={{ height, aspectRatio: art.ratio, maxWidth: '100%' }}
      resizeMode="contain"
    />
  );
}
