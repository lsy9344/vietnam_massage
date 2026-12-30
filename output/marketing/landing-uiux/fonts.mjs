// 페이지에 쓰는 글자만 남긴 글꼴을 만든다: node fonts.mjs
// 한국어 문구에 새 글자를 넣었을 때만 다시 돌리면 된다(build.mjs가 빠진 글자를 알려 준다).
// fonttools가 필요하다: pip install fonttools brotli. 다른 곳에 있으면 PYFTSUBSET=/경로/pyftsubset
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ko from "./src/copy.ko.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const latin = join(here, "fonts");
const korean = join(here, "../cold-film/fonts");
const to = join(here, "media/fonts");
mkdirSync(to, { recursive: true });
const cut = (file, out, unicodes) =>
  execFileSync(process.env.PYFTSUBSET ?? "pyftsubset", [file, `--unicodes=${unicodes}`, "--flavor=woff2", "--layout-features=kern,liga,calt,ccmp,locl,mark,mkmk,case", `--output-file=${join(to, out)}`]);

// 라틴 + 베트남어 전체. 문구를 고쳐도 다시 자를 필요가 없다.
const vietnamese = "U+0020-007E,U+00A0-00FF,U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0309,U+0323,U+1EA0-1EF9,U+2010-2014,U+2018-201D,U+2022,U+2026,U+20AB,U+2192,U+2212";
for (const [name, weight] of [["Regular", 400], ["SemiBold", 600], ["ExtraBold", 800]]) cut(join(latin, `BeVietnamPro-${name}.ttf`), `bevietnam-${weight}.woff2`, vietnamese);

const hangul = [...new Set(JSON.stringify(ko))].filter((letter) => /[\u3000-\u303f\u3130-\u318f\uac00-\ud7a3]/.test(letter)).sort().join("");
const codes = [...hangul].map((letter) => `U+${letter.codePointAt(0).toString(16)}`).join(",");
for (const [name, weight] of [["Regular", 400], ["SemiBold", 600], ["Bold", 800]]) cut(join(korean, `Pretendard-${name}.otf`), `pretendard-${weight}.woff2`, codes);
writeFileSync(join(to, "pretendard.txt"), hangul);
copyFileSync(join(latin, "OFL-BeVietnamPro.txt"), join(to, "OFL-BeVietnamPro.txt"));
copyFileSync(join(korean, "OFL-Pretendard.txt"), join(to, "OFL-Pretendard.txt"));
console.log(`글꼴 완료: 한글 ${hangul.length}자`);
