import { SITE_ORIGIN } from '@/lib/site';

import { normalizeUsername, USERNAME_RE } from './username';

/**
 * Link kết bạn theo @tên người dùng.
 *
 * Khác link mời (`/intro?ref=`) ở chỗ: link mời tính thưởng và đếm người học thật,
 * còn link kết bạn chỉ mở ra lời mời kết bạn giữa hai tài khoản đã có. Người nhận
 * mở link → vào tab Bạn bè → lời mời gửi đi (hoặc nhận luôn nếu người kia đã mời trước).
 */

/** Link kết bạn của một @tên người dùng. */
export function friendLinkFor(username: string): string {
  return `${SITE_ORIGIN}/community?friend=${encodeURIComponent(username)}`;
}

/** Đọc `?friend=` từ link. Sai khuôn thì coi như không có, không báo lỗi cho người bấm. */
export function parseFriendParam(raw: unknown): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const username = normalizeUsername(typeof value === 'string' ? value : '');
  return USERNAME_RE.test(username) ? username : null;
}

/**
 * Đăng nhập xong quay lại đúng link kết bạn. Đường đi này dùng `next` của màn đăng nhập
 * nên không cần lưu gì trên thiết bị.
 */
export function signInThenFriendPath(username: string): string {
  return `/auth/sign-in?next=${encodeURIComponent(`/community?friend=${encodeURIComponent(username)}`)}`;
}
