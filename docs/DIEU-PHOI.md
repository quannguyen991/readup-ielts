# Điều phối: Claude làm chủ, Codex và Antigravity làm việc

Claude là người quyết định: chọn việc, viết phiếu, giao, rồi **kiểm kết quả trước khi coi là xong**. Codex và Antigravity không tự chọn việc và không tự commit/deploy.

## Phân vai

| Ai | Giao việc gì | Không giao |
|---|---|---|
| **Codex** (`codex exec`) | Code theo phiếu rõ phạm vi, sinh nội dung hàng loạt bằng script, sửa test/typecheck, dựng bài/đề | Quyết định kiến trúc, đụng thương hiệu, deploy |
| **Antigravity** (`agy -p`) | Việc trên trình duyệt (ChatGPT/Flow/Maps lấy ảnh, video), chụp và soi giao diện thật, lên lịch đăng (manifest `status: ready`) | Sửa logic chấm điểm, đụng key/`.env` |
| **Claude** | Phân tích, thiết kế, phiếu, review diff, chạy `typecheck` + `npm test`, commit, deploy | — |

## Luật chung
1. Mỗi phiếu = một việc, một danh sách file được phép sửa. Ngoài danh sách thì cấm.
2. Chạy trên **worktree riêng** (`git worktree add ../b9-<phieu> -b task/<phieu>`), không chạy thẳng trên thư mục chính (đang có nhiều file sửa dở).
3. Nhân viên phải để lại `tasks/done/<phieu>.md`: đã làm gì, file nào đổi, lệnh kiểm đã chạy và kết quả thật.
4. Claude đọc diff + chạy lại `npm run typecheck` và `npm test` rồi mới merge. Báo "xong" mà chưa kiểm lại thì không tính.
5. Bất di bất dịch: đáp án SAT Math tính bằng code; không bịa số liệu/lời chứng thực; cấm phông Be Vietnam Pro; không bắt chước TID; key chỉ ở server/`.env.local`.
6. Bật trang bảo trì trước khi sửa/deploy trên HoaiDuc.
7. Tối đa 2 nhân viên chạy song song.

## Phiếu việc (`tasks/inbox/<ngày>-<tên>.md`)
```
# <tên việc>
Giao cho: codex | antigravity
Mục tiêu: một câu.
File được sửa: ...
Không được đụng: ...
Cách kiểm xong: lệnh + kết quả mong đợi.
Bối cảnh: đọc AGENTS.md, PRODUCT.md, docs/...
```

## Lệnh giao
```
# Codex
codex exec -C ../b9-<phieu> --full-auto "Đọc tasks/inbox/<phieu>.md và làm đúng phiếu. Ghi báo cáo vào tasks/done/<phieu>.md."

# Antigravity
agy -p "Đọc tasks/inbox/<phieu>.md và làm đúng phiếu." --mode accept-edits --add-dir ../b9-<phieu>
```
