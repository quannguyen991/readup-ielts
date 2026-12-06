/**
 * PHẦN THÊM CỦA MỘT TỪ: hai câu ví dụ, từ đồng nghĩa, từ trái nghĩa — một nguồn cho mọi màn
 * (bảng sau mỗi câu ở màn học, thẻ tra từ, danh sách ôn lặp ngắt quãng).
 *
 * - Ví dụ: câu của chính mục trước, rồi câu khác trong chỉ mục (gom từ mọi bộ có cùng từ,
 *   cộng câu viết bổ sung cho từ chỉ có một câu). Không trùng câu.
 * - Đồng nghĩa / trái nghĩa: của chính mục trước, rồi gộp từ mọi bộ IELTS / SAT có cùng từ.
 *
 * Chỉ mục (~1,5 MB) nạp BẤT ĐỒNG BỘ qua `loadWordExtras()`. Trước khi nạp xong, hàm đồng bộ
 * chỉ trả phần của chính mục trước — đúng với lần vẽ đầu, nên không lệch khi hydrate. Nơi hiển
 * thị gọi `loadWordExtras()` rồi vẽ lại khi `onWordExtrasReady` báo đã có dữ liệu.
 *
 * Khoá tra là từ viết thường, bỏ khoảng trắng hai đầu.
 */
import { useEffect, useState } from 'react';

import { loadWordIndex, type WordIndexData } from './word-index-source';

type Related = { synonyms: string[]; antonyms: string[] };

let INDEX: WordIndexData | null = null;
let LOADING: Promise<void> | null = null;
const listeners = new Set<() => void>();

const keyOf = (w: string) => w.trim().toLowerCase();

/** Đã nạp chỉ mục chưa (đồng bộ). */
export function wordExtrasReady(): boolean {
  return INDEX !== null;
}

/** Đăng ký gọi lại khi chỉ mục nạp xong; trả về hàm huỷ đăng ký. */
export function onWordExtrasReady(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Nạp chỉ mục một lần; lỗi thì cho thử lại ở lần gọi sau. */
export function loadWordExtras(): Promise<void> {
  if (INDEX) return Promise.resolve();
  if (!LOADING) {
    LOADING = loadWordIndex()
      .then((data) => {
        if (data) {
          INDEX = data;
          for (const cb of listeners) cb();
        }
      })
      .catch(() => {
        LOADING = null;
      });
  }
  return LOADING;
}

function uniq(list: readonly (string | null | undefined)[], self: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>([keyOf(self)]);
  for (const raw of list) {
    const s = (raw ?? '').trim();
    if (!s || seen.has(s.toLowerCase())) continue;
    seen.add(s.toLowerCase());
    out.push(s);
  }
  return out;
}

/** Tối đa `max` câu ví dụ khác nhau, câu của chính mục đứng đầu. */
export function examplesFor(word: string, own?: string | null, max = 2): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of [own, ...(INDEX?.examples[keyOf(word)] ?? [])]) {
    const s = (raw ?? '').trim();
    const k = s.toLowerCase();
    if (!s || seen.has(k)) continue;
    seen.add(k);
    out.push(s);
    if (out.length >= max) break;
  }
  return out;
}

/** Đồng nghĩa / trái nghĩa đã gộp (tối đa 6 mỗi loại), bỏ chính từ đó. */
export function relatedFor(word: string, own?: { synonyms?: readonly string[] | null; antonyms?: readonly string[] | null }): Related {
  const idx = INDEX?.related[keyOf(word)];
  return {
    synonyms: uniq([...(own?.synonyms ?? []), ...(idx?.[0] ?? [])], word).slice(0, 6),
    antonyms: uniq([...(own?.antonyms ?? []), ...(idx?.[1] ?? [])], word).slice(0, 6),
  };
}

/** Hook: nạp chỉ mục khi màn hiển thị và trả về `true` khi đã có dữ liệu để vẽ lại. */
export function useWordExtrasReady(): boolean {
  const [ready, setReady] = useState(wordExtrasReady());
  useEffect(() => {
    if (wordExtrasReady()) {
      setReady(true);
      return;
    }
    const off = onWordExtrasReady(() => setReady(true));
    void loadWordExtras();
    return off;
  }, []);
  return ready;
}
