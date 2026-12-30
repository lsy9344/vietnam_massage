// Vercel에 올릴 폴더를 만든다: node vercel-make.mjs dist <저장소 밖의 새 폴더>
// 페이지가 실제로 부르는 파일만 담고, 미리보기 메모를 뺀다. 주소(siteUrl)가 비어 있으면 멈춘다.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"; import { dirname, join } from "node:path";
const [dist, out] = process.argv.slice(2); if (existsSync(out)) throw new Error(`이미 있는 폴더: ${out}`);
for (const lang of ["", "ko/"]) {
  const from = join(dist, lang), to = join(out, "public", lang); let html = readFileSync(join(from, "index.html"), "utf8");
  html = html.replace(/\s*<p class="todo"[^>]*>[\s\S]*?<\/p>/g, ""); if (/미리보기에만|site\.config/.test(html)) throw new Error("미리보기 메모가 남아 있음");
  const og = html.match(/property="og:image" content="([^"]+)"/)[1]; if (!og.startsWith("https://")) throw new Error(`미리보기 그림 주소가 비어 있음: ${og}`);
  const text = [html, ...["site.css", "site.js"].map((f) => readFileSync(join(from, f), "utf8"))].join("\n");
  const media = [...new Set(text.match(/media\/[\w./-]+\.(?:webp|jpg|png|svg|mp4|woff2)/g))]; const rights = ["media/fonts/OFL-BeVietnamPro.txt", ...(lang ? ["media/fonts/OFL-Pretendard.txt"] : [])];
  for (const f of ["site.css", "site.js", ...media, ...rights]) { mkdirSync(dirname(join(to, f)), { recursive: true }); cpSync(join(from, f), join(to, f)); }
  writeFileSync(join(to, "index.html"), html); console.log(`/${lang} 파일 ${3 + media.length + rights.length}개, 미리보기 그림 ${og}`);
}
// 상호가 가칭인 동안은 검색에 나오지 않게 한다. /ko는 /ko/로 보낸다(파일 주소가 상대 주소라 끝 빗금이 있어야 한다).
writeFileSync(join(out, "vercel.json"), JSON.stringify({ $schema: "https://openapi.vercel.sh/vercel.json", trailingSlash: true, headers: [{ source: "/(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }] }, null, 2) + "\n");
