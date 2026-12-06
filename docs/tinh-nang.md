# Band 9: tất cả tính năng

> Band 9 là ứng dụng web luyện **IELTS** và **SAT** bằng tiếng Việt, mở trong trình duyệt hoặc cài lên màn hình chính như một app. Ngoài hai kỳ thi này còn có từ vựng và ngữ pháp **tiếng Trung (HSK)** và **tiếng Nhật (JLPT)**. Có hai ngôn ngữ giao diện: Tiếng Việt và English.
> Tài liệu này liệt kê những gì ứng dụng làm được, theo từng mảng, kèm giới hạn của từng tính năng (gói nào dùng được, chỉ máy tính, còn đang hoàn thiện). Số liệu được đếm trực tiếp từ nội dung đang có trong mã nguồn. **Cập nhật 20/11/2026.**
> Chỗ nào ghi **ĐANG HOÀN THIỆN** là tính năng đã có nhưng chưa đầy đủ hoặc chưa mở cho mọi người; tài liệu không tính chúng như đã xong.
> **Khách (chưa đăng nhập)** dùng ngay: Từ vựng, Reading, Luyện câu, Writing (xem đề, viết bài), luyện theo dạng IELTS, SAT Math, SAT Reading & Writing, Du ngoạn và Du học; dữ liệu lưu trên máy. Đăng nhập để đồng bộ giữa các thiết bị và mở Listening, Speaking, Thi thử, Đọc báo song ngữ, Cộng đồng, lớp học, Thi thử SAT đầy đủ. Đấu 1–1, Đề của tuần, Xếp hạng, Đổi quà và Đọc theo VOA đang tạm mở cho khách (cờ `TEMP_OPEN_PREFIXES`). Nguồn: `src/lib/access/member-gate.ts`.

## Trang chủ, tài khoản, cài đặt
- **Trang giới thiệu.** Điểm vào đầu tiên. Có thẻ "Bạn đang học dở, tiếp tục học" cho người đã học, bốn chỉ số kho nội dung, các thẻ mảng học (Reading, Writing, SAT, Luyện câu, Sổ từ vựng, Lộ trình, Đọc báo song ngữ), ba bước mở đầu (chẩn đoán, lộ trình, thi thử), khối "Mời bạn, học miễn phí" và nút làm bài chẩn đoán.
- **Đăng nhập (tuỳ chọn).** Email và mật khẩu (tạo tài khoản xong học ngay, không cần xác nhận email), liên kết đăng nhập gửi qua email, Google, Facebook, và mã 6 số qua SMS. Nút nào hiện phụ thuộc cấu hình của hệ thống.
- **Cài đặt.**
  - Tài khoản: đổi tên hiển thị, đồng bộ ngay, đăng xuất, xoá tài khoản; hiện gói đang dùng và số ngày còn lại.
  - Âm thanh: bật/tắt hiệu ứng, thanh âm lượng, huấn luyện viên giọng nói, rung nhẹ khi chọn đáp án.
  - Nhắc học: thông báo lúc 20:00 những hôm còn từ cần ôn hoặc chuỗi ngày sắp đứt, kể cả khi đã đóng app; có email nhắc và nút "Gửi thử". Cần đăng nhập.
  - Nhắc học trong trình duyệt: chọn giờ, chỉ nhắc khi hôm đó chưa học, tải được tệp lịch .ics.
- **Đồng bộ nhiều thiết bị.** Dữ liệu gộp hai chiều, làm offline xong đồng bộ vẫn giữ. Gồm tiến độ Reading, SAT Math, SAT Verbal, sổ từ và ôn tập từ vựng, game, sao và quà đã đổi, Thành phố Tri thức, Du ngoạn, Lịch sử, Nói, Nghe, lộ trình học, đề của tuần, gói học và ngôn ngữ.
- **Tìm kiếm** (Ctrl/⌘+K). Gõ tên bài, chủ đề hoặc kỹ năng, không dấu cũng được; có mục "Tìm gần đây" và "Hay được tìm". Nút "Hỏi AI" chọn 3 đến 6 phần phù hợp trong app và nói lý do (cần đăng nhập, tính vào hạn mức AI).
- **Tra từ khi bôi đen.** Ở mọi nơi trong app: nghĩa, nghĩa trong câu, ví dụ, nghe phát âm và nút "Lưu vào sổ từ".
- **Hỏi nhanh.** Bong bóng hỏi đáp AI dùng ở mọi nơi trong app.
- **Cài như app** trên điện thoại hoặc máy tính, có lối tắt "Hôm nay" và "Ôn từ vựng". Không dùng được khi mất mạng.
- **Khuyến mãi cuối tháng 9** (30/9 đến 30/10/2026: 2.000 sao, 7 ngày dùng thử Pro, mùa sao nhân đôi có trần 150 điểm mỗi ngày) **đã kết thúc**. Có trang chuyển tiến độ từ tên cũ ReadUp sang Band 9.
- **Điều hướng.** Trên máy tính là thanh bên, thu gọn được, các trang phụ lồng dưới mục đang học; trên điện thoại là thanh tab dưới cùng trang "Tiện ích khác". Ở khu Luyện nói, phòng thi IELTS ẩn thanh bên và có nút Home.
- **Giao diện.** Nhiều bộ giao diện chọn được (vàng kim, pastel, pixel tím, cyber neon, Chiikawa); khu Hôm nay, Xếp hạng, Tiến độ, Lộ trình, IELTS/SAT và Luyện nói dùng khung neon pixel. Cỡ chữ phụ tối thiểu 13px.
- **Thông báo và Tủ quà.** Trang Thông báo; trang **Tủ quà** có 27 tài liệu PDF miễn phí (xem mục Tủ sách). Trang **Yêu cầu tính năng** để góp ý, phân loại "tính năng mới" hoặc "cải thiện".

