// 문자·Zalo·메신저에 링크를 붙였을 때 뜨는 그림(1200×630)을 만든다: node build.mjs && node og.mjs && node build.mjs
// 만들어 둔 페이지의 첫 화면에서 장부 줄과 휴대전화만 남겨 찍는다. 제목과 설명은 메신저가 따로 보여 준다.
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const { chromium } = createRequire(join(here, "../../../package.json"))("@playwright/test");

const card = `
  .skip, .top, .to, .who, .hero-say, .stamp, main > :not(.hero), .foot, .bar { display: none !important; }
  .hero { display: block; position: relative; max-width: none; height: 630px; padding: 22px 60px 0; overflow: hidden; }
  .claim { font-size: 122px; }
  .row:first-child { border-top: 0; }
  .row--ask { margin: 0; border-bottom: 0; }
  .hero-look { display: block; position: absolute; right: 60px; top: 424px; margin: 0; }
  .hero .phone { width: 300px; height: 300px; margin: 0; }`;

const browser = await chromium.launch();
await Promise.all([["vi", ""], ["ko", "ko/"]].map(async ([lang, folder]) => {
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`file://${join(here, "dist", folder, "index.html")}`, { waitUntil: "load" });
  await page.addStyleTag({ content: card });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await page.screenshot({ path: join(here, "media", `og-${lang}.jpg`), type: "jpeg", quality: 90 });
}));
await browser.close();
console.log("og 완료");
