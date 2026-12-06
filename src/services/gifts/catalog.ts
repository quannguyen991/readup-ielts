/**
 * Tủ quà: 27 tài liệu PDF do Band 9 biên soạn (16 bộ tài liệu + 11 cuốn sách trọn bộ).
 *
 * Danh mục chỉ nói quà LÀ GÌ. Quà nào mở ở đợt nhiệm vụ nào nằm ở `stages.ts`; luật chấm đợt ở `rules.ts`.
 * Sách trọn bộ (kind 'book') nằm trong thư mục `sach/` của kho riêng tư.
 */

export type GiftGroup = 'writing' | 'speaking' | 'vocab' | 'readlisten' | 'sat' | 'habit';

export type Gift = {
  id: string;
  /** Đường dẫn trong kho riêng `gifts` (sách trọn bộ nằm trong thư mục `sach/`). */
  file: string;
  /** 'doc' = bộ tài liệu ngắn; 'book' = sách trọn bộ. */
  kind: 'doc' | 'book';
  group: GiftGroup;
  title: { vi: string; en: string };
  blurb: { vi: string; en: string };
};

export const GIFT_BUCKET = 'gifts';

/** Tên file khi tải về (bỏ thư mục). */
export function giftDownloadName(gift: Gift): string {
  return gift.file.split('/').pop() ?? gift.file;
}

/** Đường dẫn ảnh bìa nhỏ trong `public/gifts/covers/`. */
export function giftCoverPath(gift: Gift): string {
  return `/gifts/covers/${gift.file.replace(/\//g, '-').replace(/\.pdf$/, '.webp')}`;
}

const doc = (id: string, file: string, group: GiftGroup, title: Gift['title'], blurb: Gift['blurb']): Gift => ({ id, file, kind: 'doc', group, title, blurb });
const book = (id: string, file: string, group: GiftGroup, title: Gift['title'], blurb: Gift['blurb']): Gift => ({ id, file: `sach/${file}`, kind: 'book', group, title, blurb });

