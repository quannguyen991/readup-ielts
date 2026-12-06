# Tủ quà theo đợt nhiệm vụ — thiết kế (chờ duyệt)

Ngày 19/11/2026. Thay luật "bốn đường mở khoá độc lập" của bản Tủ quà đầu bằng **các đợt nhiệm vụ nối tiếp**: làm xong nhiệm vụ của một đợt thì nhận bộ sách của đợt đó, rồi đợt sau mở ra.

## Ý định
- Người dùng muốn quà được tặng khi mọi người **làm xong nhiệm vụ, theo từng đợt**, kèm kế hoạch nhiệm vụ chi tiết: mời bạn, giữ chuỗi bao nhiêu ngày, làm bao nhiêu câu, bao nhiêu phần.
- Mỗi bộ sách có **phần mô tả** nói rõ nó làm gì, dành cho ai, bên trong có gì, học thế nào.
- Mục tiêu: kéo người học đều đặn nhiều tuần (không chỉ vào nhận quà rồi bỏ), và mỗi người mời thêm bạn. Web phi lợi nhuận: quà là cảm ơn, không có gói trả phí.
- Anti-goal: quà không được lấy được trong một buổi chiều (cày câu, tạo nick ảo), và không khoá những người không mời được ai.

## Cấu trúc
Một **đường IELTS** gồm Đợt 0–6, và một **nhánh SAT** mở sau khi xong Đợt 3. Điều kiện của đợt là **số tích luỹ** từ lúc tạo tài khoản (không đếm lại từng đợt), nên người học nhanh có thể xong nhiều đợt liền. Đợt n chỉ mở khi đã xong đợt n−1, không có hạn lịch (người vào muộn không bị khoá).

### Các nhiệm vụ trong một đợt
| Nhiệm vụ | Cách đếm |
|---|---|
| Chuỗi | Chuỗi ngày học liên tiếp **dài nhất từng đạt** (đứt chuỗi không mất phần đã đạt) |
| Câu đã làm | Tổng `questions` trong nhật ký, **mỗi ngày tính tối đa 100 câu** |
| Giờ học | Tổng phút ÷ 60, **mỗi ngày tính tối đa 120 phút** |
| Phần | Số bài làm trọn vẹn: bài đọc (`study.sessions`), lượt nghe (`listening.attempts`), lượt nói (`speaking.attempts`), bài viết đã nộp (`writing.submissions`), bộ SAT Math (`math.sessions`). Từ Đợt 2 đòi **tối thiểu từng kỹ năng** để không cày một loại |
| Mời bạn | Bạn đăng ký bằng mã của mình và đã học **đủ 3 ngày khác nhau** |

### Đường IELTS (tích luỹ)
| Đợt | Tên | Chuỗi | Câu | Phần (tối thiểu từng kỹ năng) | Giờ | Bạn | Quà |
|---|---|---|---|---|---|---|---|
| 0 | Chào mừng | — | — | học 1 ngày | — | 0 | Ý tưởng & từ vựng Writing Task 2 |
| 1 | Khởi động | 3 | 60 | 2 | 3 | 1 | Ebook động lực 30 ngày · Từ vựng Speaking |
| 2 | Vào guồng | 7 | 250 | 5 (≥1 Writing, ≥1 Speaking) | 8 | 3 | 15-Minute English · Speaking Part 1 · Từ vựng Reading & Listening |
| 3 | Bứt tốc | 14 | 700 | 12 (≥3 Writing, ≥3 Speaking, ≥2 Listening) | 20 | 5 | 16 bài mẫu Task 2 · Ngân hàng ý tưởng 40 chủ đề |
| 4 | Chinh phục | 21 | 1.400 | 24 (≥6 W, ≥6 S, ≥4 L, ≥4 Reading) | 45 | 10 | 11 bài mẫu Task 1 · Tuyển tập 40 bài Task 2 · Tuyển tập 24 bài Task 1 |
| 5 | Bứt phá 7+ | 30 | 2.500 | 40 (≥10 W, ≥10 S, ≥6 L, ≥6 R) | 90 | 20 | Speaking Part 2 · Từ vựng Writing · Speaking Part 3 · Paraphrase · Sách Từ vựng 20 unit |
| 6 | Về đích | 45 | 4.000 | 70 (≥18 W, ≥18 S, ≥10 L, ≥10 R) | 150 | 30 | Cẩm nang khung Task 2 · Sách Writing Task 1 · Sách Writing Task 2 · Sách Speaking · Sách Reading · Sách Listening · Sách Đọc song ngữ |

