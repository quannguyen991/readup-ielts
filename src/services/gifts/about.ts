/**
 * Phần mô tả chi tiết cho từng quà trong Tủ quà (hiện trên trang chi tiết quà).
 * Số liệu lấy từ chính các PDF trong band9-qua-tang (bìa, mục lục, trang đầu mỗi chương);
 * `pages` là số trang thật của PDF. Đổi PDF thì phải cập nhật lại file này.
 */

export type Pair = { vi: string; en: string };
export type GiftAbout = {
  /** Dành cho ai (trình độ, mục tiêu band/điểm), 1-2 câu. */
  who: Pair;
  /** Bên trong có gì: 4-6 ý ngắn, mỗi ý một dòng (số chủ đề/bài/bài tập, đúng với PDF). */
  inside: Pair[];
  /** Cách học gợi ý, 1-2 câu (ví dụ "15 phút mỗi ngày trong 4 tuần"). */
  how: Pair;
  /** Số trang thật của PDF. */
  pages: number;
};

export const GIFT_ABOUT: Record<string, GiftAbout> = {
  'y-tuong-task2': {
    who: {
      vi: 'Bạn hay bí ý khi viết Task 2 hoặc ý còn chung chung, thiếu ví dụ.',
      en: 'For writers who run out of ideas in Task 2, or whose ideas stay vague and lack examples.',
    },
    inside: [
      { vi: '26 chủ đề thường gặp, chia thành 3 nhóm', en: '26 common topics in 3 groups' },
      { vi: '260 ý kèm ví dụ và bản dịch, có cả hai phía', en: '260 ideas with examples and translations, both sides' },
      { vi: '78 câu thesis mẫu', en: '78 model thesis statements' },
      { vi: 'Bản đồ ý, phản biện và hai đoạn mẫu cho mỗi chủ đề', en: 'An idea map, counter-arguments and two sample paragraphs per topic' },
      { vi: 'Bài điền từ có đáp án, mẹo tránh ý sáo rỗng', en: 'Gap-fill with answers, tips for avoiding clichéd ideas' },
    ],
    how: {
      vi: 'Mỗi ngày một chủ đề (khoảng 3 trang), rồi viết lại một đoạn bằng ví dụ của chính bạn.',
      en: 'One topic a day (about 3 pages), then rewrite one paragraph with your own example.',
    },
    pages: 82,
  },

  'dong-luc-30-ngay': {
    who: {
      vi: 'Bạn muốn xây thói quen học IELTS đều đặn, hay bỏ giữa chừng khi nản.',
      en: 'For anyone who wants a steady IELTS habit and tends to drop off when motivation dips.',
    },
    inside: [
      { vi: '30 ngày, mỗi ngày 10–20 phút, chia 4 tuần', en: '30 days, 10–20 minutes each, over 4 weeks' },
      { vi: 'Mỗi trang ngày: việc nhỏ, lời nhắn, câu tiếng Anh, nhật ký', en: 'Each day page: a small task, a note, an English line, a journal' },
      { vi: 'Cách đặt mục tiêu band vừa sức, 5 lý do hay nản', en: 'Setting a realistic band goal, 5 common reasons for slumps' },
      { vi: 'Bảng theo dõi và trang cam kết', en: 'A tracker and a commitment page' },
      { vi: 'Thư gửi bản thân ở cuối cuốn', en: 'A letter to yourself at the end' },
    ],
    how: {
      vi: 'In ra hoặc chép vào sổ, làm đúng một trang mỗi ngày. Ngày bận chỉ làm một phần vẫn tính.',
      en: 'Print it or copy into a notebook and do one page a day. A partial day still counts.',
    },
    pages: 49,
  },

  'tu-vung-speaking': {
    who: {
      vi: 'Bạn muốn nói tự nhiên hơn thay vì dùng từ đơn giản lặp lại, mục tiêu khoảng Band 6.5 trở lên.',
      en: 'For learners who want to sound more natural instead of repeating simple words, aiming for about Band 6.5+.',
    },
    inside: [
      { vi: '24 chủ đề đời sống, mỗi chủ đề 12 cụm tự nhiên', en: '24 everyday topics, 12 natural phrases each' },
      { vi: 'Khung câu, hai phía và đoạn nói mẫu 60 giây có dịch', en: 'Sentence frames, both sides and a translated 60-second model' },
      { vi: 'Quiz có đáp án cuối mỗi chủ đề', en: 'A quiz with answers for each topic' },
      { vi: '132 idiom có ví dụ, 50 phrasal verb chia 5 nhóm', en: '132 idioms with examples, 50 phrasal verbs in 5 groups' },
      { vi: 'Quiz tổng ôn 24 câu, thử thách nói và lịch ôn', en: 'A 24-question review quiz, speaking challenge and review schedule' },
    ],
    how: {
      vi: 'Mỗi chủ đề: đọc to đoạn mẫu, chọn 5 cụm hợp với bạn, nói lại 60 giây không nhìn giấy.',
      en: 'For each topic: read the model aloud, pick 5 phrases that suit you, then retell it in 60 seconds without notes.',
    },
    pages: 79,
  },

  '15-minute-english': {
    who: {
      vi: 'Bạn muốn đọc tiếng Anh đều mỗi ngày, từ mức B1 lên dần tới C1.',
      en: 'For learners who want to read English daily, moving gradually from B1 up to C1.',
    },
    inside: [
      { vi: '60 bài đọc ngắn trong 12 tuần, mỗi tuần 5 bài', en: '60 short readings over 12 weeks, 5 per week' },
      { vi: 'Mỗi bài có 10 từ cần nhớ kèm nghĩa và ví dụ (600 từ)', en: '10 key words per reading with meanings and examples (600 words)' },
      { vi: '3 câu hỏi kiểm tra mỗi bài, có đáp án', en: '3 check questions per reading, with answers' },
      { vi: '12 trang ôn tuần có đáp án', en: '12 weekly review pages with answers' },
      { vi: 'Chủ đề đời sống, khoa học, xã hội; độ khó tăng dần', en: 'Everyday, science and society topics; difficulty rises gradually' },
    ],
    how: {
      vi: '15 phút mỗi ngày: đọc lướt, đọc kỹ, học 10 từ, trả lời 3 câu, đọc to. Thứ Bảy làm trang ôn.',
      en: '15 minutes a day: skim, read closely, learn 10 words, answer 3 questions, read aloud. Review page on Saturday.',
    },
    pages: 87,
  },

  'speaking-part1': {
    who: {
      vi: 'Bạn trả lời Part 1 còn ngắn, ngập ngừng, muốn nói dài và tự nhiên hơn.',
      en: 'For test takers whose Part 1 answers are short or hesitant and who want to sound fuller and more natural.',
    },
    inside: [
      { vi: '28 chủ đề thường gặp, chia 3 nhóm', en: '28 common topics in 3 groups' },
      { vi: '112 câu hỏi, mỗi câu có bản Band 6 đặt cạnh bản Band 9', en: '112 questions, each with a Band 6 and a Band 9 answer side by side' },
      { vi: 'Công thức trả lời 3 nhịp và 20 câu nối khẩu ngữ', en: 'A 3-beat answer formula and 20 spoken connectors' },
      { vi: '60 câu nối, lỗi hay gặp và cách xử lý câu hỏi lạ', en: '60 connecting phrases, common mistakes and handling odd questions' },
      { vi: 'Lịch luyện 14 ngày', en: 'A 14-day practice plan' },
    ],
    how: {
      vi: 'Làm 2 chủ đề mỗi ngày trong 14 ngày: đọc mẫu, tự ghi âm, so lại với bản Band 9.',
      en: 'Two topics a day for 14 days: read the model, record yourself, then compare with the Band 9 version.',
    },
    pages: 79,
  },

  'tu-vung-reading-listening': {
    who: {
      vi: 'Bạn học Reading và Listening, hay bị đề nói lại ý bằng từ khác hoặc nghe nhầm từ.',
      en: 'For Reading and Listening learners who get caught out when the question rewords the passage or a word is misheard.',
    },
    inside: [
      { vi: '30 chủ đề: xã hội, tự nhiên – khoa học, sức khoẻ – văn hoá', en: '30 topics: society, nature and science, health and culture' },
      { vi: 'Đồng nghĩa theo cách đề hay diễn đạt lại', en: 'Synonyms in the way questions tend to reword the text' },
      { vi: 'Từ dễ nghe nhầm, nhầm số và chữ cái', en: 'Easily misheard words, numbers and letters' },
      { vi: 'Chương kỹ thuật: paraphrase trong Reading, tín hiệu chuyển ý trong Listening', en: 'Technique chapters: paraphrase in Reading, signal words in Listening' },
      { vi: 'Quiz kèm đáp án sau mỗi chủ đề', en: 'A quiz with answers after each topic' },
    ],
    how: {
      vi: 'Đọc hai chương kỹ thuật trước, rồi mỗi ngày một chủ đề và làm quiz ngay để kiểm lại.',
      en: 'Read the two technique chapters first, then one topic a day with the quiz straight after.',
    },
    pages: 72,
  },

  'mau-task2': {
    who: {
      vi: 'Bạn muốn xem một bài Task 2 điểm cao được dựng ra sao, đang ở khoảng Band 6 và muốn lên cao hơn.',
      en: 'For writers who want to see how a high-scoring Task 2 is built, currently around Band 6 and aiming higher.',
    },
    inside: [
      { vi: '16 bài mẫu đủ 5 dạng đề, mỗi bài khoảng 250–290 từ', en: '16 model essays across all 5 question types, about 250–290 words each' },
      { vi: 'Phân tích đề, từ khoá, bẫy và dàn ý 4 bước', en: 'Prompt analysis, keywords, traps and a 4-step outline' },
      { vi: 'Bản dịch tiếng Việt từng đoạn, từ hay in đậm', en: 'Paragraph-by-paragraph Vietnamese translation, key words in bold' },
      { vi: '128 cụm từ hay, nhận xét theo 4 tiêu chí chấm', en: '128 useful phrases, feedback on the 4 scoring criteria' },
      { vi: 'Bài viết lại câu từ Band 6 lên 9 và một đề tự luyện mỗi bài', en: 'Band 6 to 9 sentence rewrites and one practice prompt per essay' },
    ],
    how: {
      vi: 'Mỗi bài: tự lập dàn ý trước, đọc mẫu, chép cụm, rồi viết đề tự luyện trong 40 phút.',
      en: 'For each essay: outline first, read the model, copy the phrases, then write the practice prompt in 40 minutes.',
    },
    pages: 85,
  },

  'ngan-hang-y-tuong': {
    who: {
      vi: 'Bạn cần tra nhanh ý và từ vựng trước khi viết Task 2, hoặc đã học hết bộ 26 chủ đề và cần thêm chủ đề mới.',
      en: 'For anyone who needs quick ideas and vocabulary before a Task 2 essay, or who finished the 26-topic set and wants more.',
    },
    inside: [
      { vi: '40 chủ đề Task 2 chia 5 nhóm, không trùng bộ 26 chủ đề', en: '40 Task 2 topics in 5 groups, no overlap with the 26-topic set' },
      { vi: '320 ý hai phía, có ví dụ', en: '320 two-sided ideas with examples' },
      { vi: '480 cụm từ có nghĩa, mỗi chủ đề 12 cụm', en: '480 phrases with meanings, 12 per topic' },
      { vi: 'Hai câu mẫu band cao cho mỗi chủ đề', en: 'Two high-band model sentences per topic' },
      { vi: 'Ô cảnh báo một lỗi ý hay gặp ở từng chủ đề', en: 'A warning box on one common idea mistake per topic' },
    ],
    how: {
      vi: 'Dùng như sổ tra: gặp đề thì mở chủ đề, chọn 2 ý mạnh nhất và 4 cụm, đừng nhét cả bảng vào bài.',
      en: 'Use it as a lookup: open the topic, pick the 2 strongest ideas and 4 phrases, and do not cram the whole table in.',
    },
    pages: 88,
  },

  'mau-task1': {
    who: {
      vi: 'Bạn mới làm quen Task 1 hoặc hay quên overview, muốn thấy bài mẫu cho từng dạng hình.',
      en: 'For learners new to Task 1 or who keep forgetting the overview, and want a model for each visual type.',
    },
    inside: [
      { vi: '11 bài mẫu: 7 biểu đồ và bảng, 2 quy trình, 2 bản đồ', en: '11 models: 7 charts and tables, 2 processes, 2 maps' },
      { vi: 'Nền tảng: 4 tiêu chí chấm, khung bốn đoạn, paraphrase mở bài', en: 'Basics: the 4 criteria, the four-paragraph frame, paraphrasing the intro' },
      { vi: 'Mỗi bài có đọc hình, dàn ý, bài mẫu dịch, từ vựng và đề tự luyện', en: 'Each model: chart reading, outline, translated answer, vocabulary, practice task' },
      { vi: '3 bài học sinh có lỗi kèm phần chữa', en: '3 student answers with errors, plus corrections' },
      { vi: '50 mẫu câu số liệu và 4 đề viết đủ', en: '50 data sentence patterns and 4 full writing tasks' },
    ],
    how: {
      vi: 'Mỗi ngày một bài trong khoảng 20 phút. Số liệu trong sách là số minh hoạ, không phải thống kê thật.',
      en: 'One model a day, about 20 minutes. The figures are made-up illustrations, not real statistics.',
    },
    pages: 84,
  },

  'tuyen-tap-40-task2': {
    who: {
      vi: 'Bạn muốn đọc nhiều bài mẫu Task 2 và cần bản dịch bên cạnh để hiểu chắc cách triển khai.',
      en: 'For learners who want many Task 2 models with a translation alongside to see exactly how each is developed.',
    },
    inside: [
      { vi: '40 bài mẫu 250–280 từ, mỗi dạng đề 8 bài', en: '40 model essays of 250–280 words, 8 for each question type' },
      { vi: 'Tiếng Anh bên trái, tiếng Việt bên phải, cụm hay tô xanh', en: 'English on the left, Vietnamese on the right, key phrases in blue' },
      { vi: '320 cụm từ có nghĩa, mỗi bài một bảng cụm', en: '320 phrases with meanings, one table per essay' },
      { vi: 'Nhận xét ngắn sau mỗi bài', en: 'A short comment after each essay' },
      { vi: 'Mục lục theo dạng đề, có vùng kẻ dòng viết lại mở bài', en: 'Contents by question type, with lined space to rewrite the intro' },
    ],
    how: {
      vi: 'Đọc đề và tự lập dàn ý trước, rồi đọc cột Anh, đối chiếu cột Việt, chép 3–4 cụm vào sổ.',
      en: 'Outline from the prompt first, then read the English column, check the Vietnamese, and copy 3–4 phrases.',
    },
    pages: 99,
  },

  'speaking-part2': {
    who: {
      vi: 'Bạn khó giữ mạch nói đủ 2 phút ở Part 2, hay bí ý giữa chừng.',
      en: 'For speakers who struggle to keep going for two minutes in Part 2 or run dry halfway.',
    },
    inside: [
      { vi: '22 cue card hay ra, chia hai nhóm', en: '22 frequently seen cue cards in two groups' },
      { vi: 'Mỗi card: dàn ý 4 ý, bài mẫu 2 phút, bản nói 1 phút', en: 'Each card: a 4-point outline, a 2-minute model, a 1-minute version' },
      { vi: 'Thẻ từ có câu ví dụ (132 cụm) và bài tập điền cụm', en: 'Word cards with example sentences (132 phrases) and phrase gap-fills' },
      { vi: 'Câu hỏi Part 3 nối tiếp từng card', en: 'Follow-up Part 3 questions for each card' },
      { vi: 'Chương cách làm bài: 1 phút chuẩn bị, 6 lối thoát khi bí ý', en: 'A technique section: the 1-minute prep and 6 ways out when stuck' },
    ],
    how: {
      vi: 'Mỗi ngày một card: ghi 4 ý trong 1 phút, nói 2 phút, ghi âm rồi so với bài mẫu. Có kế hoạch 14 ngày.',
      en: 'One card a day: note 4 points in 1 minute, speak for 2, record and compare with the model. A 14-day plan is included.',
    },
    pages: 87,
  },

  'tu-vung-writing': {
    who: {
      vi: 'Bạn muốn nâng Lexical Resource trong Writing bằng collocation thay vì từ rời, khoảng Band 6 lên 7+.',
      en: 'For learners raising Writing vocabulary through collocations instead of single words, roughly Band 6 to 7+.',
    },
    inside: [
      { vi: '22 chủ đề, mỗi chủ đề 18 collocation có ví dụ (396 cụm)', en: '22 topics, 18 collocations each with examples (396 phrases)' },
      { vi: 'Mỗi chủ đề có 6 từ nối, nâng cấp từ và 3 đoạn mẫu có dịch', en: 'Per topic: 6 linkers, word upgrades and 3 translated sample paragraphs' },
      { vi: 'Bài tự kiểm tra có đáp án và lỗi hay gặp', en: 'A self-check with answers and common mistakes' },
      { vi: '100 động từ học thuật chia 10 nhóm chức năng', en: '100 academic verbs in 10 functional groups' },
      { vi: '40 cặp câu danh hoá và từ nối theo 8 nhóm chức năng', en: '40 nominalisation pairs and linkers in 8 functional groups' },
    ],
    how: {
      vi: '6 cụm mỗi ngày, khoảng 15 phút, hết một vòng trong chừng 10 tuần. Mỗi cụm đặt một câu của riêng bạn.',
      en: '6 phrases a day, about 15 minutes, one full pass in around 10 weeks. Write your own sentence for each phrase.',
    },
    pages: 88,
  },

  'tuyen-tap-24-task1': {
    who: {
      vi: 'Bạn muốn xem nhiều bài Task 1 cho đủ 6 dạng hình và học từ vựng ngay trong bài.',
      en: 'For learners who want many Task 1 models across all 6 visual types, with vocabulary learned in place.',
    },
    inside: [
      { vi: '24 bài: 5 đường, 5 cột, 4 tròn, 4 bảng, 3 quy trình, 3 bản đồ', en: '24 reports: 5 line, 5 bar, 4 pie, 4 table, 3 process, 3 map' },
      { vi: 'Biểu đồ vẽ sẵn, bài mẫu 4 đoạn, overview tách rõ', en: 'A drawn chart, a four-paragraph answer, a clearly separate overview' },
      { vi: 'Cột từ vựng ghi nghĩa ngay bên phải bài (201 cụm)', en: 'A vocabulary column right beside the text (201 phrases)' },
      { vi: 'Ba câu điền cụm có đáp án và một lỗi hay gặp mỗi bài', en: 'Three phrase gap-fills with answers and one common error per report' },
      { vi: 'Vùng kẻ dòng để tự viết lại overview', en: 'Lined space to rewrite the overview yourself' },
    ],
    how: {
      vi: 'Xem hình, đọc mẫu, điền cụm rồi tự viết lại overview. Mỗi bài khoảng 20 phút. Số liệu là minh hoạ.',
      en: 'Study the visual, read the model, fill the phrases, then rewrite the overview. About 20 minutes each; data is illustrative.',
    },
    pages: 81,
  },

  'sach-tu-vung-20-unit': {
    who: {
      vi: 'Bạn xây vốn từ cho IELTS theo chủ đề và muốn học có bài tập, có đáp án.',
      en: 'For learners building IELTS vocabulary by topic who want exercises and answers built in.',
    },
    inside: [
      { vi: '20 unit chủ đề, mỗi unit khoảng 50 từ kèm đồng nghĩa và cụm đi cùng', en: '20 topic units of about 50 words each, with synonyms and collocations' },
      { vi: '6 phần luyện mỗi unit: nối nghĩa, điền từ, dạng từ, cụm từ, bài đọc, 30 câu trắc nghiệm', en: '6 parts per unit: matching, gap-fill, word forms, phrases, reading, 30 MCQs' },
      { vi: 'Đáp án đặt ngay cuối mỗi unit', en: 'Answers at the end of each unit' },
      { vi: '4 trang ôn tuần, sau mỗi 5 unit', en: '4 weekly review sections, one after every 5 units' },
      { vi: 'Bảng giờ học gợi ý cho một unit', en: 'A suggested hour-long schedule for each unit' },
    ],
    how: {
      vi: 'Một unit mỗi ngày trong khoảng 60 phút, hết 20 ngày. Cuối phần trắc nghiệm ghi lại số câu đúng để so lần sau.',
      en: 'One unit a day, about 60 minutes, 20 days in all. Note your multiple-choice score to compare next time.',
    },
    pages: 382,
  },

  'speaking-part3': {
    who: {
      vi: 'Bạn trả lời Part 3 còn chung chung hoặc lan man, muốn lập luận gọn và có chiều sâu.',
      en: 'For speakers whose Part 3 answers are vague or rambling and who want tighter, deeper reasoning.',
    },
    inside: [
      { vi: '20 chủ đề thảo luận, 100 câu hỏi', en: '20 discussion topics, 100 questions' },
      { vi: 'Khung PEEL: nêu ý, giải thích, ví dụ, nối lại', en: 'The PEEL frame: point, explain, example, link' },
      { vi: 'Mỗi câu có mẫu Band 8–9; mỗi chủ đề có bản mở rộng và câu hỏi đảo chiều', en: 'Band 8–9 answers; each topic has an extended version and a reverse question' },
      { vi: '8 loại câu hỏi, mỗi loại 3 mẫu có phân tích', en: '8 question types, 3 analysed models each' },
      { vi: '40 cụm lập luận, 6 câu câu giờ và bài tập tổng hợp', en: '40 reasoning phrases, 6 stalling phrases and review exercises' },
    ],
    how: {
      vi: 'Chọn một chủ đề, trả lời 5 câu theo PEEL trong 20–30 giây mỗi câu, ghi âm rồi so với mẫu.',
      en: 'Pick a topic and answer 5 questions with PEEL, 20–30 seconds each, then record and compare with the models.',
    },
    pages: 81,
  },

  paraphrase: {
    who: {
      vi: 'Bạn viết câu còn đơn điệu hoặc hay lặp từ trong đề, muốn nói lại một ý theo nhiều cách.',
      en: 'For writers whose sentences feel flat or repetitive and who want to restate one idea in several ways.',
    },
    inside: [
      { vi: '10 kỹ thuật paraphrase, mỗi kỹ thuật có giải thích, lỗi hay sai và bài tập', en: '10 paraphrasing techniques, each with an explanation, common errors and exercises' },
      { vi: '344 cặp câu trước – sau, từ Band 6 lên Band 8–9', en: '344 before-and-after pairs, Band 6 to Band 8–9' },
      { vi: '14 đoạn paraphrase cả đoạn có phân tích từng câu', en: '14 full-paragraph rewrites with sentence-by-sentence analysis' },
      { vi: '60 đề viết lại mở bài: 30 đề Task 2 và 30 đề Task 1', en: '60 intro rewrites: 30 Task 2 and 30 Task 1 prompts' },
      { vi: 'Bài tập có đáp án ngay dưới và tổng ôn 20 câu', en: 'Exercises with answers beneath and a 20-sentence review' },
    ],
    how: {
      vi: 'Mỗi ngày một kỹ thuật: che cột Band 8–9, tự viết lại cột Band 6, rồi so. Đáp án chỉ là một gợi ý.',
      en: 'One technique a day: cover the Band 8–9 column, rewrite the Band 6 one yourself, then compare. Answers are only suggestions.',
    },
    pages: 83,
  },

  'sach-writing-task1': {
    who: {
      vi: 'Bạn học Writing Task 1 từ đầu hoặc đang kẹt ở Band 5.5–6.0, có phần riêng cho mục tiêu 7.5+.',
      en: 'For learners starting Writing Task 1 or stuck around Band 5.5–6.0, with a separate section aiming at 7.5+.',
    },
    inside: [
      { vi: 'Nền tảng: tiêu chí chấm, khung 4 đoạn, 18 lỗi hay mắc', en: 'Foundations: scoring criteria, the 4-paragraph frame, 18 common errors' },
      { vi: 'Sáu kỹ năng lõi: overview, grouping, paraphrase, ngôn ngữ số liệu', en: 'Six core skills: overview, grouping, paraphrase, data language' },
      { vi: 'Bảy dạng đề: line, bar, pie, table, mixed, process, map', en: 'Seven task types: line, bar, pie, table, mixed, process, map' },
      { vi: '68 bài tập theo kỹ năng, đáp án ngay dưới; 15 đề luyện có bài mẫu Band 8', en: '68 skill exercises with answers beneath; 15 practice tasks with Band 8 models' },
      { vi: 'Lộ trình 45 ngày, phần 7.0 lên 7.5+, mẫu câu và phiếu tự chấm', en: 'A 45-day plan, a 7.0 to 7.5+ part, sentence patterns and self-marking sheets' },
    ],
    how: {
      vi: 'Theo lộ trình 45 ngày: khoảng một tuần cho mỗi nhóm dạng đề, cuối cùng tổng duyệt và thi thử.',
      en: 'Follow the 45-day plan: about a week per group of task types, then a final review and mock test.',
    },
    pages: 313,
  },

  'sach-writing-task2': {
    who: {
      vi: 'Bạn học Task 2 có hệ thống, từ nền tảng tới Band 7+, và muốn một lộ trình rõ ràng.',
      en: 'For learners tackling Task 2 systematically, from the basics to Band 7+, who want a clear path.',
    },
    inside: [
      { vi: 'Nền tảng: tiêu chí chấm, cấu trúc 4 đoạn, 20 lỗi hay mắc', en: 'Foundations: scoring criteria, the 4-paragraph structure, 20 common errors' },
      { vi: 'Sáu kỹ năng lõi: sinh ý, thesis, đoạn thân bài theo PEEL, ví dụ, ngữ pháp', en: 'Six core skills: idea generation, thesis, PEEL body paragraphs, examples, grammar' },
      { vi: 'Năm dạng đề, mỗi dạng một chương riêng', en: 'Five question types, one chapter each' },
      { vi: 'Ngân hàng ý tưởng 12 chủ đề lớn; 70 bài tập có đáp án', en: 'An idea bank of 12 big topics; 70 exercises with answers' },
      { vi: '20 đề luyện, trong đó 15 đề có bài mẫu Band 8; lộ trình 60 ngày', en: '20 practice tasks, 15 with Band 8 models; a 60-day plan' },
    ],
    how: {
      vi: 'Theo lộ trình 60 ngày (8 tuần học, 4 ngày cuối tổng duyệt). Mỗi bài viết tự chấm bằng phiếu 4 tiêu chí.',
      en: 'Follow the 60-day plan (8 study weeks, 4 closing days of review). Mark each essay with the 4-criteria sheet.',
    },
    pages: 260,
  },

  'cam-nang-khung': {
    who: {
      vi: 'Bạn chưa chắc nhận dạng đề và cách chia bài Task 2, cần khung điền sẵn để bắt đầu.',
      en: 'For writers unsure how to spot a Task 2 type and organise the answer, who want ready frames to start from.',
    },
    inside: [
      { vi: 'Cách nhận 5 dạng đề trong 30 giây, dàn ý 5 phút, chia giờ 40 phút', en: 'Spotting the 5 types in 30 seconds, a 5-minute outline, a 40-minute time plan' },
      { vi: 'Mỗi dạng: khung điền chỗ trống, bài tập và phần sửa lỗi', en: 'For each type: a fill-in frame, exercises and error fixes' },
      { vi: '15 bài hoàn chỉnh 250–280 từ và 30 dàn ý đề mới', en: '15 full essays of 250–280 words and 30 outlines for new prompts' },
      { vi: '60 câu mở, chuyển và kết dùng ngay, bảng từ nối', en: '60 ready opening, transition and closing sentences, plus linker tables' },
      { vi: 'Chiến lược band 6.5, 7, 7.5+; kế hoạch 30 ngày; phiếu chấm chéo', en: 'Strategies for Band 6.5, 7, 7.5+; a 30-day plan; a peer-marking sheet' },
    ],
    how: {
      vi: 'Học mỗi dạng đề vài ngày theo kế hoạch 30 ngày. Khung chỉ là xương sống, hãy thay bằng ý của bạn.',
      en: 'Spend a few days on each type in the 30-day plan. The frames are a skeleton; fill them with your own ideas.',
    },
    pages: 79,
  },

  'sach-speaking': {
    who: {
      vi: 'Bạn luyện Speaking từ khi còn khựng giữa câu đến mục tiêu 7.0+, cần đủ ba phần thi và lộ trình.',
      en: 'For learners working on Speaking from frequent stalling up to a 7.0+ target, needing all three parts and a plan.',
    },
    inside: [
      { vi: 'Nói trôi: câu giờ, tự sửa giữa chừng, nối mạch ý', en: 'Fluency: stalling phrases, self-correction, linking ideas' },
      { vi: 'Part 1: 20 bộ chủ đề với 80 câu trả lời mẫu', en: 'Part 1: 20 topic sets with 80 model answers' },
      { vi: 'Part 2: 30 cue card có bài nói mẫu đầy đủ', en: 'Part 2: 30 cue cards with full model talks' },
      { vi: 'Part 3: 60 câu hỏi có câu trả lời mẫu; thêm 10 chủ đề ngoài sách', en: 'Part 3: 60 questions with model answers; plus 10 extra topics' },
      { vi: '70 bài tập, 5 đề thi thử, lộ trình 60 ngày, phần 7.0 lên 7.5+', en: '70 exercises, 5 mock tests, a 60-day plan, a 7.0 to 7.5+ part' },
    ],
    how: {
      vi: 'Theo lộ trình 60 ngày, ghi âm và tự chấm mỗi buổi bằng phiếu ba tiêu chí cuối sách.',
      en: 'Follow the 60-day plan, recording and self-scoring each session with the three-criteria sheet at the back.',
    },
    pages: 349,
  },

  'sach-reading': {
    who: {
      vi: 'Bạn học Reading từ khoảng Band 4.0 lên 7.0, và muốn đẩy tiếp tới 7.5+.',
      en: 'For learners taking Reading from about Band 4.0 up to 7.0, with a final push towards 7.5+.',
    },
    inside: [
      { vi: 'Luật chơi, 7 nguyên nhân mắc kẹt ở 4.0 và cách tự chẩn đoán', en: 'The rules, 7 reasons for being stuck at 4.0 and how to self-diagnose' },
      { vi: 'Nền tảng: skim, scan, từ khoá, paraphrase, ngữ pháp để đọc nhanh', en: 'Foundations: skim, scan, keywords, paraphrase, grammar for fast reading' },
      { vi: '11 dạng câu hỏi, mỗi dạng một chương', en: '11 question types, one chapter each' },
      { vi: 'Từ vựng: 150 từ học thuật lõi, 12 chủ đề, 240 cặp paraphrase', en: 'Vocabulary: 150 core academic words, 12 topics, 240 paraphrase pairs' },
      { vi: '5 đề mô phỏng có giải chi tiết, 2 đề mức 7.5, lộ trình 16 tuần', en: '5 mock tests with full explanations, 2 Band 7.5 tests, a 16-week plan' },
    ],
    how: {
      vi: 'Theo lộ trình 16 tuần: 5 tuần xây nền, 6 tuần học 11 dạng câu hỏi, 5 tuần chạy đề.',
      en: 'Follow the 16-week plan: 5 weeks of foundations, 6 on the 11 question types, 5 on timed practice.',
    },
    pages: 483,
  },

  'sach-doc-song-ngu': {
    who: {
      vi: 'Bạn muốn đọc bài dài bằng tiếng Anh nhưng cần bản dịch để kiểm tra lại, mức khoảng trung cấp trở lên.',
      en: 'For learners who want to read longer English texts with a translation to check against, intermediate and above.',
    },
    inside: [
      { vi: '34 bài đọc khoa học thường thức, mỗi bài một chủ đề riêng', en: '34 general-interest science readings, each on its own topic' },
      { vi: 'Cột chú giải từ khó nằm ngay cạnh đoạn văn', en: 'A glossary column of hard words beside each paragraph' },
      { vi: '8 câu hỏi hiểu bài mỗi bài, và đồng hồ đọc để đo tốc độ', en: '8 comprehension questions per reading, plus a reading clock for speed' },
      { vi: 'Bản song ngữ đối chiếu từng đoạn, tiếng Anh trên, tiếng Việt dưới', en: 'A paragraph-by-paragraph bilingual version, English above, Vietnamese below' },
      { vi: 'Bảng từ vựng có phiên âm, cụm từ, ghi chú ngôn ngữ, bài tập và đáp án', en: 'Vocabulary tables with phonetics, phrases, language notes, exercises and answers' },
    ],
    how: {
      vi: 'Mỗi bài theo bảy khối đúng thứ tự: tự đọc và làm câu hỏi trước, chỉ xem bản dịch để đối chiếu sau.',
      en: 'Follow the seven blocks in order: read and answer on your own first, and use the translation only to check afterwards.',
    },
    pages: 623,
  },

  'sach-listening': {
    who: {
      vi: 'Bạn mất điểm Listening dù nghe được, do chính tả, bẫy đổi ý và paraphrase; mục tiêu tới 7.5+.',
      en: 'For learners who lose Listening marks despite following the audio, through spelling, change-of-mind traps and paraphrase; up to 7.5+.',
    },
    inside: [
      { vi: 'Luật viết đáp án, đánh vần, số, ngày giờ và 300 từ hay viết sai', en: 'Answer-writing rules, spelling, numbers, dates and 300 often-misspelt words' },
      { vi: 'Từ vựng cho cả bốn phần thi và 200 collocation, phrasal verb', en: 'Vocabulary for all four parts, plus 200 collocations and phrasal verbs' },
      { vi: '120 mẫu câu điều hướng, ngôn ngữ đổi ý, 300 cặp paraphrase', en: '120 signposting patterns, self-correction language, 300 paraphrase pairs' },
      { vi: 'Sáu nhóm dạng câu hỏi, mỗi nhóm có cách làm riêng', en: 'Six groups of question types, each with its own approach' },
      { vi: '8 bộ đề có transcript và giải thích từng câu; lộ trình 12 tuần', en: '8 test sets with transcripts and per-question explanations; a 12-week plan' },
    ],
    how: {
      vi: 'Theo lộ trình 12 tuần, 72 buổi; làm từng bộ đề rồi đối chiếu transcript và lời giải.',
      en: 'Follow the 12-week plan of 72 sessions; do each test set, then check the transcript and explanations.',
    },
    pages: 324,
  },

  'sach-sat-math-20-tuan': {
    who: {
      vi: 'Bạn học Digital SAT Math từ nền, kể cả khi mất gốc toán, và cần từ vựng toán bằng tiếng Anh.',
      en: 'For students starting Digital SAT Math from the ground up, even with weak math basics, who need math English.',
    },
    inside: [
      { vi: 'Phần nền toán: số, phân số, luỹ thừa, đại số, dịch đề thành phương trình', en: 'Math basics: numbers, fractions, powers, algebra, turning words into equations' },
      { vi: 'Format bài thi, Desmos, câu điền đáp án và bài test chẩn đoán 22 câu', en: 'Test format, Desmos, grid-in rules and a 22-question diagnostic' },
      { vi: 'Từ vựng toán: 70 từ lệnh, 200 thuật ngữ, 130 mẫu dịch, 40 bẫy ngôn ngữ', en: 'Math English: 70 command words, 200 terms, 130 translation patterns, 40 language traps' },
      { vi: 'Bốn domain theo tỉ trọng đề thật, tổng cộng 23 chương', en: 'Four domains weighted like the real test, 23 chapters in all' },
      { vi: 'Chiến thuật làm bài, các bộ luyện có giải chi tiết, lộ trình 20 tuần', en: 'Test tactics, practice sets with full solutions, a 20-week plan' },
    ],
    how: {
      vi: 'Theo lộ trình 20 tuần: 6 tuần dựng lại nền, 9 tuần học bốn domain, 5 tuần tăng tốc và chạy đề.',
      en: 'Follow the 20-week plan: 6 weeks rebuilding basics, 9 on the four domains, 5 on speed and timed sets.',
    },
    pages: 225,
  },

  'sach-sat-rw-16-tuan': {
    who: {
      vi: 'Bạn học SAT Reading & Writing và đang kẹt quanh 500–600 điểm, muốn một lộ trình có hệ thống.',
      en: 'For students on SAT Reading & Writing who are stuck around 500–600 and want a structured route.',
    },
    inside: [
      { vi: 'Luật chơi, cơ chế adaptive, 8 nguyên nhân kẹt điểm và bài test chẩn đoán', en: 'The rules, the adaptive mechanism, 8 reasons for stalling and a diagnostic test' },
      { vi: 'Nền tảng đọc: quy trình 5 bước, bản đồ từ nối, giọng tác giả, đoán nghĩa từ', en: 'Reading foundations: a 5-step method, a map of linkers, tone, guessing words' },
      { vi: '11 dạng câu hỏi, mỗi dạng một chương', en: '11 question types, one chapter each' },
      { vi: 'Từ vựng 3 tầng (300 + 220 + 180), 12 chủ đề, 320 cặp paraphrase', en: 'Three-tier vocabulary (300 + 220 + 180), 12 topics, 320 paraphrase pairs' },
      { vi: 'Các bộ luyện mô phỏng có giải chi tiết và lộ trình 16 tuần', en: 'Simulated practice sets with full explanations and a 16-week plan' },
    ],
    how: {
      vi: 'Theo lộ trình 16 tuần. Làm bộ luyện có bấm giờ, đánh dấu câu không chắc, sửa và làm lại sau 48 giờ.',
      en: 'Follow the 16-week plan. Do the sets timed, flag unsure answers, review, and redo mistakes after 48 hours.',
    },
    pages: 321,
  },

  'sach-sat-math-30-unit': {
    who: {
      vi: 'Bạn đã học lý thuyết SAT Math và cần luyện thật nhiều câu có lời giải để làm chắc từng chủ đề.',
      en: 'For students who have covered SAT Math theory and need lots of solved practice to firm up each topic.',
    },
    inside: [
      { vi: '30 unit chia theo bốn domain: Algebra, Advanced Math, Data, Geometry', en: '30 units across four domains: Algebra, Advanced Math, Data, Geometry' },
      { vi: '35 câu mỗi unit, tổng 1.050 câu, xếp xen kẽ các kiểu đề', en: '35 questions per unit, 1,050 in all, with question types mixed' },
      { vi: 'Hộp nhắc công thức đầu mỗi unit', en: 'A formula reminder box at the start of each unit' },
      { vi: 'Bảng đáp án nhanh rồi lời giải từng bước cho mọi câu', en: 'A quick answer key, then step-by-step solutions for every question' },
      { vi: 'Mục Chú ý nói vì sao câu đó dễ bẫy; bảng theo dõi 30 unit', en: 'A Note on why each question traps people; a 30-unit tracker' },
    ],
    how: {
      vi: 'Mỗi unit: bấm giờ 45 phút cho 35 câu, chấm, đọc lời giải câu sai, rồi làm lại câu sai sau 3 ngày.',
      en: 'For each unit: 45 minutes for 35 questions, mark, read solutions for misses, and redo them 3 days later.',
    },
    pages: 384,
  },

  'sach-sat-rw-16-unit': {
    who: {
      vi: 'Bạn muốn luyện nhiều câu SAT Reading & Writing có lời giải, nhất là phần ngữ pháp và dấu câu.',
      en: 'For students wanting plenty of solved SAT Reading & Writing practice, especially grammar and punctuation.',
    },
    inside: [
      { vi: '16 unit chia theo bốn domain của đề thật', en: '16 units across the four domains of the real test' },
      { vi: 'Standard English Conventions: 8 unit về dấu câu, hợp số, đại từ, thì', en: 'Standard English Conventions: 8 units on punctuation, agreement, pronouns, tense' },
      { vi: 'Expression of Ideas: 2 unit từ nối', en: 'Expression of Ideas: 2 units on transitions' },
      { vi: 'Craft and Structure, Information and Ideas: 6 unit đọc hiểu', en: 'Craft and Structure, Information and Ideas: 6 reading units' },
      { vi: '384 câu, mỗi câu có lời giải; bảng theo dõi 16 unit', en: '384 questions, each with a solution; a 16-unit tracker' },
    ],
    how: {
      vi: 'Học theo thứ tự trong sách: 8 unit luật trước để lấy điểm chắc, 6 unit đọc hiểu sau.',
      en: 'Work in the printed order: the 8 rule-based units first for solid points, the 6 reading units after.',
    },
    pages: 251,
  },
};
