import React from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Screen } from '@/components/layout/Screen';
import { Grid } from '@/components/layout/Grid';
import { Appear } from '@/components/motion/Motion';
import { Button, Card } from '@/components/ui';
import { BOOK_VOCAB_BOOKS } from '@/data/vocab-topics';
import { useL } from '@/i18n/useL';
import { EaBookPage } from '@/components/vocab/eastasia/EaPages';
import { ZhBookCovers } from '@/components/vocab/chinese/ZhBookCovers';
import { ZH } from '@/components/vocab/chinese/palette';
import { themeForLevel } from '@/components/vocab/chinese/levels';
import { IntroHero } from '@/components/vocab/chinese/IntroHero';
import { ZH_V4 } from '@/components/vocab/chinese/v4';
import { JaIntroHero, JaTopicGrid } from '@/components/vocab/japanese/JaBookParts';
import { isDialogueLesson, JA_STICKER } from '@/components/vocab/japanese/ja-art';
import { BookStageHeader, useBookProgress } from '@/components/vocab/BookStage';
import { UnitTile } from '@/components/vocab/UnitTile';

export default function BookVocabScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const { L, en } = useL();
  const wide = useWindowDimensions().width >= 768;
  const progressOf = useBookProgress();
  const book = BOOK_VOCAB_BOOKS.find((item) => item.slug === slug);

  // Sách tiếng Trung / Nhật: giao diện riêng theo skin (hero, thẻ chủ đề có tiến độ, họa tiết).
  if (book && (book.language === 'zh' || book.language === 'ja')) return <EaBookPage book={book} />;

  return (
    <Screen>
      <Button
        className="mb-4 self-start"
        label={L('Tất cả sách từ vựng', 'All vocabulary books')}
        variant="ghost"
        size="sm"
        iconLeft="chevron-left"
        onPress={() => router.push('/vocabulary/topics' as never)}
      />
      {book && (book.language === 'zh' || book.language === 'ja') ? (
        <Button
          className="mb-4 self-start"
          label={book.language === 'zh' ? L('Xem lộ trình HSK 1–6', 'See the HSK 1–6 roadmap') : L('Xem lộ trình JLPT N5–N1', 'See the JLPT N5–N1 roadmap')}
          variant="secondary"
          size="sm"
          onPress={() => router.push(`/vocabulary/lo-trinh/${book.language}` as never)}
        />
      ) : null}
      {book ? (
        <>
          {book.language === 'zh' ? (
            // Đầu trang sách tiếng Trung: tên lớn, ba nhãn số liệu, một dòng mô tả. Ghi chú nguồn xuống cuối trang.
            <Appear>
              <IntroHero
                banner={themeForLevel(1).banner}
                corner={themeForLevel(1).frames.corner}
                wash={themeForLevel(1).wash}
                eyebrow="Từ vựng tiếng Trung"
                title={book.nameVi.split(' · ')[0] ?? book.nameVi}
                chips={[
                  `${book.topics.length} bộ HSK`,
                  `${book.topics.reduce((n, t) => n + t.words.length, 0).toLocaleString('vi-VN')} từ`,
                  `${book.topics.reduce((n, t) => n + t.lessons.length, 0)} buổi học`,
                ]}
                blurb={book.blurb}
              />
            </Appear>
          ) : book.language === 'ja' ? (
            // Đầu trang sách tiếng Nhật: banner xanh rừng–vàng kim, bốn góc hoa anh đào, đèn lồng.
            <Appear>
              <JaIntroHero
                banner={ZH_V4.ja.banner}
                decor={JA_STICKER.maneki}
                eyebrow="Từ vựng tiếng Nhật"
                title={book.nameVi.split(' · ')[0] ?? book.nameVi}
                chips={[
                  `${book.topics.length} bộ`,
                  `${book.topics.reduce((n, t) => n + t.words.length, 0).toLocaleString('vi-VN')} từ`,
                  `${book.topics.reduce((n, t) => n + t.lessons.filter((l) => isDialogueLesson(l.slug)).length, 0)} bài hội thoại`,
                ]}
                blurb={book.blurb}
              />
            </Appear>
          ) : (
          // Sách tiếng Anh: đầu trang cùng khung neon với trang "Hôm nay", rồi lưới chủ đề kiểu thư mục màu.
          <Appear>
            <BookStageHeader
              wide={wide}
              eyebrow={L('Từ vựng tiếng Anh', 'English vocabulary')}
              title={en ? book.name : book.nameVi}
              blurb={book.blurb}
              chips={[
                L(`${book.topics.length} chủ đề`, `${book.topics.length} topics`),
                L(`${book.words.length.toLocaleString('vi-VN')} từ`, `${book.words.length.toLocaleString('en-US')} words`),
              ]}
            />
            {book.sourceNote ? <Text className="mt-3 font-sans text-label text-muted">{book.sourceNote}</Text> : null}
          </Appear>
          )}

          {book.language === 'ja' ? (
            <View className="mt-6">
              <JaTopicGrid book={book} />
            </View>
          ) : (
          <View className="mt-6">
            <Text className="mb-3 font-heavy text-sectionTitle text-ink" style={book.language === 'zh' ? { color: ZH.onPage } : undefined}>
              {book.language === 'zh' ? 'Chọn bộ HSK để học' : L('Chọn chủ đề để học', 'Choose a topic to study')}
            </Text>
            {book.language === 'zh' ? (
              <ZhBookCovers book={book} />
            ) : (
            <Grid columns={3} tabletColumns={2} mobileColumns={2} gap={14}>
              {book.topics.map((topic, index) => (
                <Appear key={topic.slug} index={Math.min(index, 8)} style={{ height: '100%' }}>
                  <UnitTile
                    index={index}
                    tag={L(`Chủ đề ${index + 1}`, `Topic ${index + 1}`)}
                    title={en ? topic.name : topic.nameVi}
                    words={topic.words.slice(0, 3).map((w) => w.word)}
                    total={topic.words.length}
                    progress={progressOf(
                      topic.lessons.map((l) => l.slug),
                      topic.words,
                    )}
                    onPress={() => router.push(`/vocabulary/book/${book.slug}/${topic.slug}` as never)}
                  />
                </Appear>
              ))}
            </Grid>
            )}
            {book.language === 'zh' && book.sourceNote ? (
              <Text className="mt-8 font-sans text-label text-muted">{book.sourceNote}</Text>
            ) : null}
          </View>
          )}
        </>
      ) : (
        <Card>
          <Text className="font-strong text-cardTitle text-ink">{L('Không tìm thấy sách này', 'Book not found')}</Text>
          <Text className="mt-1 font-sans text-body text-muted">{L('Hãy quay lại thư viện từ vựng để chọn sách khác.', 'Return to the vocabulary library to choose another book.')}</Text>
        </Card>
      )}
    </Screen>
  );
}