### Nhánh SAT (mở sau Đợt 3)
| Đợt | Chuỗi | Câu | Phần | Giờ | Bạn | Quà |
|---|---|---|---|---|---|---|
| S1 | 14 | 700 | 10 bộ SAT Math | 20 | 10 | SAT Math 20 tuần · SAT Reading & Writing 16 tuần |
| S2 | 30 | 2.000 | 30 bộ SAT Math | 60 | 20 | SAT Math 30 unit · SAT R&W 16 unit |

Cộng lại đúng 27 quà (1 + 2 + 3 + 2 + 3 + 5 + 7 ở đường IELTS, 2 + 2 ở nhánh SAT). Mỗi quà thuộc đúng một đợt.

### Thưởng thêm, không thay đợt
- **Hạng tháng:** top 10 bảng xếp hạng tháng được mở trước **một quà** của đợt kế tiếp (người dùng chọn). Giữ vĩnh viễn.
- **Thẻ tặng bạn:** quà nào đã mở được gửi một bản cho một người bạn (ý tưởng ở bản trước, làm sau).

## Chống gian lận
- Trần câu và giờ mỗi ngày làm việc cày một buổi vô ích: Đợt 5 cần ít nhất 25 ngày học để đủ 2.500 câu.
- Bạn hợp lệ phải học 3 ngày khác nhau; nick ảo phải học ba ngày mỗi nick.
- Số liệu học nằm ở máy người dùng rồi đồng bộ lên, người rành kỹ thuật có thể làm giả. Quà là file miễn phí nên chấp nhận; máy chủ kiểm lại tính nhất quán (số câu không vượt quá phút × tốc độ hợp lý).

## Giao diện (theo "Hôm nay" và "Lộ trình")
- **Khung đầu trang:** đợt hiện tại, một nhiệm vụ gần xong nhất, nút vàng "Làm tiếp" dẫn tới đúng nơi học (câu, bài đọc, luyện nói…).
- **Cửa sổ "Các đợt":** một dải đợt 0–6 (và nhánh SAT) như đường mòn của Lộ trình; đợt đã xong có dấu tích, đợt hiện tại có thanh tiến độ cho từng nhiệm vụ, đợt chưa mở bị mờ.
- **Cửa sổ "Nhiệm vụ đợt này":** danh sách nhiệm vụ có thanh tiến độ, nhiệm vụ "Mời bạn" kèm mã và nút chia sẻ.
- **Cửa sổ "Quà của đợt":** bìa các quà sẽ mở; bấm vào ra **phần mô tả**.
- **Phần mô tả mỗi bộ** (trang chi tiết hoặc ngăn kéo): *Dành cho ai* (trình độ, mục tiêu band), *Bên trong có gì* (4–6 ý: số chủ đề, số bài, bài tập), *Cách học* (ví dụ "15 phút mỗi ngày trong 4 tuần"), số trang, nút tải khi đã mở. 27 bản mô tả viết tay theo nội dung thật của từng PDF.

## Cách làm kỹ thuật
- `services/gifts/` giữ nguyên tinh thần: luật thuần + test, máy chủ chấm. Thay `GiftRule` bằng `Stage` (danh sách nhiệm vụ + quà). Thêm bộ đếm: câu, phút, phần theo kỹ năng, từ `user_state` các khoá `study`, `math`, `writing`, `speaking`, `listening`.
- Bảng `user_state` khoá `gifts` ghi đợt đã xong và quà đã mở (không thu lại). Không cần migration.
- `/api/gifts` trả về các đợt, nhiệm vụ, tiến độ; POST tải file như cũ (link ký 2 phút từ kho riêng tư `gifts`).
- Danh mục 27 quà, kho riêng tư và 11 sách có logo giữ nguyên; chỉ đổi cách mở khoá và thêm `about` cho từng quà.
- Bỏ đường "giờ học" và "chuỗi" độc lập (đã nằm trong nhiệm vụ đợt); giữ hạng tháng làm thưởng thêm.

## Đã chốt (20/11/2026)
1. **Mời bạn là BẮT BUỘC** ở mọi đợt từ Đợt 1 (người dùng: "tôi vẫn muốn họ mời bạn bè"). Không có đường thay thế bằng học thêm.
2. **Các con số** ở bảng trên giữ nguyên làm bản đầu, chỉnh được sau (nằm tập trung ở `services/gifts/stages.ts`).
3. **Không hạn lịch** cho các đợt.