## Hôm nay, lộ trình, tiến độ, hồ sơ lỗi
- **Trang "Hôm nay".** Bốn chỉ số (phút học so với mục tiêu, chuỗi ngày, band gần nhất, số thẻ từ tới hạn); khối "Hôm nay học gì" lấy từ lộ trình bạn lập và lớp học bạn tham gia; điểm SAT dự đoán; báo cáo cho phụ huynh; bài đọc gợi ý; tỉ lệ đúng theo dạng câu; sáu lối tắt "Mới trên Band 9" (Đề của tuần, Đấu 1–1, Đọc theo VOA, Vườn từ, Học từ bài bạn thích, Hồ sơ lỗi).
- **Bài chẩn đoán.** 19 câu, khoảng 30 phút, cho biết nên luyện kỹ năng nào trước.
- **Lộ trình của tôi.** Bạn chọn kỳ thi (IELTS và/hoặc SAT), band hoặc điểm hiện tại và mục tiêu, ngày thi, các ngày học trong tuần, số phút mỗi buổi, phần yếu cần thêm giờ.
  - Ngày thi phải cách hôm nay từ 2 tuần đến 2 năm; mỗi buổi tối thiểu 20 phút.
  - App xếp từng buổi thành các khối bài gắn đúng bài học; xem theo tuần, theo giai đoạn, theo giờ từng kỹ năng; cuối mỗi giai đoạn có "cửa kiểm tra".
  - Có lộ trình mẫu 60 tuần để xem nhanh, và lập lại được.
- **Lộ trình học theo trình độ.** 6 trình độ (IELTS 4.0–5.0, 5.5–6.5, 7.0+; SAT khoảng 1000, 1200, 1400+), mỗi trình độ 6 phần theo chủ đề, tổng **201 bước học** gồm từ vựng, đọc, đọc song ngữ, chép chính tả, dịch, viết, nói, bài học Math và Verbal, chương SAT. Không bài nào bị khoá; app gợi ý "Học tiếp" và báo khi hoàn thành một trình độ.
- **Tiến độ.** Mục tiêu band và quãng đường đã đi, tốc độ đọc, độ chính xác, chuỗi ngày, bản đồ điểm mạnh yếu theo từng dạng câu Reading (có nút "Luyện dạng yếu nhất"), số từ đã lưu, thống kê SAT Math và SAT Verbal.
- **Hồ sơ lỗi.** Gom các lỗi đã được gọi tên, tách theo SAT Math, SAT Verbal và Từ vựng. Mỗi lỗi có xu hướng (tăng, giảm, mới), số lần trong 7 ngày qua, ví dụ gần nhất và nút "Sửa ngay" dẫn tới bài sửa.
- **Sổ bằng chứng.** Thay vì chấm bằng phần trăm, app ghi từng lần quan sát và chỉ công nhận một kỹ năng khi bạn làm được ở một bài khác. Kỹ năng đã công nhận có thể bị gỡ nếu sau đó làm trượt. Mỗi kỹ năng cho xem lý do và bước tiếp theo. Có thể gửi sổ cho giáo viên bằng mã bạn tự đặt (không tên, không bài làm).
- **Chứng chỉ ký số** (gói Max). Giấy chứng nhận ký bằng khoá trên máy theo chuẩn W3C, ai cũng kiểm lại được bằng công cụ độc lập; có phần nêu rõ chứng chỉ không nói điều gì.
- **Báo cáo tuần cho phụ huynh.** Tạo đường dẫn chỉ xem, gửi qua Zalo hoặc chép link. Nội dung chỉ là số liệu: thời gian học 7 ngày, số ngày học, chuỗi, SAT Math và Verbal, từ vựng, Đề của tuần, lỗi đang sửa; không có bài làm hay tin nhắn.
- **Điểm SAT dự đoán.** Là khoảng với độ tin cậy 80%, cần ít nhất 10 câu mỗi phần; app cho biết cần làm thêm khoảng bao nhiêu câu để khoảng điểm hẹp lại.

## IELTS Reading
- **Kho bài đọc.** **1.917 bài đọc toàn văn**: 1.081 IELTS và 836 SAT, từ các nguồn công khai hoặc được cấp phép (Wikipedia, Simple Wikipedia, Project Gutenberg, NASA...).
- **Luyện đọc.** Trang riêng gom bài đọc theo trình độ, tin hằng ngày (lấy từ nguồn Wikipedia, giấy phép CC BY-SA) và sách nói LibriVox.
- **Luyện theo dạng bài (IELTS).** Chọn một dạng câu hỏi rồi làm các bộ 20 câu: **18 dạng** (Reading và Listening) có bộ đề, tổng **140 bộ, 2.794 câu**, mỗi câu có lời giải thích. Mỗi dạng có mô tả cách làm, mức độ thường gặp trong đề và độ khó.
- **Bài thi 40 câu.** Bài tổng hợp Reading hoặc Listening gồm 4 phần, mỗi phần 10 câu trộn nhiều dạng, chấm ở cuối: band, phổ điểm, độ chính xác từng dạng, lịch sử các lần làm.
- **Đề luyện IELTS (đề theo sách).** Danh mục gồm Cambridge IELTS 8 và 10 đến 21, Actual Test Vol 7, 8 và Vol 10 KEY, và Band 9 Master Prep; mỗi đề tách theo Listening, Reading, Writing, Speaking (**174 mục**), có chế độ Luyện tập và Đi thi, phòng thi kiểu máy với chấm band. **100 mục** có đáp án đã được kiểm với sách, **48 mục** gắn âm thanh. Lời giải từng câu Reading cho các đề Cambridge 17–21.
  - **ĐANG KIỂM:** nội dung gốc của sách là tài liệu có bản quyền; việc phần nào được hiển thị công khai trên bản đang chạy phụ thuộc cấu hình triển khai, chưa được đối chiếu lại trong lần cập nhật tài liệu này.
  - Lọc theo kỳ thi, khổ bài (Passage 1, 2, 3, bài ngắn), band, độ khó, chủ đề, nguồn; có ô tìm kiếm và sắp xếp theo mới nhất, ngắn nhất, dễ nhất, khó nhất; đánh dấu "Đã lưu".
- **Luyện tập.** Chọn bài lẻ, hoặc Full đề (3 passage, 60 phút), hoặc xen kẽ dạng bài; có thể chọn dạng câu hỏi muốn gặp.
- **15 dạng câu hỏi IELTS**: True/False/Not Given, Yes/No/Not Given, Matching Headings, Matching Information, Matching Features, Matching Sentence Endings, Multiple Choice (một đáp án và chọn hai), Sentence Completion, Summary Completion, Short Answer, Note Completion, Table Completion, Flow-chart Completion, Diagram Label.
  - Một số dạng được tạo ngay trên máy, một số cần AI; khi chưa tạo được thì báo rõ thay vì bịa.
