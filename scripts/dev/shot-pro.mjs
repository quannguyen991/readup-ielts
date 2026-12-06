// scripts/dev/shot-pro.mjs
// Chụp ảnh giao diện Band 9 độ phân giải cao, tự động mở MemberGate nếu có
import { chromium } from 'file:///D:/Claude/fb-group-poster/node_modules/playwright-core/index.mjs';

const [url, out, w = '1440', h = '900', full = '0', wait = '3000'] = process.argv.slice(2);

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true
});

const page = await browser.newPage({
  viewport: { width: +w, height: +h },
  deviceScaleFactor: 2
});

page.on('pageerror', () => {});

await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(async () => {
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
});

await page.waitForTimeout(+wait);

// Mở khoá MemberGate chính xác
const unlockResult = await page.evaluate(() => {
  const allLeafs = Array.from(document.querySelectorAll('*')).filter(el => el.children.length === 0);
  const gateTitle = allLeafs.find(el => (el.innerText || '').trim().includes('KHU THÀNH VIÊN'));
  if (!gateTitle) return { gated: false };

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
      return { gated: true, unlocked: true };
    }
    curr = parent;
  }
  return { gated: true, unlocked: false };
});

await page.waitForTimeout(1500);

await page.screenshot({ path: out, fullPage: full === '1' });
await browser.close();
console.log('OK', out, unlockResult);
