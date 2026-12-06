import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { msg } from '@/lib/server-locale';
import { GIFT_BUCKET, findGift, giftCoverPath, giftDownloadName } from '@/services/gifts/catalog';
import { isGiftUnlocked, snapshot } from '@/services/gifts/server';
import { STAGES } from '@/services/gifts/stages';
import { generateInviteCode } from '@/lib/payment/reference';

/**
 * GET  /api/gifts            → số liệu của người dùng + trạng thái từng quà (và mã mời)
 * POST /api/gifts { id }     → link tải có hạn 2 phút của quà ĐÃ MỞ
 *
 * File nằm trong kho riêng tư `gifts`: không có link công khai nào, nên không đường nào
 * lấy được quà mà máy chủ chưa kiểm điều kiện. Link ký chỉ sống ngắn, đủ để trình duyệt tải.
 */

async function identify(request: Request) {
  const header = request.headers.get('authorization') ?? '';
  const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
  if (!token) return { error: Response.json({ error: msg(request, 'Thiếu access token.', 'Missing access token.') }, { status: 401 }) };
  const admin = getSupabaseAdmin();
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) {
    return { error: Response.json({ error: msg(request, 'Phiên đăng nhập không hợp lệ.', 'Invalid session. Please sign in again.') }, { status: 401 }) };
  }
  return { admin, userId: data.user.id };
}

/** Mã mời: cấp khi mở Tủ quà lần đầu (cùng cột `referral_code` mà trang mời cũ dùng). */
async function inviteCode(admin: ReturnType<typeof getSupabaseAdmin>, userId: string): Promise<string | null> {
  const { data } = await admin.from('profiles').select('referral_code').eq('id', userId).maybeSingle();
  if (data?.referral_code) return data.referral_code as string;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateInviteCode();
    const { error } = await admin.from('profiles').update({ referral_code: candidate }).eq('id', userId);
    if (!error) return candidate;
    if (error.code !== '23505') return null;
  }
  return null;
}

export async function GET(request: Request): Promise<Response> {
  try {
    const who = await identify(request);
    if ('error' in who) return who.error;
    const [snap, code] = await Promise.all([snapshot(who.admin, who.userId), inviteCode(who.admin, who.userId)]);
    const statusOf = new Map(snap.statuses.map((s) => [s.id, s]));
    return Response.json({
      code,
      stats: snap.stats,
      newlyDone: snap.newlyDone,
      stages: STAGES.map((st) => {
        const status = statusOf.get(st.id)!;
        return {
          id: st.id,
          track: st.track,
          no: st.no,
          name: st.name,
          tagline: st.tagline,
          gifts: st.gifts,
          open: status.open,
          complete: status.complete,
          fraction: status.fraction,
          missions: status.missions.map((m) => ({ kind: m.mission.kind, met: m.met, have: m.have, need: m.need, perSkill: m.perSkill })),
        };
      }),
      gifts: snap.gifts.map((g) => ({
        id: g.id,
        cover: giftCoverPath(g),
        kind: g.kind,
        group: g.group,
        title: g.title,
        blurb: g.blurb,
        unlocked: g.unlocked,
        stageId: g.stageId,
      })),
    });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Lỗi không rõ.' }, { status: 500 });
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const who = await identify(request);
    if ('error' in who) return who.error;
    const body = (await request.json().catch(() => ({}))) as { id?: string };
    const gift = findGift(body.id);
    if (!gift) return Response.json({ error: msg(request, 'Không có quà này.', 'No such gift.') }, { status: 404 });

    // Quà của đợt đã xong vẫn tải được; đợt vừa xong thì tính lại ngay để người dùng không phải đợi.
    const unlocked = await isGiftUnlocked(who.admin, who.userId, gift.id);
    if (!unlocked) return Response.json({ error: msg(request, 'Bạn chưa mở khoá quà này.', 'This gift is still locked.') }, { status: 403 });

    const { data, error } = await who.admin.storage.from(GIFT_BUCKET).createSignedUrl(gift.file, 120, { download: giftDownloadName(gift) });
    if (error || !data?.signedUrl) {
      return Response.json({ error: msg(request, 'Tạm thời chưa tải được file. Thử lại sau nhé.', "Couldn't fetch the file right now. Please try again later.") }, { status: 503 });
    }
    return Response.json({ url: data.signedUrl });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Lỗi không rõ.' }, { status: 500 });
  }
}