- **Tạo đề cho bài này.** Trộn các khối dạng bài và chỉnh số câu mỗi khối; dùng được cả với bài tự dán.
- **Thi thử Reading.** Dựng đề gồm 3 passage tăng dần độ khó, mỗi passage chỉ dùng một lần trong cả bộ, có nút "Đổi bộ đề", chế độ "Luyện tập" và "Đi thi", lịch sử thi thử và band cao nhất. Sau khi nộp, chấm chi tiết bằng AI cần gói trả phí.
- **Phòng làm bài kiểu thi máy.** Hai ô Bài đọc và Câu hỏi, dải số câu, đồng hồ có tạm dừng, nháp tự lưu 12 giờ. Công cụ có phím tắt: **H** (tô màu, nhiều màu bút), **N** (ghi chú), **T** (tra từ). Chỉnh màu giấy, phông chữ, cỡ chữ, tốc độ đọc to, đọc to cả bài, toàn màn hình, bật song ngữ để dịch ngay trong khung đọc.
- **Khoanh bằng chứng.** Với mỗi câu, bạn khoanh câu trong bài đỡ đáp án; việc này vào Sổ bằng chứng, và sau khi xem lại có một câu thử mới ở bài khác để kiểm tra bạn thật sự hiểu.
- **Xem lại bài.** Bảng chấm Đúng, Bỏ qua, Sai; band IELTS (bài SAT không có band); thời gian làm; đoạn chứa đáp án được tô; gợi ý luyện tiếp dạng yếu nhất; nút làm lại. Có "giải chi tiết từng bước bằng AI" và "nhận xét của AI về mẫu hình lỗi" (gói trả phí, mỗi lần tốn một lượt AI).
- **Trợ giảng trong bài.** Hỏi bất cứ gì về bài, chỉ dựa vào toàn văn và luôn trích số đoạn. Có 4 câu gợi ý nhanh: tóm tắt, ý chính từng đoạn, 10 từ band 7+, tạo 5 câu True/False/Not Given.
- **Ghi chú và Đã lưu.** Ghi chú tự do, các đoạn tô màu khi đọc, bài đánh dấu và các từ lưu gần đây.
- **Đọc văn bản tự dán.** Dán từ 40 từ trở lên, app chấm độ khó rồi mở trong khung đọc (tìm qua ô tìm kiếm).

## Listening và Luyện câu
- **Listening kiểu IELTS.** Làm đề nghe có đáp án với bốn dạng câu: điền chỗ trống, trắc nghiệm một đáp án, trắc nghiệm nhiều đáp án, nối. Hai chế độ: Luyện tập (tạm dừng, tua, nghe lại, đổi tốc độ) và Thi thật (nghe một lần, không tạm dừng, có 30 giây kiểm tra cuối phần). Có ghi chú nhanh, nháp lưu 12 giờ, lịch sử làm bài.
  - **Thư viện đề Listening:** **14 đề** (4 đề đầu và 10 đề Band 9 Listening Test 11–20 do Band 9 soạn), giao diện thư viện có thẻ chọn kiểu luyện, bộ lọc và thẻ đề. Giọng đọc là giọng Sarah/Adam dựng sẵn; khi thiếu tệp âm thanh, nút nghe dự phòng bằng giọng máy.
  - Các đề Listening theo sách (Cambridge 10 đến 21) nằm ở mục "Đề luyện IELTS" trong phần Reading; Cambridge 21 có âm thanh công khai và câu hỏi lấy đúng từ sách. 40 đề khuôn mẫu cũ đã bị tắt vì mỗi phần quá ngắn và lặp kịch bản.
- **Luyện câu.** Hai chế độ chính: Chép chính tả và Dịch câu.
  - **Chép chính tả:** nghe câu rồi gõ lại. Có chế độ "Ô chữ" (mỗi ô một chữ cái) và "Tự gõ", chọn giọng và tốc độ. Sai thì chữ sai tô đỏ, báo Thiếu hoặc Thừa. Bản dịch tiếng Việt hiện sau khi xong câu.
  - **Dịch câu:** đề là câu tiếng Việt, bạn gõ lại bằng tiếng Anh; gõ đúng từ nào thì từ đó mở ra. Có gợi ý số chữ cái và chữ đầu, mở hộ một từ, bảng "cách diễn đạt khác", từ vựng mới và tổng kết cuối buổi.
  - **Thư viện bộ đề:** **120 bộ chép chính tả (1.440 câu)** và **116 bộ dịch câu (1.160 câu)**, theo trình độ và chủ đề, ngoài ra có câu chép và câu dịch rời.
  - **Học qua video:** thư viện **1.763 video từ 75 kênh**, trình độ A2 đến C1, có phân trang và bộ lọc. Nhiều video đã có phụ đề tiếng Anh dựng sẵn (nạp tự động khi mở) và bản dịch tiếng Việt, nên không phải dán phụ đề thủ công như trước.
  - **Động từ bất quy tắc (167 động từ), đọc đuôi -s và -ed, Luyện ngữ pháp (85 bài từ A1 đến C2)** là các mục luyện riêng nằm dưới IELTS.
- **Thư viện nghe VOA.** 251 bài VOA Learning English, 9 chuyên mục, trình độ A2 đến C1, đã có sẵn lời. Nghe hết bài rồi trả lời; khi chọn đáp án app hỏi thêm bạn nghe thấy ở đâu; chấm xong bấm câu dẫn chứng để nghe lại đúng chỗ.
- **Chép theo video.** Dùng video trong thư viện trên (và bộ chép chính tả tuyển từ TEDx, BBC, CNN, Kurzgesagt, Vox). Video đã có phụ đề dựng sẵn thì mở là học; video chưa có thì bạn dán phụ đề một lần (YouTube không cho lấy tự động) và app nhớ cho lần sau. Có ba cách luyện: Shadowing, Chép chính tả, Quiz. Dùng được cả với link YouTube bạn dán.
- **Đọc theo VOA (shadowing).** Nghe câu mẫu, bấm micro đọc lại; từ nào máy nghe rõ thì xanh, hụt thì đỏ. Có điểm từng câu, điểm trung bình và danh sách "từ bạn hay đọc hụt". Cần Chrome hoặc Edge để chấm giọng.

