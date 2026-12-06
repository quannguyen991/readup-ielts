# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Học sinh THPT Việt Nam (15–18 tuổi) ôn IELTS hoặc SAT để du học hoặc xét tuyển. Họ tự học trên điện thoại và máy tính, thường sau giờ học trên lớp. Người mở trang giới thiệu lần đầu đến từ một link được chia sẻ (Facebook, Zalo, nhóm lớp) và quyết định trong vài giây có thử hay không. (Xác nhận 08/10/2026.)

## Product Purpose

Band 9 (trước đây là ReadUp) là web app luyện IELTS và SAT. Thành công là học sinh làm bài thật, thấy rõ mình sai ở đâu, và quay lại luyện tiếp mỗi ngày.

## Positioning

Hai điều trang phải làm người mới tin ngay (người dùng chọn 08/10/2026):

1. **Đề sát thi thật, chấm ngay, biết sai ở đâu**: Reading/Listening chấm tức thì, Writing/Speaking có AI góp ý theo tiêu chí IELTS, đáp án SAT Math tính bằng code thay vì AI đoán.
2. **Học như chơi game**: Du ngoạn (bản đồ thành phố pixel, nói chuyện tiếng Anh với nhân vật, nhiệm vụ du học), Thành phố tri thức, Chuyến bay từ vựng, sao và quà.

IELTS và SAT nằm chung một app.

## Capabilities and Constraints

- Khách (chưa đăng nhập) dùng ngay: Từ vựng, Reading, Luyện câu, Writing (xem đề, viết bài), luyện theo dạng IELTS, SAT Math, SAT Reading & Writing, Du ngoạn, Du học. Cần tài khoản: Listening, Speaking, Thi thử, Đọc báo song ngữ, Cộng đồng, lớp học (nguồn: `src/lib/access/member-gate.ts`, đối chiếu 20/11/2026).
- Tài khoản mới được tặng 14 ngày gói Plus (`WELCOME_DAYS`).
- Expo / React Native Web, deploy Vercel; tên miền `band9-ielts.vercel.app` và `9band.com`.
- Giọng phát âm từ vựng: Aoede mặc định; còn có Sarah, Adam và Emma (Anh–Anh) để chọn.
- Ngoài IELTS và SAT, app có từ vựng và ngữ pháp tiếng Trung (HSK) và tiếng Nhật (JLPT), thêm luyện HSA tiếng Anh; TOEIC/TOEFL ghi "Đang cập nhật".

## Brand Commitments

- Tên **Band 9**, logo Band 9 và màu **vàng kim** (đổi thương hiệu 01/10/2026) phải giữ nguyên trên trang giới thiệu.
- Không bắt chước nhận diện TID (đã bị bắt sửa trước đây).

## Evidence on Hand

- Ảnh chụp thật các màn trong app (Du ngoạn, màn học từ, luyện thi) có thể chụp từ bản đang chạy.
- Số liệu nội dung đã đếm lại từ dữ liệu ngày 20/11/2026: 1.917 bài đọc (1.081 IELTS, 836 SAT), 8.500 từ IELTS theo 50 chủ đề, 245 bài báo song ngữ, 28 gia sư AI Speaking, 1.763 video. Các con số trên trang `/intro` (151 bộ đề Math, 3.232 câu toán, 60 đề Writing) chưa đếm lại.
- Chưa có lời chứng thực, số người dùng hay điểm thi của học viên. Không được bịa.

## Product Principles

- Cho thấy, không kể: trang đưa ra màn thật của app (câu sai được chỉ ra, nhân vật trò chuyện) thay vì khẩu hiệu.
- Ít chữ: học sinh đọc lướt trên điện thoại.
- Thật thà về giới hạn: nói rõ phần nào mở cho khách, phần nào cần tài khoản.
- Không số liệu giả, không lời chứng thực bịa.
