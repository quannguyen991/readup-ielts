import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Linking, Platform, Pressable, Share, Text, View, useWindowDimensions } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import Head from 'expo-router/head';

import { GiftStage } from '@/components/gifts/GiftStage';
import { Screen } from '@/components/layout/Screen';
import { Appear } from '@/components/motion/Motion';
import { NEON_COLORS, NeonIcon, NeonWindow } from '@/components/neon/Neon';
import { Button, Card, Icon } from '@/components/ui';
import { currentLocale, pick, useL } from '@/i18n/useL';
import { SITE_ORIGIN } from '@/lib/site';
import { GIFT_ABOUT } from '@/services/gifts/about';
import { DAILY_MINUTE_CAP, DAILY_QUESTION_CAP, QUALIFY_ACTIVE_DAYS } from '@/services/gifts/rules';
import { useAuthStore } from '@/store/useAuthStore';
import { color } from '@/theme/tokens';

/**
 * Tủ quà theo ĐỢT nhiệm vụ: làm xong mọi nhiệm vụ của một đợt thì nhận quà của đợt đó, đợt sau mở ra.
 * Luật ở `services/gifts/` và do máy chủ chấm; trang này chỉ vẽ lại tiến độ.
 *
 * Bố cục theo "Hôm nay" và "Lộ trình": khung đầu trang tối với nút vàng, rồi các cửa sổ neon. Bên trái là các đợt,
 * bên phải là quà đang chọn kèm phần mô tả (dành cho ai, bên trong có gì, cách học).
 *
 * ĐIỀU KIỆN NÓI NGAY TRÊN TRANG: "bạn hợp lệ" nghĩa là học đủ ngày, và mỗi ngày chỉ tính tối đa bao nhiêu câu, bao nhiêu
 * phút. Người làm xong mới biết thì có lý do chính đáng để thấy mình bị lừa.
 */

type Skill = 'writing' | 'speaking' | 'listening' | 'reading';
type MissionRow = {
  kind: 'days' | 'streak' | 'questions' | 'hours' | 'parts' | 'satParts' | 'invites';
  met: boolean;
  have: number;
  need: number;
  perSkill?: { skill: Skill; have: number; need: number }[];
};
type StageRow = {
  id: string;
  track: 'ielts' | 'sat';
  no: number;
  name: { vi: string; en: string };
  tagline: { vi: string; en: string };
  gifts: string[];
  open: boolean;
  complete: boolean;
  fraction: number;
  missions: MissionRow[];
};
type GiftRow = {
  id: string;
  cover: string;
  kind: 'doc' | 'book';
  group: string;
  title: { vi: string; en: string };
  blurb: { vi: string; en: string };
  unlocked: boolean;
  stageId: string;
};
type Data = {
  code: string | null;
  stats: { activeDays: number; longestStreak: number; questions: number; minutes: number; invites: number };
  newlyDone: string[];
  stages: StageRow[];
  gifts: GiftRow[];
};

type LFn = (vi: string, en: string) => string;

const SKILL_LABEL: Record<Skill, { vi: string; en: string }> = {
  writing: { vi: 'Writing', en: 'Writing' },
  speaking: { vi: 'Speaking', en: 'Speaking' },
  listening: { vi: 'Listening', en: 'Listening' },
  reading: { vi: 'Reading', en: 'Reading' },
};

function missionLabel(m: MissionRow, L: LFn): string {
  switch (m.kind) {
    case 'days':
      return L(`Học thật ${m.need} ngày`, `Study ${m.need} real day`);
    case 'streak':
      return L(`Giữ chuỗi ${m.need} ngày liền`, `Keep a ${m.need}-day streak`);
    case 'questions':
      return L(`Làm ${m.need} câu (mỗi ngày tính tối đa ${DAILY_QUESTION_CAP})`, `Answer ${m.need} questions (max ${DAILY_QUESTION_CAP} per day count)`);
    case 'hours':
      return L(`Học ${m.need} giờ (mỗi ngày tính tối đa ${DAILY_MINUTE_CAP / 60} giờ)`, `Study ${m.need} hours (max ${DAILY_MINUTE_CAP / 60} h per day count)`);
    case 'parts':
      return L(`Hoàn thành ${m.need} phần: bài đọc, bài nghe, lượt nói, bài viết`, `Complete ${m.need} parts: readings, listenings, speaking turns, essays`);
    case 'satParts':
      return L(`Làm xong ${m.need} bộ SAT Math`, `Finish ${m.need} SAT Math sets`);
    case 'invites':
      return L(`Mời ${m.need} bạn (mỗi bạn học đủ ${QUALIFY_ACTIVE_DAYS} ngày)`, `Invite ${m.need} friends (each studies ${QUALIFY_ACTIVE_DAYS} days)`);
  }
}

