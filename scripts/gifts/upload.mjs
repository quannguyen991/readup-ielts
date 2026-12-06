// Tải 10 PDF quà tặng lên kho RIÊNG TƯ `gifts` của Supabase.
// Dùng:  node scripts/gifts/upload.mjs [thư-mục-PDF]
//   mặc định thư mục: D:\Claude\band9-qua-tang\out
// Cần EXPO_PUBLIC_SUPABASE_URL và SUPABASE_SERVICE_KEY trong .env.local.
// Chạy lại được: file đã có sẽ bị ghi đè (upsert), kho đã có thì bỏ qua bước tạo.
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const root = path.resolve(import.meta.dirname, '..', '..');
const env = Object.fromEntries(
  fs
    .readFileSync(path.join(root, '.env.local'), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]),
);
const url = env.EXPO_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_KEY;
if (!url || !key) throw new Error('Thiếu EXPO_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_KEY trong .env.local');

const dir = process.argv[2] ?? 'D:\\Claude\\band9-qua-tang\\out';
const BUCKET = 'gifts';
const admin = createClient(url, key, { auth: { persistSession: false } });

const { data: buckets, error: listErr } = await admin.storage.listBuckets();
if (listErr) throw listErr;
if (!buckets.some((b) => b.name === BUCKET)) {
  const { error } = await admin.storage.createBucket(BUCKET, { public: false, fileSizeLimit: 52428800 });
  if (error) throw error;
  console.log('Đã tạo kho riêng tư', BUCKET);
} else {
  const found = buckets.find((b) => b.name === BUCKET);
  if (found.public) throw new Error('Kho gifts đang để CÔNG KHAI — dừng lại, cần chuyển sang riêng tư.');
}

// Bộ tài liệu nằm ở gốc kho; sách trọn bộ (đã dán logo) nằm trong thư mục `sach/`.
const booksDir = process.argv[3] ?? path.join(path.dirname(dir), 'books-out');
const jobs = [];
for (const f of fs.readdirSync(dir).filter((x) => /^\d\d-.*\.pdf$/.test(x)).sort()) jobs.push({ src: path.join(dir, f), key: f });
if (fs.existsSync(booksDir)) {
  for (const f of fs.readdirSync(booksDir).filter((x) => /^\d\d-.*\.pdf$/.test(x)).sort()) jobs.push({ src: path.join(booksDir, f), key: `sach/${f}` });
}
if (jobs.length === 0) throw new Error('Không thấy PDF nào trong ' + dir);
for (const j of jobs) {
  const body = fs.readFileSync(j.src);
  const { error } = await admin.storage.from(BUCKET).upload(j.key, body, { contentType: 'application/pdf', upsert: true });
  if (error) throw new Error(`${j.key}: ${error.message}`);
  console.log('OK', j.key, (body.length / 1048576).toFixed(1) + ' MB');
}
console.log('Xong', jobs.length, 'file.');
