// 페이지를 만든다: node build.mjs            → dist/ (미리보기, 빠진 값은 알려만 준다)
//                 node build.mjs --release  → 이름·주소·연락처가 비어 있으면 만들지 않는다
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ko from "./src/copy.ko.mjs";
import vi from "./src/copy.vi.mjs";
import { renderPage } from "./src/page.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const config = JSON.parse(readFileSync(join(here, "site.config.json"), "utf8"));
const release = process.argv.includes("--release");

const missing = [
  config.brandIsWorkingTitle && `brand: "${config.brand}"은 가칭입니다. 정한 이름을 넣고 brandIsWorkingTitle을 false로 바꾸세요.`,
  !config.siteUrl && "siteUrl: 페이지를 올릴 주소. 비어 있으면 문자·Zalo에서 미리보기 그림이 뜨지 않습니다.",
  !config.zalo && !config.phone && !config.email && "zalo, phone, email: 하나 이상 있어야 문의를 받을 수 있습니다."
].filter(Boolean);
// 비어 있어도 만들 수 있는 값
const optional = ["vi", "ko"].filter((lang) => !config.sender[lang]).map((lang) => `sender.${lang}: 누가 보냈는지 한 줄. 비어 있으면 그 줄 없이 나옵니다(배포는 됩니다).`);
if (missing.length || optional.length) console.log(`비어 있는 값 (site.config.json)\n- ${[...missing, ...optional].join("\n- ")}`);
if (missing.length && release) process.exit(1);

const cut = readFileSync(join(here, "media/fonts/pretendard.txt"), "utf8");
const newLetters = [...new Set(JSON.stringify(ko))].filter((letter) => /[\uac00-\ud7a3]/.test(letter) && !cut.includes(letter));
if (newLetters.length) console.log(`한국어 글꼴에 없는 글자: ${newLetters.join("")} → node fonts.mjs를 다시 돌리세요.`);

/** WebP 머리글에서 가로세로를 읽는다(손실 압축 VP8과 투명 있는 VP8X). */
function webpSize(file) {
  const data = readFileSync(file);
  if (data.toString("latin1", 12, 16) === "VP8X") return [1 + data.readUIntLE(24, 3), 1 + data.readUIntLE(27, 3)];
  return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
}

const images = ["ktv-4", "month", "ledger-w", "poster"];
const weights = [400, 600, 800];
const koreanFaces = weights.map((weight) =>
  `@font-face { font-family: "Pretendard Cut"; src: url(media/fonts/pretendard-${weight}.woff2) format("woff2"); font-weight: ${weight}; font-display: swap; }`).join("\n");

// 같은 이름은 덮어쓰고, 아무것도 지우지 않는다.
const dist = join(here, "dist");
for (const [copy, folder] of [[vi, ""], [ko, "ko/"]]) {
  const { lang } = copy;
  const out = join(dist, folder);
  mkdirSync(join(out, "media/fonts"), { recursive: true });
  const put = (from, to) => cpSync(join(here, from), join(out, to));
  for (const name of images) put(`media/${name}-${lang}.webp`, `media/${name}.webp`);
  put(`media/film-${lang}.mp4`, "media/film.mp4");
  if (existsSync(join(here, `media/og-${lang}.jpg`))) put(`media/og-${lang}.jpg`, "media/og.jpg");
  put("src/icon.svg", "media/icon.svg");
  for (const font of [...weights.map((weight) => `bevietnam-${weight}.woff2`), "OFL-BeVietnamPro.txt", ...(lang === "ko" ? [...weights.map((weight) => `pretendard-${weight}.woff2`), "OFL-Pretendard.txt"] : [])]) put(`media/fonts/${font}`, `media/fonts/${font}`);
  put("src/site.js", "site.js");
  writeFileSync(join(out, "site.css"), readFileSync(join(here, "src/site.css"), "utf8") + (lang === "ko" ? `\n${koreanFaces}\n` : ""));
  const sizes = Object.fromEntries(images.map((name) => [name, webpSize(join(here, `media/${name}-${lang}.webp`))]));
  writeFileSync(join(out, "index.html"), renderPage({ copy, config, release, siteUrl: config.siteUrl && new URL(folder, config.siteUrl.replace(/\/?$/, "/")).href, sizes }));
}
console.log(`dist 완료${release ? " (배포용)" : " (미리보기)"}`);