export default function GiftsScreen() {
  const { L } = useL();
  const { width } = useWindowDimensions();
  const wide = width >= 1100;
  const cols = width < 560 ? 3 : 4;

  const status = useAuthStore((s) => s.status);
  const token = useAuthStore((s) => s.session?.access_token ?? null);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [track, setTrack] = useState<'ielts' | 'sat'>('ielts');
  const [openId, setOpenId] = useState<string | null>(null);
  const [giftPick, setGiftPick] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/gifts', { headers: { Authorization: `Bearer ${token}` } });
      const body = (await res.json()) as Data & { error?: string };
      if (!res.ok) throw new Error(body.error ?? pick(currentLocale(), `Lỗi ${res.status}`, `Error ${res.status}`));
      setData(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : pick(currentLocale(), 'Không tải được Tủ quà.', "Couldn't load the gift cabinet."));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [load]);

  const stages = useMemo(() => (data?.stages ?? []).filter((s) => s.track === track), [data, track]);
  const gifts = data?.gifts ?? [];
  const giftById = useMemo(() => new Map(gifts.map((g) => [g.id, g])), [gifts]);
  const current = (data?.stages ?? []).find((s) => s.track === 'ielts' && s.open && !s.complete) ?? null;
  const satCurrent = (data?.stages ?? []).find((s) => s.track === 'sat' && s.open && !s.complete) ?? null;
  const focus = track === 'sat' ? satCurrent ?? current : current;
  const expanded = openId ?? focus?.id ?? stages[0]?.id ?? null;
  const unlockedCount = gifts.filter((g) => g.unlocked).length;
  const selected = giftById.get(giftPick ?? '') ?? giftById.get(focus?.gifts[0] ?? '') ?? gifts[0] ?? null;

  const download = async (id: string) => {
    if (!token) return;
    setBusy(id);
    setError(null);
    try {
      const res = await fetch('/api/gifts', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const body = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !body.url) throw new Error(body.error ?? pick(currentLocale(), 'Chưa tải được file.', "Couldn't download the file."));
      if (Platform.OS === 'web') window.location.assign(body.url);
      else await Linking.openURL(body.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : pick(currentLocale(), 'Chưa tải được file.', "Couldn't download the file."));
    } finally {
      setBusy(null);
    }
  };

  if (status === 'signed_out') {
    return (
      <Screen>
        <Head>
          <title>{L('Tủ quà · Band 9', 'Gift cabinet · Band 9')}</title>
        </Head>
        <View className="w-full self-center" style={{ maxWidth: 440 }}>
          <Card>
            <View className="flex-row items-start gap-3">
              <Icon name="lock" size={18} color={color.muted} />
              <View className="flex-1">
                <Text className="font-strong text-cardTitle text-ink">{L('Đăng nhập để mở Tủ quà', 'Sign in to open the gift cabinet')}</Text>
                <Text className="mt-1 font-sans text-body text-muted">
                  {L('Tạo tài khoản và học thật một ngày là có quà đầu tiên.', 'Create an account and study one real day to get your first gift.')}
                </Text>
              </View>
            </View>
            <Button className="mt-4 self-start" label={L('Đăng nhập', 'Sign in')} onPress={() => router.push('/auth/sign-in' as never)} />
          </Card>
        </View>
      </Screen>
    );
  }

  const code = data?.code ?? '';
  const link = code ? `${SITE_ORIGIN}/intro?ref=${code}` : '';
  const s = data?.stats;

  const copy = async () => {
    if (!link) return;
    await Clipboard.setStringAsync(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const share = () => {
    if (!link) return;
    void Share.share({ message: L(`Học IELTS cùng mình trên Band 9, miễn phí: ${link}`, `Study IELTS with me on Band 9, free: ${link}`) });
  };

  // Nhiệm vụ đầu tiên chưa xong của đợt hiện tại quyết định nút vàng ở khung đầu trang.
  const firstUnmet = focus?.missions.find((m) => !m.met);
  const ctaIsInvite = firstUnmet?.kind === 'invites';
  const doneMissions = focus ? focus.missions.filter((m) => m.met).length : 0;

  const invite = (
    <NeonWindow title={L('Mời bạn', 'Invite')} icon="heart">
      <Text className="font-sans text-body text-muted">
        {L(
          `Mỗi đợt từ Đợt 1 đều cần mời bạn. Một bạn chỉ tính khi đã học đủ ${QUALIFY_ACTIVE_DAYS} ngày khác nhau. Gửi liên kết này cho bạn bè.`,
          `Every stage from Stage 1 needs invited friends. A friend counts once they've studied ${QUALIFY_ACTIVE_DAYS} different days. Send them this link.`,
        )}
      </Text>
      <View className="mt-3 flex-row flex-wrap items-center gap-2">
        <View style={{ borderRadius: 12, borderWidth: 2, borderColor: NEON_COLORS.indigo, backgroundColor: NEON_COLORS.soft, paddingHorizontal: 12, paddingVertical: 8 }}>
          <Text selectable className="font-nun-heavy" style={{ fontSize: 16, color: NEON_COLORS.ink, letterSpacing: 1 }}>
            {code || '…'}
          </Text>
        </View>
        <Button label={copied ? L('Đã chép', 'Copied') : L('Chép liên kết', 'Copy link')} variant="outline" size="sm" disabled={!link} onPress={() => void copy()} />
        <Button label={L('Chia sẻ', 'Share')} size="sm" disabled={!link} onPress={share} />
      </View>
    </NeonWindow>
  );

  const stageList = (
    <NeonWindow title={L('Các đợt', 'Stages')} icon="rocket" badge={`${unlockedCount}/${gifts.length || 27}`}>
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 10 }}>
        {(['ielts', 'sat'] as const).map((tk) => {
          const on = track === tk;
          const satLocked = tk === 'sat' && !(data?.stages ?? []).some((x) => x.track === 'sat' && x.open);
          return (
            <Pressable
              key={tk}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => {
                setTrack(tk);
                setOpenId(null);
              }}
              style={{ paddingHorizontal: 14, minHeight: 36, justifyContent: 'center', borderRadius: 18, borderWidth: 2, borderColor: on ? NEON_COLORS.violet : '#E3DEF7', backgroundColor: on ? NEON_COLORS.violet : '#FFFFFF' }}
            >
              <Text className="font-nun-heavy" style={{ fontSize: 13, color: on ? '#FFFFFF' : NEON_COLORS.ink }}>
                {tk === 'ielts' ? L('Đường IELTS', 'IELTS road') : L('Nhánh SAT', 'SAT branch')}
                {satLocked ? '  🔒' : ''}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {track === 'sat' && !(data?.stages ?? []).some((x) => x.track === 'sat' && x.open) ? (
        <Text className="mb-2 font-sans text-label text-muted">{L('Nhánh SAT mở sau khi xong Đợt 3 của đường IELTS.', 'The SAT branch opens after Stage 3 of the IELTS road.')}</Text>
      ) : null}
      <View style={{ gap: 10 }}>
        {stages.map((st) => (
          <StageCard
            key={st.id}
            stage={st}
            expanded={expanded === st.id}
            onToggle={() => setOpenId(expanded === st.id ? '' : st.id)}
            giftById={giftById}
            selectedId={selected?.id ?? null}
            onPickGift={(id) => setGiftPick(id)}
            cols={cols}
          />
        ))}
        {loading && !stages.length ? <Text className="p-3 font-sans text-body text-muted">{L('Đang mở tủ…', 'Opening the cabinet…')}</Text> : null}
      </View>
    </NeonWindow>
  );

  const stageOfSelected = selected ? (data?.stages ?? []).find((x) => x.id === selected.stageId) : undefined;
  const about = selected ? GIFT_ABOUT[selected.id] : undefined;

  const detail = selected ? (
    <NeonWindow title={L('Quà chọn', 'Selected')} icon="gem" padded={false}>
      <View style={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <Image
            source={{ uri: selected.cover }}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
            style={{ width: 112, height: 158, borderRadius: 10, borderWidth: 2, borderColor: NEON_COLORS.indigo, opacity: selected.unlocked ? 1 : 0.55 }}
          />
          <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <View style={{ backgroundColor: selected.unlocked ? '#16A34A' : NEON_COLORS.violet, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 }}>
                <Text className="font-nun-heavy" style={{ fontSize: 12, color: '#FFFFFF' }}>
                  {selected.unlocked ? L('ĐÃ MỞ', 'UNLOCKED') : L('ĐANG KHOÁ', 'LOCKED')}
                </Text>
              </View>
              {selected.kind === 'book' ? (
                <View style={{ backgroundColor: NEON_COLORS.indigo, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 }}>
                  <Text className="font-nun-heavy" style={{ fontSize: 12, color: '#FFFFFF' }}>
                    {L('SÁCH TRỌN BỘ', 'FULL BOOK')}
                  </Text>
                </View>
              ) : null}
              {about ? (
                <View style={{ backgroundColor: '#EDE9FE', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 }}>
                  <Text className="font-nun-heavy" style={{ fontSize: 12, color: NEON_COLORS.ink }}>
                    {about.pages} {L('trang', 'pages')}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text className="font-nun-heavy" style={{ fontSize: 20, lineHeight: 25, color: NEON_COLORS.ink }}>
              {pick(currentLocale(), selected.title.vi, selected.title.en)}
            </Text>
            <Text className="font-sans text-label text-muted">{pick(currentLocale(), selected.blurb.vi, selected.blurb.en)}</Text>
          </View>
        </View>

        {about ? (
          <View style={{ gap: 10 }}>
            <Section title={L('DÀNH CHO AI', 'WHO IT IS FOR')}>
              <Text className="font-sans text-body text-ink">{pick(currentLocale(), about.who.vi, about.who.en)}</Text>
            </Section>
            <Section title={L('BÊN TRONG CÓ GÌ', "WHAT'S INSIDE")}>
              <View style={{ gap: 4 }}>
                {about.inside.map((it, i) => (
                  <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
                    <Text style={{ color: NEON_COLORS.violet, fontSize: 14 }}>•</Text>
                    <Text className="flex-1 font-sans text-body text-ink">{pick(currentLocale(), it.vi, it.en)}</Text>
                  </View>
                ))}
              </View>
            </Section>
            <Section title={L('CÁCH HỌC', 'HOW TO USE IT')}>
              <Text className="font-sans text-body text-ink">{pick(currentLocale(), about.how.vi, about.how.en)}</Text>
            </Section>
          </View>
        ) : null}

        {selected.unlocked ? (
          <Button
            label={busy === selected.id ? L('Đang chuẩn bị…', 'Preparing…') : L('Tải về (PDF)', 'Download (PDF)')}
            iconLeft="arrow-down"
            variant="brand"
            disabled={busy !== null}
            onPress={() => void download(selected.id)}
          />
        ) : stageOfSelected ? (
          <View style={{ borderRadius: 14, borderWidth: 2, borderColor: '#E3DEF7', backgroundColor: NEON_COLORS.softer, padding: 12, gap: 4 }}>
            <Text className="font-nun-heavy" style={{ fontSize: 14, color: NEON_COLORS.ink }}>
              {L(`Nhận khi xong Đợt ${stageOfSelected.no}: ${stageOfSelected.name.vi}`, `Unlocks after Stage ${stageOfSelected.no}: ${stageOfSelected.name.en}`)}
            </Text>
            <Text className="font-sans text-label text-muted">
              {stageOfSelected.open
                ? L('Đợt này đang mở, xem các nhiệm vụ ở cửa sổ "Các đợt".', 'This stage is open; see its missions in the "Stages" window.')
                : L('Hoàn thành đợt trước để mở đợt này.', 'Finish the previous stage to open this one.')}
            </Text>
          </View>
        ) : null}
      </View>
    </NeonWindow>
  ) : null;

  return (
    <Screen cat="write">
      <Head>
        <title>{L('Tủ quà · Band 9', 'Gift cabinet · Band 9')}</title>
      </Head>
      <View style={{ paddingBottom: 40 }}>
        <Appear>
          <GiftStage
            wide={wide}
            title={L('Tủ quà', 'Gifts')}
            pills={[
              { icon: 'heart', label: L(`${s?.invites ?? 0} bạn`, `${s?.invites ?? 0} friends`) },
              { icon: 'star5', label: L(`${s?.activeDays ?? 0} ngày học`, `${s?.activeDays ?? 0} days`) },
              { icon: 'flame', label: L(`${s?.longestStreak ?? 0} ngày liền`, `${s?.longestStreak ?? 0}-day streak`) },
              { icon: 'gift', label: `${unlockedCount}/${gifts.length || 27}` },
            ]}
            tag={focus ? L(`ĐỢT ${focus.no} · ${focus.name.vi.toUpperCase()}`, `STAGE ${focus.no} · ${focus.name.en.toUpperCase()}`) : L('ĐÃ XONG CÁC ĐỢT', 'ALL STAGES DONE')}
            headline={focus ? pick(currentLocale(), focus.tagline.vi, focus.tagline.en) : L('Bạn đã xong mọi đợt. Cảm ơn bạn đã học cùng!', 'You have finished every stage. Thanks for studying with us!')}
            detail={focus ? L(`${doneMissions}/${focus.missions.length} nhiệm vụ`, `${doneMissions}/${focus.missions.length} missions`) : undefined}
            progress={focus ? focus.fraction : undefined}
            cta={ctaIsInvite || !focus ? L('Mời bạn học cùng', 'Invite friends') : L('Học tiếp hôm nay', 'Keep studying today')}
            onCta={ctaIsInvite || !focus ? share : () => router.push('/dashboard' as never)}
            secondary={copied ? L('Đã chép', 'Copied') : L('Chép liên kết', 'Copy link')}
            onSecondary={() => void copy()}
          />
        </Appear>

        {error ? (
          <View className="mt-3 flex-row items-start gap-2 rounded-card bg-danger-soft p-3">
            <Icon name="info" size={16} color={color.danger} />
            <View className="flex-1">
              <Text className="font-sans text-body text-danger-ink">{error}</Text>
              <Button className="mt-2 self-start" label={L('Thử lại', 'Try again')} variant="outline" size="sm" onPress={() => void load()} />
            </View>
          </View>
        ) : null}

        <View style={{ marginTop: 20, flexDirection: wide ? 'row' : 'column', gap: 16, alignItems: 'flex-start' }}>
          {wide ? (
            <>
              <View style={{ flex: 1, minWidth: 0 }}>{stageList}</View>
              <View style={{ width: 420, gap: 16 }}>
                {detail}
                {invite}
              </View>
            </>
          ) : (
            <View style={{ width: '100%', gap: 16 }}>
              {invite}
              {stageList}
              {detail}
            </View>
          )}
        </View>

        <Text className="mt-4 font-sans text-label text-subtle">
          {L('Tài liệu do Band 9 biên soạn, tặng cá nhân học tập, vui lòng không bán lại.', 'Written by Band 9 and given for personal study only. Please do not resell.')}
        </Text>
      </View>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 4 }}>
      <Text className="font-nun-heavy" style={{ fontSize: 11, letterSpacing: 1, color: NEON_COLORS.violet }}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function StageCard({
  stage,
  expanded,
  onToggle,
  giftById,
  selectedId,
  onPickGift,
  cols,
}: {
  stage: StageRow;
  expanded: boolean;
  onToggle: () => void;
  giftById: Map<string, GiftRow>;
  selectedId: string | null;
  onPickGift: (id: string) => void;
  cols: number;
}) {
  const { L } = useL();
  const state = stage.complete ? 'done' : stage.open ? 'now' : 'locked';
  const badgeBg = state === 'done' ? '#16A34A' : state === 'now' ? NEON_COLORS.violet : '#B9B4D6';
  const pct = Math.round((stage.complete ? 1 : stage.fraction) * 100);
  return (
    <View style={{ borderRadius: 18, borderWidth: 2, borderColor: state === 'now' ? NEON_COLORS.violet : '#E3DEF7', backgroundColor: '#FFFFFF', opacity: state === 'locked' ? 0.78 : 1, overflow: 'hidden' }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={onToggle} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: badgeBg, alignItems: 'center', justifyContent: 'center' }}>
          {state === 'done' ? (
            <NeonIcon name="check" height={22} />
          ) : state === 'locked' ? (
            <Icon name="lock" size={18} color="#FFFFFF" />
          ) : (
            <Text className="font-nun-heavy" style={{ fontSize: 18, color: '#FFFFFF' }}>
              {stage.no}
            </Text>
          )}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text className="font-nun-heavy" style={{ fontSize: 16, color: NEON_COLORS.ink }}>
            {stage.track === 'sat' ? 'SAT ' : ''}
            {L(`Đợt ${stage.no} · ${stage.name.vi}`, `Stage ${stage.no} · ${stage.name.en}`)}
          </Text>
          <Text numberOfLines={1} className="font-sans text-label text-muted">
            {pick(currentLocale(), stage.tagline.vi, stage.tagline.en)}
          </Text>
          <View style={{ marginTop: 6, height: 6, borderRadius: 3, backgroundColor: '#E3DEF7', overflow: 'hidden' }}>
            <View style={{ width: `${Math.max(3, pct)}%`, height: '100%', backgroundColor: state === 'done' ? '#16A34A' : NEON_COLORS.violet }} />
          </View>
        </View>
        <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={color.muted} />
      </Pressable>

      {expanded ? (
        <View style={{ paddingHorizontal: 12, paddingBottom: 12, gap: 12 }}>
          <View style={{ gap: 8 }}>
            {stage.missions.map((m, i) => (
              <MissionLine key={i} m={m} />
            ))}
          </View>
          <View>
            <Text className="mb-2 font-nun-heavy" style={{ fontSize: 11, letterSpacing: 1, color: NEON_COLORS.violet }}>
              {L('QUÀ CỦA ĐỢT NÀY', 'GIFTS IN THIS STAGE')}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
              {stage.gifts.map((id) => {
                const g = giftById.get(id);
                if (!g) return null;
                const on = selectedId === id;
                return (
                  <View key={id} style={{ width: `${100 / cols}%`, padding: 4 }}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={pick(currentLocale(), g.title.vi, g.title.en)}
                      onPress={() => onPickGift(id)}
                      style={{ borderRadius: 12, borderWidth: 2, borderColor: on ? NEON_COLORS.violet : '#E3DEF7', padding: 4, backgroundColor: on ? NEON_COLORS.soft : '#FFFFFF' }}
                    >
                      <View>
                        <Image source={{ uri: g.cover }} resizeMode="cover" accessibilityIgnoresInvertColors style={{ width: '100%', aspectRatio: 496 / 702, borderRadius: 8, opacity: g.unlocked ? 1 : 0.5 }} />
                        {g.unlocked ? null : (
                          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
                            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.88)', alignItems: 'center', justifyContent: 'center' }}>
                              <Icon name="lock" size={15} color={NEON_COLORS.ink} />
                            </View>
                          </View>
                        )}
                      </View>
                      <Text numberOfLines={2} className="font-nun-heavy" style={{ marginTop: 4, fontSize: 11, lineHeight: 14, color: NEON_COLORS.ink }}>
                        {pick(currentLocale(), g.title.vi, g.title.en)}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function MissionLine({ m }: { m: MissionRow }) {
  const { L } = useL();
  const pct = Math.max(0, Math.min(100, Math.round((m.have / Math.max(1, m.need)) * 100)));
  return (
    <View style={{ borderRadius: 12, borderWidth: 2, borderColor: m.met ? '#BBF7D0' : '#E3DEF7', backgroundColor: m.met ? '#F0FDF4' : NEON_COLORS.softer, paddingHorizontal: 10, paddingVertical: 8, gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name={m.met ? 'check' : 'target'} size={15} color={m.met ? '#16A34A' : NEON_COLORS.violet} />
        <Text className="flex-1 font-nun-heavy" style={{ fontSize: 13, color: NEON_COLORS.ink }}>
          {missionLabel(m, L)}
        </Text>
        <Text className="font-nun-heavy" style={{ fontSize: 12, color: NEON_COLORS.ink }}>
          {m.have}/{m.need}
        </Text>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: '#E3DEF7', overflow: 'hidden' }}>
        <View style={{ width: `${pct}%`, height: '100%', backgroundColor: m.met ? '#16A34A' : NEON_COLORS.violet }} />
      </View>
      {m.perSkill && m.perSkill.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {m.perSkill.map((p) => (
            <View key={p.skill} style={{ borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: p.have >= p.need ? '#DCFCE7' : '#EDE9FE' }}>
              <Text className="font-nun-heavy" style={{ fontSize: 11, color: NEON_COLORS.ink }}>
                {pick(currentLocale(), SKILL_LABEL[p.skill].vi, SKILL_LABEL[p.skill].en)} {p.have}/{p.need}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
