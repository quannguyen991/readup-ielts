import React, { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';

import { Button, Card } from '@/components/ui';
import { useL } from '@/i18n/useL';
import { friendLinkFor } from '@/services/community/friend-link';
import { communityApi } from '@/services/community/types';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * Thẻ "Link kết bạn của bạn": sao chép hoặc chia sẻ link có @tên người dùng.
 * Dùng ở tab Bạn bè và ở trang Tiến độ. Chưa có @tên thì thẻ chỉ dẫn tới chỗ đặt tên.
 */
export function FriendLinkCard({ className }: { className?: string }) {
  const { L } = useL();
  const token = useAuthStore((s) => s.session?.access_token ?? null);
  const [username, setUsername] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    communityApi<{ username: string | null }>('/api/community?view=me', { token })
      .then((me) => { if (alive) setUsername(me.username); })
      .catch(() => undefined)
      .finally(() => { if (alive) setReady(true); });
    return () => { alive = false; };
  }, [token]);

  if (!token) return null;

  if (!ready) {
    return <Card className={`p-4 ${className ?? ''}`}><Text className="font-sans text-label text-muted">{L('Đang tải link kết bạn…', 'Loading your friend link…')}</Text></Card>;
  }

  if (!username) {
    return (
      <Card className={`p-4 ${className ?? ''}`}>
        <Text className="font-heavy text-bodyLg text-ink">{L('Link kết bạn', 'Friend link')}</Text>
        <Text className="mt-1 font-sans text-label text-muted">{L('Đặt một tên người dùng (@tên) để có link kết bạn riêng. Bạn bè mở link là gửi lời mời tới đúng bạn.', 'Pick a @username to get your own friend link. Friends who open it send a request to you.')}</Text>
        <Button className="mt-3 self-start" size="sm" variant="outline" label={L('Đặt tên người dùng', 'Set a username')} onPress={() => router.push('/community' as never)} />
      </Card>
    );
  }

  const link = friendLinkFor(username);

  const copy = async () => {
    await Clipboard.setStringAsync(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Card className={`p-4 ${className ?? ''}`}>
      <Text className="font-heavy text-bodyLg text-ink">{L('Link kết bạn của bạn', 'Your friend link')}</Text>
      <Text className="mt-1 font-sans text-label text-muted">{L(`Gửi link này cho bạn học. Mở ra là họ gửi lời kết bạn tới @${username}.`, `Send this link to a study buddy. Opening it sends a friend request to @${username}.`)}</Text>
      <Text selectable className="mt-3 font-semi text-label text-ink" numberOfLines={2}>{link}</Text>
      <View className="mt-3 flex-row flex-wrap gap-2">
        <Button size="sm" variant="outline" label={copied ? L('Đã chép', 'Copied') : L('Sao chép', 'Copy')} onPress={() => void copy()} />
        <Button size="sm" variant="brand" label={L('Chia sẻ', 'Share')} onPress={() => void Share.share({
          message: L(`Kết bạn với mình trên Band 9 nhé: ${link}`, `Add me on Band 9 to study together: ${link}`),
        })} />
      </View>
    </Card>
  );
}
