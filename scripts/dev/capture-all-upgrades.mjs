// scripts/dev/capture-all-upgrades.mjs
// Chụp toàn bộ giao diện mới nâng cấp của Band 9 (Speaking neon, Listening Hôm nay, Tiếng Nhật Kanji/Ngữ pháp, SAT, Writing, Vocab)
import { chromium } from 'file:///D:/Claude/fb-group-poster/node_modules/playwright-core/index.mjs';
import path from 'node:path';

const ARTIFACT_DIR = 'C:/Users/admin/.gemini/antigravity/brain/ce03ae46-3d1a-43b5-9bd8-42396a02dcea';

const PAGES = [
  {
    name: '01_speaking_hom_nay.png',
    url: 'https://9band.com/speaking',
    title: 'Speaking Luyện theo kiểu Hôm nay'
  },
  {
    name: '02_speaking_bai_mau_neon.png',
    url: 'https://9band.com/speaking/mau',
    title: 'Speaking Bài mẫu khung Neon & 69 Icon Pixel'
  },
  {
    name: '03_speaking_giao_tiep.png',
    url: 'https://9band.com/speaking/giao-tiep',
    title: 'Speaking 10 Nhóm giao tiếp phản xạ'
  },
  {
    name: '04_speaking_topics.png',
    url: 'https://9band.com/speaking/topics',
    title: 'Speaking 24 Chủ đề luyện nói chuyên sâu'
  },
  {
    name: '05_listening_hom_nay.png',
    url: 'https://9band.com/listening',
    title: 'Listening Thư viện đề kiểu Hôm nay'
  },
  {
    name: '06_listening_cambridge_sets.png',
    url: 'https://9band.com/listening/sets',
    title: 'Listening Bộ đề Cambridge 17-21'
  },
  {
    name: '07_tieng_nhat_kanji_n5_n1.png',
    url: 'https://9band.com/kanji-nhat',
    title: 'Tiếng Nhật Kanji N5-N1 (2.383 chữ)'
  },
  {
    name: '08_tieng_nhat_ngu_phap_n5_n1.png',
    url: 'https://9band.com/ngu-phap-nhat',
    title: 'Tiếng Nhật Ngữ pháp N5-N1 (127 mẫu)'
  },
  {
    name: '09_digital_sat_prep.png',
    url: 'https://9band.com/sat',
    title: 'Digital SAT Lộ trình 1500+ & Math Desmos'
  },
  {
    name: '10_writing_hub_2_bac.png',
    url: 'https://9band.com/write',
    title: 'Writing Hub Luyện viết 2 Bậc (Dịch & Viết)'
  },
  {
    name: '11_writing_samples_band9.png',
    url: 'https://9band.com/write/samples',
    title: 'Writing Thư viện bài mẫu Band 8.5-9.0'
  },
  {
    name: '12_vocabulary_fsrs.png',
    url: 'https://9band.com/vocabulary',
    title: 'Vocabulary Thuật toán FSRS & Dự báo 7 ngày'
  },
  {
    name: '13_bilingual_reading.png',
    url: 'https://9band.com/bilingual',
    title: 'Đọc báo song ngữ 245 bài báo quốc tế'
  },
  {
    name: '14_ielts_practice_neon.png',
    url: 'https://9band.com/practice',
    title: 'IELTS Practice Hub Icon Neon Vũ trụ 3D'
  }
];

async function run() {
  console.log('🚀 Khởi động Chrome headless chụp ảnh giao diện nâng cấp...');
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });

  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2
  });

  page.on('pageerror', () => {});

  for (let i = 0; i < PAGES.length; i++) {
    const item = PAGES[i];
    const outPath = path.join(ARTIFACT_DIR, item.name);
    console.log(`[${i + 1}/${PAGES.length}] Đang mở ${item.url} (${item.title})...`);

    try {
      await page.goto(item.url, { waitUntil: 'networkidle', timeout: 35000 }).catch(async () => {
        await page.goto(item.url, { waitUntil: 'load', timeout: 20000 });
      });

      await page.waitForTimeout(2500);

      // Mở MemberGate nếu có
      await page.evaluate(() => {
        const allLeafs = Array.from(document.querySelectorAll('*')).filter(el => el.children.length === 0);
        const gateTitle = allLeafs.find(el => (el.innerText || '').trim().includes('KHU THÀNH VIÊN'));
        if (gateTitle) {
          let curr = gateTitle;
          while (curr && curr.parentElement && curr.parentElement !== document.body) {
            const parent = curr.parentElement;
            if (parent.children.length === 2) {
              const child0 = parent.children[0];
              const child1 = parent.children[1];
              const gateScreen = curr === child0 ? child0 : child1;
              const content = curr === child0 ? child1 : child0;
              gateScreen.style.display = 'none';
              content.style.display = 'flex';
              content.style.visibility = 'visible';
              content.style.opacity = '1';
              break;
            }
            curr = parent;
          }
        }
      });

      await page.waitForTimeout(1000);

      await page.screenshot({ path: outPath, fullPage: false });
      console.log(`   ✅ Đã chụp: ${item.name}`);
    } catch (err) {
      console.error(`   ❌ Lỗi khi chụp ${item.url}:`, err.message);
    }
  }

  await browser.close();
  console.log('🎉 Hoàn thành toàn bộ bộ ảnh giao diện mới!');
}

run().catch(console.error);