export const GIFTS: readonly Gift[] = [
  doc('y-tuong-task2', '01-Y-Tuong-Tu-Vung-Writing-Task-2.pdf', 'writing',
    { vi: 'Ý tưởng & từ vựng Writing Task 2', en: 'Writing Task 2 ideas & vocabulary' },
    { vi: '26 chủ đề, bản đồ ý, phản biện, 60 ví dụ đời thường.', en: '26 topics, idea maps, counter-arguments, 60 everyday examples.' }),
  doc('dong-luc-30-ngay', '16-Ebook-Dong-Luc-30-Ngay-Hoc-IELTS.pdf', 'habit',
    { vi: 'Ebook động lực: 30 ngày học IELTS', en: 'Motivation ebook: 30 days of IELTS' },
    { vi: 'Mỗi ngày một việc nhỏ, cách vượt lúc nản, nhật ký và bảng theo dõi.', en: 'One small task a day, ways through slumps, a journal and a tracker.' }),
  doc('tu-vung-speaking', '07-Tu-Vung-Speaking-Theo-Chu-De.pdf', 'vocab',
    { vi: 'Từ vựng Speaking theo chủ đề', en: 'Speaking vocabulary by topic' },
    { vi: '24 chủ đề, 132 idiom, 50 phrasal verb.', en: '24 topics, 132 idioms, 50 phrasal verbs.' }),
  doc('15-minute-english', '14-15-Minute-English-60-Bai-Doc-Ngan.pdf', 'readlisten',
    { vi: '15-Minute English: 60 bài đọc ngắn', en: '15-Minute English: 60 short readings' },
    { vi: 'Mỗi ngày một bài đọc, 10 từ cần nhớ và 3 câu hỏi kiểm tra.', en: 'A reading a day with 10 key words and 3 check questions.' }),
  doc('speaking-part1', '04-Speaking-Part-1-Band-9.pdf', 'speaking',
    { vi: 'Speaking Part 1', en: 'Speaking Part 1' },
    { vi: '28 chủ đề, 112 câu trả lời mẫu, lịch luyện 14 ngày.', en: '28 topics, 112 model answers, a 14-day plan.' }),
  doc('tu-vung-reading-listening', '15-Tu-Vung-Reading-Listening-30-Chu-De.pdf', 'readlisten',
    { vi: 'Từ vựng Reading & Listening', en: 'Reading & Listening vocabulary' },
    { vi: '30 chủ đề, đồng nghĩa để paraphrase, từ dễ nghe nhầm, quiz có đáp án.', en: '30 topics, paraphrase synonyms, easily misheard words, quizzes with answers.' }),
  doc('mau-task2', '02-Bai-Mau-Writing-Task-2-Band-9.pdf', 'writing',
    { vi: '16 bài mẫu Task 2 Band 9', en: '16 Task 2 model essays (Band 9)' },
    { vi: 'Dịch song ngữ, phân tích đề, chữa bài từ Band 6 lên 9.', en: 'Bilingual, prompt analysis, Band 6 to 9 rewrites.' }),
  doc('ngan-hang-y-tuong', '13-Ngan-Hang-Y-Tuong-Tu-Vung-40-Chu-De.pdf', 'writing',
    { vi: 'Ngân hàng ý tưởng & từ vựng 40 chủ đề', en: 'Idea & vocabulary bank: 40 topics' },
    { vi: 'Ý hai phía, cụm từ ăn điểm và câu mẫu cho 40 chủ đề Task 2.', en: 'Both-sides ideas, high-scoring phrases and model sentences for 40 Task 2 topics.' }),
  doc('mau-task1', '03-Bai-Mau-Writing-Task-1-Band-8-9.pdf', 'writing',
    { vi: '11 bài mẫu Task 1 Band 8–9', en: '11 Task 1 model reports (Band 8–9)' },
    { vi: 'Biểu đồ, bản đồ, quy trình; 50 mẫu câu số liệu.', en: 'Charts, maps, processes; 50 data sentence patterns.' }),
  doc('tuyen-tap-40-task2', '11-Tuyen-Tap-40-Bai-Mau-Task-2-Song-Ngu.pdf', 'writing',
    { vi: 'Tuyển tập 40 bài mẫu Task 2 song ngữ', en: '40 Task 2 model essays, bilingual' },
    { vi: 'Anh bên trái, Việt bên phải, cụm hay tô xanh; đủ 5 dạng đề.', en: 'English left, Vietnamese right, key phrases highlighted; all 5 question types.' }),
  doc('speaking-part2', '05-Speaking-Part-2-Cue-Card-Band-9.pdf', 'speaking',
    { vi: 'Speaking Part 2: 22 cue card', en: 'Speaking Part 2: 22 cue cards' },
    { vi: 'Dàn ý, bài nói mẫu, bản nói 1 phút, kế hoạch 14 ngày.', en: 'Outlines, model talks, one-minute versions, a 14-day plan.' }),
  doc('tu-vung-writing', '08-Tu-Vung-Writing-Collocation.pdf', 'vocab',
    { vi: 'Từ vựng Writing: 22 chủ đề', en: 'Writing vocabulary: 22 topics' },
    { vi: '396 collocation, 100 động từ học thuật, danh hoá.', en: '396 collocations, 100 academic verbs, nominalisation.' }),
  doc('tuyen-tap-24-task1', '12-Tuyen-Tap-24-Bai-Mau-Task-1-Cot-Tu-Vung.pdf', 'writing',
    { vi: 'Tuyển tập 24 bài mẫu Task 1', en: '24 Task 1 model reports' },
    { vi: 'Mỗi bài có biểu đồ, bài mẫu và cột từ vựng ngay bên phải.', en: 'Each has a chart, a model answer and a vocabulary column beside it.' }),
  book('sach-tu-vung-20-unit', '03-IELTS-Tu-vung-20-Unit.pdf', 'vocab',
    { vi: 'Sách: IELTS Từ vựng 20 unit', en: 'Book: IELTS vocabulary, 20 units' },
    { vi: 'Khoảng 1.000 mục từ theo chủ đề, bài tập từng unit, ôn theo tuần.', en: 'About 1,000 entries by topic, exercises for each unit, weekly reviews.' }),
  doc('speaking-part3', '06-Speaking-Part-3-Band-9.pdf', 'speaking',
    { vi: 'Speaking Part 3: 20 chủ đề', en: 'Speaking Part 3: 20 topics' },
    { vi: '8 loại câu hỏi, khung PEEL, 40 cụm lập luận.', en: '8 question types, the PEEL frame, 40 reasoning phrases.' }),
  doc('paraphrase', '09-Paraphrase-Nang-Cap-Cau.pdf', 'writing',
    { vi: 'Paraphrase & nâng cấp câu', en: 'Paraphrase & sentence upgrades' },
    { vi: '344 cặp câu, 14 đoạn paraphrase cả đoạn, 60 đề bài.', en: '344 sentence pairs, 14 full paragraphs, 60 prompts.' }),
  book('sach-writing-task1', '04-IELTS-Writing-Task-1.pdf', 'writing',
    { vi: 'Sách: IELTS Writing Task 1 (45 ngày)', en: 'Book: IELTS Writing Task 1 (45 days)' },
    { vi: 'Bảy dạng đề, khung bốn đoạn, 68 bài tập và 15 đề luyện có bài mẫu Band 8.', en: 'Seven question types, a four-paragraph frame, 68 exercises and 15 practice tasks with Band 8 models.' }),
  book('sach-writing-task2', '05-IELTS-Writing-Task-2.pdf', 'writing',
    { vi: 'Sách: IELTS Writing Task 2 (60 ngày)', en: 'Book: IELTS Writing Task 2 (60 days)' },
    { vi: 'Năm dạng đề, ngân hàng ý tưởng, bài mẫu Band 8, lộ trình 60 ngày.', en: 'Five question types, an idea bank, Band 8 models, a 60-day plan.' }),
  doc('cam-nang-khung', '10-Cam-Nang-Khung-5-Dang-De-Task-2.pdf', 'writing',
    { vi: 'Cẩm nang khung 5 dạng đề Task 2', en: 'Task 2 frames for all 5 question types' },
    { vi: '15 bài hoàn chỉnh, 30 dàn ý, kế hoạch luyện 30 ngày.', en: '15 full essays, 30 outlines, a 30-day plan.' }),
  book('sach-speaking', '06-IELTS-Speaking.pdf', 'speaking',
    { vi: 'Sách: IELTS Speaking (60 ngày)', en: 'Book: IELTS Speaking (60 days)' },
    { vi: 'Part 1, 2, 3, mỗi câu mẫu ba mức điểm; nâng Fluency và Grammar.', en: 'Parts 1, 2 and 3 with three score levels per answer; raising Fluency and Grammar.' }),
  book('sach-reading', '01-IELTS-Reading-Duong-toi-7.5.pdf', 'readlisten',
    { vi: 'Sách: IELTS Reading, đường tới 7.5+', en: 'Book: IELTS Reading, the road to 7.5+' },
    { vi: 'Mười một dạng câu hỏi, skimming và scanning, đề luyện có giải chi tiết.', en: 'Eleven question types, skimming and scanning, practice tests with full explanations.' }),
  book('sach-doc-song-ngu', '11-Doc-song-ngu-Anh-Viet.pdf', 'readlisten',
    { vi: 'Sách: Đọc song ngữ Anh – Việt', en: 'Book: English–Vietnamese bilingual reader' },
    { vi: '34 bài đọc khoa học thường thức, dịch song song, từ vựng cuối bài.', en: '34 general-science readings with parallel translation and word lists.' }),
  book('sach-listening', '02-IELTS-Listening.pdf', 'readlisten',
    { vi: 'Sách: IELTS Listening (từ vựng, mẫu câu, bẫy đề)', en: 'Book: IELTS Listening (vocabulary, patterns, traps)' },
    { vi: 'Luật viết đáp án, từ vựng bốn phần thi, lộ trình 12 tuần, 8 bộ đề có transcript.', en: 'Answer-writing rules, vocabulary for all four parts, a 12-week plan, 8 test sets with transcripts.' }),
  book('sach-sat-math-20-tuan', '07-SAT-Math-20-tuan.pdf', 'sat',
    { vi: 'Sách: SAT Math, 20 tuần', en: 'Book: SAT Math, 20 weeks' },
    { vi: 'Nền toán, từ vựng toán tiếng Anh, bốn domain theo tỉ trọng đề thật.', en: 'Math foundations, math vocabulary in English, four domains weighted like the real test.' }),
  book('sach-sat-rw-16-tuan', '09-SAT-Reading-Writing-16-tuan.pdf', 'sat',
    { vi: 'Sách: SAT Reading & Writing, 16 tuần', en: 'Book: SAT Reading & Writing, 16 weeks' },
    { vi: 'Mười một dạng câu hỏi, từ vựng và paraphrase, đề luyện có giải chi tiết.', en: 'Eleven question types, vocabulary and paraphrase, practice sets with full solutions.' }),
  book('sach-sat-math-30-unit', '08-SAT-Math-30-Unit-luyen-tap.pdf', 'sat',
    { vi: 'Sách: SAT Math 30 unit luyện tập', en: 'Book: SAT Math, 30 practice units' },
    { vi: '1.050 câu có lời giải, mỗi unit 35 câu theo từng chủ đề.', en: '1,050 questions with solutions, 35 per unit by topic.' }),
  book('sach-sat-rw-16-unit', '10-SAT-RW-16-Unit-luyen-tap.pdf', 'sat',
    { vi: 'Sách: SAT Reading & Writing 16 unit luyện tập', en: 'Book: SAT Reading & Writing, 16 practice units' },
    { vi: '384 câu có lời giải, phủ đủ bốn domain.', en: '384 questions with solutions across all four domains.' }),
];

export function findGift(id: string | null | undefined): Gift | undefined {
  return GIFTS.find((g) => g.id === id);
}