## Writing
- **Hai bậc.** Bậc 1 là luyện dịch, bậc 2 là luyện viết ("dựng đúng câu trước, rồi mới dựng cả bài").
- **Kho đề.** 60 đề: 24 Task 1 (đều có biểu đồ vẽ từ dữ liệu) và 36 Task 2. Lọc theo loại biểu đồ hoặc dạng luận, chủ đề, band mục tiêu; mỗi đề có thời gian gợi ý và số từ tối thiểu.
- **Phòng viết.** Tính giờ, đếm từ, chỉnh cỡ chữ, nháp tự lưu. "Phân tích nhanh" chạy ngay trên máy, không cần mạng: ước lượng band từ cấu trúc và báo vấn đề cấu trúc (chỉ là ước lượng).
- **Chấm bằng AI.** Ra **khoảng band** theo từng tiêu chí, không phải một con số, mất khoảng 30 đến 60 giây. Có phần "Vì sao ở mức này" với dẫn chứng từ bài của bạn, "thiếu gì để lên nửa bậc", "làm ngay ở bài sau", "nếu chỉ sửa được một thứ", điểm làm tốt, điểm cần sửa, và lỗi đánh dấu trực tiếp trên bài (bấm để xem lý do và cách sửa). Có "Viết lại bài này" và "Xem bài mẫu band X" (nhắm band mục tiêu của bạn; bài mẫu do AI viết và được chấm lại độc lập). Nếu AI lỗi, phần phân tích cấu trúc vẫn dùng được.
- **Luyện từng phần.** Brainstorm, Introduction (đo mức paraphrase đề) và Overview (có bao nhiêu xu hướng, không số liệu) chấm ngay trên máy và lặp lại bao nhiêu lần cũng được.
  - **ĐANG HOÀN THIỆN:** Dàn ý, Thân bài và Kết luận mới có khung, chưa nối chấm tự động.
- **Luyện dịch 5 bậc.** Cấu trúc câu cơ bản; từ vựng theo chủ đề; dịch đoạn ngắn (3 câu liền, band 6.5); dịch đoạn dài (4 câu liền, band 8.0); dịch trọn đoạn văn (6 câu liền).
- **SAT Writing.** Toàn trắc nghiệm, không cần AI, câu dựng từ kho đoạn SAT; mỗi câu có mẹo và câu gốc làm bằng chứng. Dạng Rhetorical Synthesis **sắp có**.
- **Giới hạn.** Gói Free có 3 lượt AI mỗi tháng dùng chung cho các tính năng AI.

## Speaking
- **Khu Luyện nói AI (hub).** Một khu riêng dưới IELTS, giao diện kiểu "Hôm nay", có tìm kiếm và điều hướng:
  - **Gia sư AI: 28 gia sư**, mỗi gia sư một vai (ngữ pháp, phân tích giọng nói, hội thoại tình huống...), nói chuyện bằng tiếng Anh ngắn; có bìa vuông 3D và 8 công cụ đi kèm.
  - **Lộ trình IELTS Speaking 20 bài** và **luyện theo Part**; **64 chủ đề** (24 chủ đề mới cùng phần học kèm) kèm bài học.
  - **40 đề thi thử Speaking** và **đề nói giao tiếp** (20 chủ đề, 100 đề).
  - **Nói chuyện** tự do với AI, **Khám phá**, **Presentation Coach**, **Lồng tiếng video** và **Đọc theo VOA**.
  - **Phiếu chấm chi tiết** sau mỗi bài: band, bốn tiêu chí đối chiếu thang mô tả, kết quả từng Part, đáp án từng câu; hiệu ứng ghi âm và AI phân tích câu trả lời. Cần đăng nhập, tính vào hạn mức AI.
  - Trang **Bài mẫu** (khung neon, hơn 60 biểu tượng pixel minh hoạ chủ đề).
- **Phòng luyện nói và Forecast** theo ba phần Part 1, 2, 3. Ngân hàng đề tự soạn, không chép đề thật: **27 chủ đề Part 1** và **32 thẻ đề Part 2**, kèm **84 bài mẫu dự đoán (Forecast)**. Chọn chủ đề ngẫu nhiên hoặc tự chọn.
- **Trong phòng.** Có thời gian chuẩn bị Part 2 (đếm ngược), ghi chú từ khoá, chữ hiện theo lời bạn nói, nghe lại câu hỏi, nói lại câu này, bỏ qua câu, ẩn chữ câu hỏi. Có chế độ "Thi thật" và chế độ gõ phím khi không dùng micro.
- **Phiếu điểm.** Band ước lượng theo bốn tiêu chí, kèm điểm mạnh và việc cần sửa ở lượt sau, chấm lại được. Cần đăng nhập và tốn lượt AI; phát âm chỉ là ước lượng vì AI chỉ thấy chữ máy nhận được.
  - Các chỉ số **đo ngay trên máy, không cần AI**: tốc độ nói (từ mỗi phút), từ đệm trên 100 từ, số lần ngắt từ 2 giây, độ dài trung bình câu trả lời.
  - Bài gõ phím chỉ chấm từ vựng và ngữ pháp, không cho band Speaking.
- **Điều kiện.** Cần Chrome hoặc Edge và cho phép micro.

