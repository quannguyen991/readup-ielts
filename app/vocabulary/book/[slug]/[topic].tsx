import React from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Screen } from '@/components/layout/Screen';
import { Grid } from '@/components/layout/Grid';
import { Appear } from '@/components/motion/Motion';
import { Button, Card } from '@/components/ui';
import { BOOK_VOCAB_BOOKS } from '@/data/vocab-topics';
import { useL } from '@/i18n/useL';
import { EaUnitPage } from '@/components/vocab/eastasia/EaPages';
import { BookStageHeader, useBookProgress } from '@/components/vocab/BookStage';
import { UnitTile } from '@/components/vocab/UnitTile';

export default function BookVocabThemeScreen() {
  const { slug, topic: topicSlug } = useLocalSearchParams<{ slug?: string; topic?: string }>();
  const { L, en } = useL();
  const wide = useWindowDimensions().width >= 768;
  const progressOf = useBookProgress();
  const book = BOOK_VOCAB_BOOKS.find((item) => item.slug === slug);
  const topic = book?.topics.find((item) => item.slug === topicSlug);

  // Bộ tiếng Trung / Nhật: danh sách buổi học theo skin (hero, hàng buổi có ảnh và tiến độ).
  if (book && topic && (book.language === 'zh' || book.language === 'ja')) return <EaUnitPage book={book} topic={topic} />;

  return (
    <Screen>
      <Button
        className="mb-4 self-start"
        label={L('Quay lại danh sách chủ đề', 'Back to topics')}
        variant="ghost"
        size="sm"
        iconLeft="chevron-left"
        onPress={() => router.push(`/vocabulary/book/${slug}` as never)}
      />
      {book && topic ? (
        <>
          <Appear>
            <BookStageHeader
              wide={wide}
              scene="path"
              eyebrow={en ? book.name : book.nameVi}
              title={en ? topic.name : topic.nameVi}
              blurb={book.sourceNote || undefined}
              chips={[
                L(`${topic.lessons.length} buổi học`, `${topic.lessons.length} lessons`),
                L(`${topic.words.length} từ`, `${topic.words.length} words`),
              ]}
            />
          </Appear>

          <View className="mt-6">
            <Text className="mb-3 font-heavy text-sectionTitle text-ink">{L('Chọn buổi học', 'Choose a lesson')}</Text>
            <Grid columns={3} tabletColumns={2} mobileColumns={2} gap={14}>
              {topic.lessons.map((lesson, index) => (
                <Appear key={lesson.slug} index={Math.min(index, 8)} style={{ height: '100%' }}>
                  <UnitTile
                    index={index}
                    tag={L(`Buổi ${index + 1}/${topic.lessons.length}`, `Lesson ${index + 1}/${topic.lessons.length}`)}
                    title={en ? lesson.name : lesson.nameVi}
                    words={lesson.words.slice(0, 3).map((w) => w.word)}
                    total={lesson.words.length}
                    progress={progressOf([lesson.slug], lesson.words)}
                    onPress={() => router.push(`/vocabulary/topic/${lesson.slug}` as never)}
                  />
                </Appear>
              ))}
            </Grid>
          </View>
        </>
      ) : (
        <Card>
          <Text className="font-strong text-cardTitle text-ink">{L('Không tìm thấy chủ đề này', 'Topic not found')}</Text>
          <Text className="mt-1 font-sans text-body text-muted">{L('Hãy quay lại thư viện để chọn chủ đề khác.', 'Return to the library to choose another topic.')}</Text>
        </Card>
      )}
    </Screen>
  );
}
