// 페이지에 쓰는 그림을 실제 화면 마크업과 영상에서 다시 뽑는다: node media.mjs (일부만: node media.mjs ktv-4 month)
// 화면 원본은 ../cold-film/screens(원장·월 KPI)와 ./screens(KTV 휴대전화)이고 사람·금액·시각은 모두 예시다.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const film = join(here, "../cold-film/screens");
const { chromium } = createRequire(join(here, "../../../package.json"))("@playwright/test");
const tmp = join(tmpdir(), `landing-media-${process.pid}`);
mkdirSync(tmp, { recursive: true });

const webp = (from, to, quality = 84) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", from, "-c:v", "libwebp", "-quality", String(quality), "-compression_level", "6", to]);

const now = "[data-ledger-now]";

const jobs = [
  // 원장(태블릿부터 보인다): "지금" 선 앞뒤 세 건. 결제 표시가 잘리지 않는 폭으로 뽑는다.
  { name: "ledger-w", page: "calls", from: film, width: 1120, scale: 1.8, clip: [`li:has(+ li + ${now})`, now, `${now} + li`] },
  // 월 보고서: 휴대전화에서는 위 두 카드만 보인다
  { name: "month", page: "monthly", from: film, width: 400, scale: 2.5, clip: ["[data-kpi='paid']", "[data-kpi='monthly']"] },
  // Linh의 휴대전화(첫 화면과 체험의 넷째 단계): 오늘 한 콜 수와 수당이 맨 위에 오도록 내린 상태
  { name: "ktv-4", page: "today", from: join(here, "screens"), width: 390, height: 740, scale: 2, top: ".bg-accent-mint" }
];

const only = process.argv.slice(2);
const chosen = only.length ? jobs.filter(({ name }) => only.includes(name)) : jobs;

const browser = await chromium.launch();
await Promise.all(["vi", "ko"].flatMap((lang) => chosen.map(async ({ name, page: file, from, width, height = 1200, scale, clip, top }) => {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  const page = await context.newPage();
  await page.goto(`file://${join(from, lang, `${file}.html`)}`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  // 화면 아래에 떠 있는 메뉴가 잘라 낸 그림을 가리지 않게 한다.
  if (clip) await page.addStyleTag({ content: "nav,.shell-dock{display:none!important}" });
  if (top) await page.evaluate((selector) => scrollTo(0, document.querySelector(selector).getBoundingClientRect().top - 12), top);
  // 요소 여럿을 한 장에 담는 영역
  const box = clip && await page.evaluate((selectors) => {
    const boxes = selectors.map((selector) => {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`화면에서 찾지 못함: ${selector}`);
      return element.getBoundingClientRect();
    });
    const x = Math.min(...boxes.map((b) => b.left));
    const y = Math.min(...boxes.map((b) => b.top)) + scrollY;
    return { x, y, width: Math.max(...boxes.map((b) => b.right)) - x, height: Math.max(...boxes.map((b) => b.bottom)) + scrollY - y };
  }, clip);
  const png = join(tmp, `${name}-${lang}.png`);
  await page.screenshot({ path: png, ...(box ? { clip: box, fullPage: true } : {}) });
  webp(png, join(here, "media", `${name}-${lang}.webp`));
  await context.close();
})));
await browser.close();

// 영상이 돌기 전에 보이는 그림: TV, 원장, 휴대전화가 한눈에 들어오는 순간
for (const lang of only.length && !only.includes("poster") ? [] : ["vi", "ko"]) {
  const png = join(tmp, `poster-${lang}.png`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "12.8", "-i", join(here, "media", `film-${lang}.mp4`), "-frames:v", "1", png]);
  webp(png, join(here, "media", `poster-${lang}.webp`), 80);
}
rmSync(tmp, { recursive: true });
console.log("media 완료");