## Từ vựng
- **Thư viện bộ từ.** Lọc: Tất cả, Đang học, Của bạn, Chủ đề IELTS, Nghe IELTS, SAT Math, SAT Verbal; có ô tìm kiếm.
- **Nội dung từ vựng.**
  - 50 chủ đề IELTS, mỗi chủ đề 170 từ, tổng **8.500 từ**, có band và mức CEFR; mỗi từ có phiên âm, nghĩa Việt, định nghĩa tiếng Anh, ví dụ, cụm đi kèm, nhiều từ có từ đồng nghĩa.
  - **Oxford 3000 (3.000 từ), Oxford nâng cao (2.000 từ) và 849 từ bổ sung**, chọn theo mức A1 đến C1; trang **Từ vựng A1–C1** và **Từ vựng theo mức**; **Từ điển chuyên sâu**.
  - **Bộ từ theo sách:** 18 bộ từ vựng theo giáo trình (Erica's Vocabulary, SAT Power Vocab, English Vocabulary in Use bốn cấp độ, 1100 Words You Need to Know, Irodori, HSK, JLPT...), **31 bộ Global Success**, **144 bộ học Cambridge IELTS 10–21** (bìa chòm sao, kệ bộ bổ trợ), và **Vocabulary for IELTS** (20 bộ, 1.660 từ cộng 400 từ bổ sung).
  - **Thành ngữ thông dụng (100)**, **cặp từ dễ nhầm (40)**, **từ học thuật AWL (120 từ)**, **động từ bất quy tắc (167)**.
  - **Định nghĩa tiếng Anh cho 7.671 từ**, chọn hiển thị nghĩa Việt hoặc Anh khi học.
  - 21 bộ "Nghe IELTS" (840 từ) theo từng phần của đề nghe.
  - 17 bài từ vựng SAT (11 Verbal và 6 Math) với 587 từ.
  - Sổ từ cá nhân và các bộ tự tạo.
- **Sổ từ.** Chỉ số tổng số từ, từ đến hạn ôn, từ đã thuộc, mức nhớ trung bình. Mỗi từ lưu kèm câu gốc, nghĩa, ví dụ, bài gặp từ; nghe phát âm, xoá từ.
- **Ôn tập theo lịch.** App hẹn bạn quay lại đúng lúc sắp quên. Từ mới được hỏi lại vào ngày hôm sau, rồi giãn dần: 2, 4, 7, 15, 30, 60 ngày và xa hơn. Ôn sớm hoặc làm đi làm lại trong một ngày không tính là đã nhớ. Sai thì về lại sớm. Trang ôn tập có lịch 7 ngày tới, 5 mức nhớ (Chưa nhớ, Cần học, Hay quên, Nhớ tạm, Nhớ sâu) và dự báo.
- **Bảy cách luyện trong một bộ từ.**
  - Học xen kẽ: lật thẻ, trắc nghiệm, điền chỗ trống kiểu đề THPT, gõ từ trộn lẫn; từ sai quay lại sau hai câu bằng dạng dễ hơn.
  - Quiz ôn tập (A/B/C/D).
  - Nghe chép.
  - Điền vào câu (chọn, xếp chữ, gõ, nghe, xen kẽ).
  - Phát âm: đọc to, máy nghe và chấm; trình duyệt không nhận giọng thì tự đánh giá "Tôi đọc giống mẫu".
  - Kiểm tra: 20 câu trộn bốn dạng (trắc nghiệm, điền từ, điền vào câu, đúng/sai), chấm khi nộp.
  - Bóng bay: trò chơi có bảng điểm cao riêng từng bộ.
- **Cài đặt học.** Bật/tắt từng dạng câu; chiều hỏi (Anh→Việt, Việt→Anh, chỉ nghe); học theo thứ tự hay xáo trộn; tự sang câu khi đúng; chấp nhận từ đồng nghĩa khi gõ; trả lời bằng giọng nói; tự phát âm; lọc "chỉ từ gắn sao" hoặc "chưa thuộc"; xoá tiến độ một bộ.
- **Nền và hiệu ứng khi học** (tuỳ chọn, mặc định tắt): **21 nền** (tranh nổi tiếng, anh đào đêm, tuyết, Giáng sinh, Tết, đom đóm, biển sâu, Paris đêm, sa mạc, oải hương, kẹo pastel, torii, vàng kim, tím loang...) hoặc ngẫu nhiên; có nền cảnh bay pixel; cảnh thành phố pixel chuyển động (Tokyo đêm mưa, Paris hoàng hôn, London chiều mưa, Singapore pháo hoa, Hồ Gươm sớm mai, và cảnh theo thành phố bạn đang ở trong Du ngoạn); nền bản đồ bay; và vài nền khác như vũ trụ, hoa anh đào, rừng sương mù, hoàng hôn, đêm mưa.
- **Phát âm từ.** Giọng dựng sẵn cho phần lớn từ (giọng nữ Aoede mặc định, thêm giọng Sarah, Adam và giọng Anh–Anh Emma, có thể chọn); câu ví dụ có clip giọng Emma (21.744 câu). Từ nào chưa có clip thì tạm dùng giọng máy trong trình duyệt. Tự đọc khi từ hiện ra hoặc khi lật thẻ (có thể tắt trong cài đặt học).
- **Ôn từ vựng SAT.** Các chủ đề từ SAT Verbal (theo nghĩa) và SAT Math (thuật ngữ đề bài), mỗi chủ đề ba mức: Dễ (chọn nghĩa), Vừa (đọc định nghĩa chọn từ), Khó (điền từ vào câu, đồng và trái nghĩa). Qua mức mới lên mức.
- **Học từ bài bạn thích.** Dán một bài tiếng Anh, app lọc ra từ đáng học (bỏ từ thông dụng); bạn chọn từ, điền nghĩa tiếng Việt, đặt tên và tạo bộ học (tối thiểu 4 từ). Có bài mẫu và danh sách bộ đã tạo.
- **Vườn từ.** Mỗi từ là một cây; không ôn thì héo, nhớ sâu thì nở hoa. Cây 3D xoay được, có danh sách "Cây cần tưới trước" và nút "Tưới" dẫn sang ôn. Trên web có đảo 3D, thiết bị khác có bản phẳng.
- **Thuật ngữ SAT Math.** 193 thuật ngữ đề Toán chia 6 nhóm, lưu vào sổ từ từng từ hoặc cả nhóm.

## SAT
- **Trang SAT.** Bốn bước: kiểm tra đầu vào, học theo chủ đề, luyện theo dạng, thi thử; có hướng dẫn và lối sang lộ trình theo trình độ.
- **SAT Math.**
  - Chẩn đoán 19 câu (mỗi kỹ năng một câu) cho bản đồ điểm yếu.
  - 19 kỹ năng, mỗi kỹ năng đi Dễ, Vừa, Khó (đúng 80% mới lên bậc); có "Luyện nhanh" 6 câu.
  - **Lộ trình 5 chặng, 21 bài học, 151 bộ đề** (khoảng 3.232 câu). Mỗi bài học có 5 bộ cùng chủ đề: Khởi động, hai bộ Luyện, Tốc độ, Kiểm tra. Đề sinh bằng máy nên làm lại ra câu mới; đáp án do máy tính ra, không do AI đoán.
  - 19 bài học lý thuyết ngắn có ví dụ và bẫy của từng kỹ năng.
  - Thư viện bộ đề lọc theo mảng kiến thức, kiểu bài, trạng thái.
- **Lộ trình 27 chương.** Bốn giai đoạn: nền tảng số và tỉ lệ; phương trình và đường thẳng; hàm số và đại số nâng cao; hình học, lượng giác và dữ liệu. Mỗi chương có sơ đồ chủ đề con, lý thuyết, bẫy hay gặp, ba mức mỗi mức 10 câu (đạt 80% mới qua), 20 câu luyện thêm, và một bộ bài theo sách với câu mới mỗi lượt. Tổng 169 ý lý thuyết và 90 ví dụ giải từng bước. Chọn hiển thị Tiếng Việt, Song ngữ hoặc English.
- **Thi thử SAT Math.** 2 module, mỗi module 22 câu, 35 phút. Module 2 thích ứng theo kết quả module 1 (làm tốt thì khó hơn và mở vùng điểm cao). Hết giờ tự nộp, điểm 200 đến 800 là ước lượng. Gói Free được 1 lượt mỗi tuần.
- **SAT Verbal.** 16 bài, 12 kỹ năng, 4 mảng (Standard English Conventions, Expression of Ideas, Craft and Structure, Information and Ideas), **834 câu**. Có 50 đề trộn (600 câu), bộ theo kỹ năng Dễ/Vừa/Khó và 12 bài lý thuyết.
- **Kiến thức SAT.** Sơ đồ SAT (8 mảng), cấu trúc đề (Toán 44 câu 70 phút có máy tính Desmos; Đọc và Viết 54 câu 64 phút), công thức, bẫy hay gặp, chiến lược làm bài.
- **Thi thử SAT đầy đủ.** 98 câu, 134 phút làm bài (144 phút tính cả nghỉ), hai phần mỗi phần hai module, có giờ nghỉ giữa Đọc và Viết với Math. Module 2 thích ứng, nộp module là không quay lại. Tổng điểm 400 đến 1600 là ước lượng; có xem lại từng câu.
- **Từ vựng SAT.** Xem mục Từ vựng.

## Tiếng Trung và tiếng Nhật
- **Từ vựng nhiều ngôn ngữ.** Cùng khung học như từ vựng tiếng Anh (lật thẻ, trắc nghiệm ABCD, nghe, điền vào câu, nghe chép), có nghĩa tiếng Việt hoặc Anh để chọn, ví dụ, từ đồng nghĩa, cụm đi kèm, phát âm dựng sẵn và hình **thứ tự nét viết tay chuyển động** cạnh chữ in. Có luyện nhận diện giọng nói tiếng Trung và tiếng Nhật.
- **Tiếng Trung.** Lộ trình HSK 1 đến 6; bộ từ **HSK 3.0 (11.000 từ)**, bảng chuẩn quốc tế LinZi (10.960 từ), HSK 2.0 ôn tập (4.991), TOCFL (7.162), tần suất Mandarin (9.754), giáo trình Hán ngữ (3.256 từ); **173 bài ngữ pháp HSK** và **60 bài hội thoại**, có lối vào từ lộ trình HSK.
- **Tiếng Nhật.** Lộ trình JLPT N5 đến N1; **7.811 từ JLPT**, 4 bộ giáo trình Irodori (6.833 từ); **127 mẫu ngữ pháp N5–N1** và **2.383 chữ kanji N5–N1**; tìm nhanh ngay ở lộ trình; bài điền vào chỗ trống cho ngữ pháp.
- **Nghe chép chính tả và dịch câu** cho cả hai ngôn ngữ (thêm 330 câu).
- **Giao diện theo skin** cho khu Trung/Nhật, có họa tiết lề; nền học tiếng Trung có dải họa tiết liền mạch.
- **Nguồn và giới hạn.** HSK 3.0 theo đại cương 2025; JLPT không có danh sách từ chính thức nên bộ từ chỉ là bộ ôn tập tham khảo.

## Luyện thi khác
- **HSA tiếng Anh** (kỳ thi đánh giá năng lực): chẩn đoán, lộ trình, đề luyện theo chủ đề và đề thi (20 đề tiếng Anh), từ vựng và phòng thi riêng; kết quả vào nhật ký học chung chứ không có bảng xếp hạng riêng.
- **TOEIC và TOEFL:** có khung bài đọc, ngữ pháp, từ vựng và nghe nhưng được ghi **Đang cập nhật**, chưa nên coi là bộ luyện đầy đủ.

## Tủ sách PDF và Tủ quà
- **Tủ sách PDF** (`/tu-sach`): tải bản đầy đủ có in email và mã đơn của người tải.
- **Tủ quà** (từ 18/11/2026): **27 tài liệu PDF**, hơn 5.000 trang, gồm 16 bộ (bài mẫu Writing Task 1 và 2, Speaking Part 1, 2, 3, ý tưởng và từ vựng, paraphrase, 60 bài đọc ngắn, động lực 30 ngày) và 11 cuốn sách trọn bộ (IELTS bốn kỹ năng, từ vựng, SAT); có bản dịch tiếng Việt, bài tập kèm đáp án.
  - Quà đầu tiên mở sau một ngày học thật. Mở thêm bằng: mời bạn (mỗi bạn tính khi đã học 3 ngày khác nhau; các mốc 3, 5, 10, 15, 20, 30, 50 bạn), giữ chuỗi 7, 14, 30, 60 ngày (đã nhận rồi đứt chuỗi cũng không mất), học đủ số giờ cộng dồn, hoặc lọt top bảng tháng.
  - Dùng cho học cá nhân, không bán lại.

## Đọc báo song ngữ
- **245 bài Anh–Việt** (1.912 đoạn, 2.929 mục từ vựng, 1.122 câu hỏi hiểu bài) từ 6 nguồn: Band 9 Analysis, VOA Learning English, Global Voices, NASA Science, Wikinews, Wikipedia. Có link bài gốc và giấy phép.
- **Lọc.** Chọn tờ báo, trình độ, chủ đề; sắp xếp theo mới nhất, dễ trước, ngắn trước.
- **Trong bài.** Bản gốc và bản dịch đặt cạnh nhau theo từng đoạn. Rê chuột vào từ để xem nghĩa, ví dụ, từ đồng nghĩa. Ba tab: Bản dịch, Câu hỏi (chấm và làm lại được), Từ vựng (phiên âm, cụm đi kèm, họ từ, nút "Lưu" vào sổ từ).
- **Cài đặt đọc.** Mặt chữ, cỡ chữ, nền sáng hoặc tối, toàn màn hình, nền tranh nổi tiếng.

## Quest và trò chơi
- **Game khi học.** Ở các màn luyện (Math, SAT Verbal, chép chính tả, dịch câu, chép theo video, học từ vựng) có thanh trận đấu: đúng một câu được 10 XP và một nhát chém; sai thì quái đánh lại, mất một tim (tối đa 5) và mất combo; 5 câu đúng liền là đòn chí mạng gấp đôi XP; combo 10 là "Fever"; cứ 7 quái là một boss. Hết tim thì hồi lại, bài không bị khoá. Có công tắc **tắt chế độ game**.
- **Nhân vật và nhiệm vụ.** Cấp độ và danh hiệu (Tân binh, Tập sự, Thợ săn quái, Hiệp sĩ chữ, Đại sư, Huyền thoại); nhiệm vụ ngày đổi mỗi ngày; túi đồ bốn món (Bình máu, Khiên, Nhân đôi XP, Gợi ý của Cú); sổ quái; 11 huy hiệu; thống kê câu đúng, tỉ lệ đúng, combo kỷ lục.
- **Sao.** Kiếm từ thời gian học (1 điểm mỗi phút) và số câu (0,5 điểm mỗi câu), nhân theo chuỗi ngày (tối đa gấp đôi), có trần mỗi ngày, cộng thưởng trận đấu, huy hiệu và hạng tháng. Số dư luôn tính lại từ nhật ký học.
- **Hồ sơ.** Avatar, bìa hồ sơ, hiệu ứng, skin nhân vật, linh vật; cấp độ, bậc tháng, chuỗi, sao, tủ đồ, huy hiệu.
- **Thành phố Tri thức** (chỉ trên máy tính, màn rộng từ 1024px). Bạn xây thành phố 3D qua 5 kỷ với 29 loại công trình, trong đó có các nhà kỹ năng (Từ Vựng, Nghe, Đọc Hiểu, Học Viện Ngôn Ngữ). Vật liệu Gỗ, Đá, Gạch, Thép, Kính kiếm từ chính việc học: Gỗ từ câu từ vựng đúng, Đá từ bài đọc hiểu, Gạch từ luyện nghe, Thép từ thi thử đầy đủ hoặc bài Writing được chấm, Kính từ chuỗi ngày 7, 14, 30. Có chợ đổi sao lấy vật liệu, đi dạo, câu cá và bắt bọ (mỗi lần là một câu từ vựng), "Nhà của tôi" với 19 món nội thất, khu cộng đồng và thăm thành phố của bạn học, phòng trưng bày công trình.
- **Chuyến bay từ vựng.** Bay qua 39 thành phố chia 4 hành trình (Bắc–Nam Việt Nam, Đông Á và Đông Nam Á, Châu Âu cổ kính, Vòng quanh thế giới). Mỗi câu đúng bay thêm một quãng; chuyển thành phố theo số câu đúng hoặc theo giờ. Có 8 phương tiện (máy bay, khinh khí cầu, siêu nhân, kỳ lân, rồng hiền, tên lửa, đĩa bay, thảm bay), ngày và đêm theo giờ địa phương thật, thời tiết, "Hộ chiếu bay".
- **Du ngoạn thế giới.** Trò chơi du lịch bằng bài tập trên bản đồ pixel chuyển động (sóng, mây, thuyền, cá voi, hải âu, máy bay).
  - **8 thành phố** (Hà Nội, Đà Nẵng, TP.HCM, Singapore, London, Paris, Amsterdam, Rome) với **291 địa điểm** trong danh mục (Hà Nội 104, TP.HCM 91, Đà Nẵng 25, các thành phố nước ngoài 12 đến 15 mỗi nơi). Dữ liệu còn có bản đồ cho 11 thành phố nữa (Tokyo, Seoul, New York, Istanbul, Cairo, Sydney, Mexico City, Rio, Cape Town, Marrakech, Shanghai) với 6 đến 7 địa điểm khởi đầu mỗi nơi; chưa kiểm các thành phố này đã mở chơi cho người dùng hay chưa. Mỗi địa điểm là một lượt tham quan gồm nghe chọn, điền chỗ trống, chép chính tả, đáp lời, sắp xếp, dịch. Địa điểm mở dần; mở thành phố mới khi xong 60% thành phố yêu cầu. Nhân vật nói chuyện bằng tiếng Anh.
  - **Vé máy bay** kiếm ở Quầy vé: kiểm tra hải quan 5 câu (đúng 4 được 1 vé), ôn 10 từ đến hạn được 1 vé, hoặc đổi 150 sao lấy 1 vé (tối đa 3 vé mỗi ngày). Giá vé theo khoảng cách; về nhà luôn miễn phí.
  - **Hộ chiếu** với con dấu từng thành phố, điểm và phần thưởng; **vali** có 122 quà lưu niệm (20 món hiếm); địa điểm bí mật và hướng dẫn địa điểm.
  - Đường bay "học tới đâu bay tới đó": máy bay trên bản đồ tiến dần theo tiến độ học.
- **Bản đồ Band 9.** Thế giới pixel đi bộ được qua 6 đảo (SAT Math, SAT Verbal, Từ vựng, Nghe và chép, Dịch câu, Đấu trường), tổng 155 nhiệm vụ, mỗi nhiệm vụ là một bài học thật; có Cú dẫn đường.
- **Xếp hạng.** Bảng vàng hằng ngày (sao, câu đúng, lượt ôn từ) và bảng tháng; năm bậc tháng (Tân binh, Chăm chỉ, Bền bỉ, Thiện xạ, Thiên tài). Top 10 cuối tháng được thưởng sao (hạng 1: 300, hạng 2: 200, hạng 3: 150, hạng 4 đến 10: 50). Cần đăng nhập.
- **Đề của tuần.** 10 câu SAT, khoảng 15 phút, cả nước làm chung một đề, đề mới mỗi thứ Hai. Chỉ tính lần đầu. Có bảng xếp hạng tuần, chia sẻ kết quả, tải ảnh kết quả, xem lại câu sai.
- **Đấu 1–1.** Tạo phòng, chọn bộ từ, gửi mã 5 ký tự cho bạn; hai người, 10 câu, điểm chạy trực tiếp; chủ phòng bấm "Đấu lại".
- **Đổi quà.** 126 món, 12 loại, trả bằng sao: vé gói Plus/Pro 1, 7, 14 ngày; 4 linh vật có kỹ năng hỗ trợ (Cú Thông Thái, Cáo Tinh Ranh, Mèo Lười, Rồng Con); 5 skin nhân vật; avatar tĩnh và động; 12 bìa hồ sơ; 15 hiệu ứng hồ sơ; 10 giao diện app; 12 nền học; 19 món nội thất; vật phẩm trận đấu; thẻ giữ chuỗi.

## Lịch sử Việt Nam song ngữ
- **ĐANG HOÀN THIỆN, chưa mở cho mọi người.** Chủ đề đầu tiên là "Kháng chiến chống Pháp: hành trình 1945–1954" gồm 12 cảnh, mỗi cảnh có đoạn Việt–Anh ghép cặp, thuyết minh tiếng Anh, ảnh minh hoạ pixel (ảnh chỉ hiện ở màn rộng), câu hỏi kiểm tra, từ vựng và bảng nguồn với mức đối chiếu từng khẳng định.
- Mỗi cảnh chỉ hiện với người dùng khi đủ ảnh, tiếng và nguồn. Khi chưa đủ, trang hiện "Sắp ra mắt" và mục ẩn khỏi menu.
- Nội dung biên soạn từ nguồn công khai, **chưa có chuyên gia sử học thẩm định**, và trang ghi rõ điều đó.
- Có liên kết từ các địa điểm trong Du ngoạn (ví dụ Hà Nội, Đà Nẵng) sang các cảnh liên quan.

## Dùng cho lớp học
- **Giáo viên.** Đăng nhập, tạo lớp (tối đa 20 lớp đang mở, mỗi lớp tối đa 200 học sinh) và nhận mã lớp 6 ký tự; lưu trữ, mở lại, xoá lớp. Có thể dán bản xuất Sổ bằng chứng mà học sinh gửi để xem lớp đang vướng ở kỹ năng nào và "đáng dạy chung buổi tới".
- **Sổ lớp.** Danh sách học sinh với thời gian học, chuỗi ngày, số từ, bài đã xong; cảnh báo "Cần chú ý" (nhiều ngày chưa học, bài quá hạn); mời học sinh ra khỏi lớp.
- **Giao bài.** Bốn loại: bộ từ vựng, chương SAT Math, bộ đề Math, lượt luyện nói; có hạn nộp tuỳ chọn; app tự đánh dấu em nào xong.
- **Học sinh.** Gõ mã lớp hoặc mở đường dẫn mời, xem tên lớp và giáo viên trước khi vào, đặt tên hiển thị trong lớp, xem "Bài được giao", rời lớp. Giáo viên chỉ thấy thời gian học, chuỗi, số từ, bài đã xong; không thấy email hay bài làm. Cần đăng nhập.
- **Báo cáo cho phụ huynh.** Xem mục Hôm nay.

## Gói học, thanh toán, mời bạn
- **Bốn gói.**
  - **Free (0đ):** dùng thật chứ không phải bản xem thử. Trọn bài chẩn đoán; trọn chặng Đại số của SAT Math (hơn 500 câu); 5 bài đọc mỗi ngày; 1 lượt thi thử Math mỗi tuần; 3 lượt AI mỗi tháng.
  - **Plus (49.000đ mỗi tháng, 470.000đ mỗi năm):** mở hết 5 chặng và 151 bộ đề, bài đọc và thi thử không giới hạn, sổ từ không giới hạn, 20 lượt AI mỗi tháng.
  - **Pro (140.000đ mỗi tháng, 1.260.000đ mỗi năm):** mọi thứ của Plus, thêm trợ giảng AI và bài mẫu Writing, 120 lượt AI mỗi tháng. Là gói được gợi ý mặc định.
  - **Max (400.000đ mỗi tháng, 3.360.000đ mỗi năm):** mọi thứ của Pro, 720 lượt AI mỗi tháng, hỗ trợ ưu tiên trong ngày, chứng chỉ ký số, và bậc giảm giá mua nhóm sâu nhất.
- **Học thử 5 ngày.** Chọn Plus hoặc Pro, một lần mỗi tài khoản, không cần thẻ, hết hạn tự về Free. Mở nội dung của gói đã chọn nhưng lượt AI vẫn như Free.
- **Thanh toán.** Chuyển khoản ngân hàng bằng mã QR, kèm mã đối chiếu; gói được bật trong vài giờ, chậm nhất hôm sau. Người đã trả trước ngày 03/09/2026 giữ giá cũ đến hết kỳ đã trả. Có giảm giá 20% các ngày 1–2/1, 1–2/6, 1–2/9 hằng năm và giảm 5% khi gia hạn sớm trong 7 ngày trước khi hết hạn.
- **Mua nhóm.** Chỉ gói năm, nhóm 3, 5 hoặc 10 người; mức giảm Plus 10/15/20%, Pro 12/18/25%, Max 15/22/30%. Mỗi người tự thanh toán phần của mình, không ai giữ tiền hộ ai.
- **Mời bạn, học miễn phí.** Mã mời riêng, chép link hoặc chia sẻ. Mã mời khai được trong 30 ngày đầu của tài khoản. Một lượt hợp lệ khi bạn được mời đã học thật ở ít nhất 3 ngày khác nhau (luật dùng chung với Tủ quà). 15 lượt được 3 tháng Pro; 30 lượt thì phần thưởng nâng lên Max.
- **Quản trị** (chỉ tài khoản quản trị): đối chiếu thanh toán, nhóm mua chung, người dùng và gói, tặng sao.

## Những điều cần biết thêm
- **Listening tự soạn còn ít.** Thư viện Band 9 có 14 đề; đề đầy đủ theo sách nằm ở mục Đề luyện IELTS và cần đối chiếu việc hiển thị nội dung có bản quyền.
- **Lịch sử Việt Nam chưa mở.** Mục học lịch sử đang bị tắt trong mã (`HISTORY_LEARNING_ENABLED = false`) và ẩn khỏi menu; nội dung chờ đủ thuyết minh và kiểm nguồn từng cảnh.
- **Writing luyện từng phần** chưa chấm tự động cho Dàn ý, Thân bài, Kết luận.
- **Trợ giảng AI.** Gói học ghi trợ giảng AI trong bài đọc và bài mẫu Writing thuộc Pro trở lên, nhưng việc giới hạn theo gói ở một số nút chưa được áp dụng đồng đều.
- **Giới hạn gói Free** về số bài đọc mỗi ngày và số từ trong sổ (5 bài, 100 từ) được ghi trong bảng gói nhưng chưa được chặn thật trong ứng dụng; các giới hạn có chặn thật là chặng SAT Math, lượt thi thử Math, lượt AI và chứng chỉ ký số.
- **Giọng đọc từ vựng.** Đã có nhiều giọng (Aoede, Sarah, Adam, Emma); một số từ chưa có clip dựng sẵn nên tạm dùng giọng máy.
- **TOEIC và TOEFL** hiện chỉ có khung và ghi "Đang cập nhật"; đề HSA tiếng Anh có trang riêng (xem mục Luyện thi khác).
- **Số liệu chưa đếm lại ngày 20/11/2026:** SAT Math và SAT Verbal, Writing, Thành phố Tri thức, Chuyến bay từ vựng, Xếp hạng, Đổi quà, gói học và giá. Các số này giữ nguyên từ bản 03/10/2026 (riêng giá và gói đã đối chiếu lại với mã, vẫn đúng).
- **Điểm số là ước lượng.** Band IELTS, điểm SAT và phát âm đều chỉ là ước lượng để định hướng luyện tập, không thay thế kết quả thi chính thức.
