import { FLOOR, floorPaths } from "./pencil.mjs";
import { tally } from "./tally.mjs";

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");

// 기호는 글자가 아니라 그림으로 넣는다. 휴대전화가 ▶ 같은 글자를 이모지로 바꾸기 때문이다.
const ring = '<circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.8"/>';
const SYMBOL = {
  dot: '<circle cx="8" cy="8" r="6"/>',
  free: `${ring}<circle cx="8" cy="8" r="2.6"/>`,
  half: `${ring}<path d="M8 2.4a5.6 5.6 0 0 0 0 11.2z"/>`,
  use: '<path d="M8 1.4 14.6 8 8 14.6 1.4 8z"/>',
  warn: '<path d="M8 2 14.8 13.8H1.2z"/>',
  check: '<path d="m2.8 8.6 3.5 3.5 7-7.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  play: '<path d="M4 2.2v11.6L13.6 8z"/>',
  pause: '<path d="M3.6 2.6h3v10.8h-3zM9.4 2.6h3v10.8h-3z"/>',
  sound: '<path d="M1.6 5.8h2.6L8 2.6v10.8L4.2 10.2H1.6z"/><path d="M10.4 5.4a3.6 3.6 0 0 1 0 5.2M12.4 3.4a6.4 6.4 0 0 1 0 9.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  mute: '<path d="M1.6 5.8h2.6L8 2.6v10.8L4.2 10.2H1.6z"/><path d="m10.6 6 4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  again: '<path d="M13.2 8.6a5.3 5.3 0 1 1-1.7-4.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M13.6 1.6v4.2H9.4z"/>',
  minus: '<path d="M3 8h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  plus: '<path d="M3 8h10M8 3v10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  next: '<path d="M2.6 8h10M8.6 3.8 12.8 8l-4.2 4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
};
const icon = (name, className = "") => `<svg class="i ${className}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${SYMBOL[name]}</svg>`;
const chip = (tone, name, label) => `<span class="chip chip--${tone}">${icon(name)}${label}</span>`;

export function renderPage({ copy: t, config, release, siteUrl, sizes }) {
  const { lang } = t;
  const demo = (role) => esc(`${config.demoUrl}/sign-in?${role ? `demo=${role}&` : ""}lang=${lang}`);
  const zaloUrl = config.zalo && (config.zalo.startsWith("http") ? config.zalo : `https://zalo.me/${config.zalo.replace(/\D/g, "")}`);
  const claimText = `${t.hero.claim.map((line) => line.join("")).join(", ")}. ${t.hero.ask}`;
  const floor = floorPaths(3);
  const room = (no) => {
    const [x, y, w, h] = FLOOR.rooms[no];
    const pct = (value, total) => `${((value / total) * 100).toFixed(2)}%`;
    return `left:${pct(x + 18, FLOOR.width)};top:${pct(y + 10, FLOOR.height)};width:${pct(w - 36, FLOOR.width)};height:${pct(h - 20, FLOOR.height)}`;
  };
  const roomState = (tone, name, label, left, who) =>
    `<span class="rm-state"><span class="st st--${tone}">${icon(name)}<span>${label}</span></span>${left ? `<b class="rm-left">${fill(t.demo.room.left, { n: left })}</b>` : ""}${who ? `<span class="rm-who">${who}</span>` : ""}</span>`;
  const size = (name) => `width="${sizes[name][0]}" height="${sizes[name][1]}"`;
  const image = (name, alt, loading = "lazy") => `<img src="media/${name}.webp" ${size(name)} alt="${esc(alt)}" ${loading === "lazy" ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`;
  const picture = (small, large, alt, from = 1024) =>
    `<picture><source media="(min-width: ${from}px)" srcset="media/${large}.webp" ${size(large)}>${image(small, alt)}</picture>`;
  const go = (role, label) => `<a class="btn btn--line" href="${demo(role)}">${label}</a>`;
  /** 장부 두 줄: 글은 왼쪽, 획은 오른쪽 끝. off는 수가 모자란 줄이다. */
  const claim = (lines, seed, off = -1) => lines.map(([before, count, after], index) =>
    `<span class="row${index === off ? " row--off" : ""}"><span>${before}<b>${count}</b>${after}</span>${tally(count, { seed: seed + index, missing: index === off })}</span>`).join(" ");
  const number = (key, label, value) =>
    `<span class="num"><button type="button" data-step-by="-1" data-for="${key}" aria-label="${label}: ${t.final.less}">${icon("minus")}</button><input id="n-${key}" data-count="${key}" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${value}" aria-label="${label}"><button type="button" data-step-by="1" data-for="${key}" aria-label="${label}: ${t.final.more}">${icon("plus")}</button></span>`;

  const contacts = [
    zaloUrl && `<a class="btn btn--paper" href="${esc(zaloUrl)}" data-send="zalo">${t.final.sendZalo}</a>`,
    config.phone && `<a class="btn btn--line" href="sms:${config.phone.replace(/[^\d+]/g, "")}" data-send="sms">${t.final.sendSms}</a>`,
    config.phone && `<a class="btn btn--line" href="tel:${config.phone.replace(/[^\d+]/g, "")}">${fill(t.final.call, { phone: config.phone })}</a>`,
    config.email && `<a class="btn btn--line" href="mailto:${config.email}?subject=${encodeURIComponent(t.final.mailSubject)}" data-send="mail">${t.final.sendMail}</a>`
  ].filter(Boolean);
  const absolute = (path) => (siteUrl ? new URL(path, siteUrl).href : path);
  const step = (name, inner, after = "") => `
        <div class="step" data-step="${name}"${after ? ` data-after="${esc(after)}"` : ""} hidden>${inner}
        </div>`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(`${config.brand}, ${t.title}`)}</title>
<meta name="description" content="${esc(t.description)}">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(claimText)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:image" content="${esc(absolute("media/og.jpg"))}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${lang === "ko" ? "ko_KR" : "vi_VN"}">
${siteUrl ? `<meta property="og:url" content="${esc(siteUrl)}">\n<link rel="canonical" href="${esc(siteUrl)}">\n` : ""}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="media/icon.svg" type="image/svg+xml">
<link rel="preload" href="media/fonts/bevietnam-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="media/fonts/bevietnam-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
<script>document.documentElement.classList.add("js")</script>
</head>
<body>
<a class="skip" href="#thu">${t.skip}</a>

<header class="top wrap">
  <a class="brand" href="#top">${tally(5, { seed: 7 })}<span>${config.brand}</span></a>
  <a class="lang" href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a>
</header>

<main id="top">
<section class="hero wrap">
  <p class="to" data-to hidden>${t.hero.to} <b data-shop></b></p>
  <p class="who">${t.hero.who}</p>
  <h1 class="claim">${claim(t.hero.claim, 3, 1)} <span class="row row--ask">${t.hero.ask}</span></h1>
  <div class="hero-say">
    <p class="sub">${t.hero.sub}</p>
    <p class="cta" data-cta><a class="btn btn--pen" href="${demo()}">${t.tryNow}</a><a class="btn btn--line" href="#lien-he">${t.askPrice}</a></p>
    <p class="fine">${t.hero.note}</p>
  </div>
  <div class="hero-look">
    <p class="stamp"><b>${t.hero.time}</b>${t.hero.scene}</p>
    <div class="phone">${image("ktv-4", t.hero.alt, "eager")}</div>
  </div>
</section>

<section class="film" id="phim" aria-labelledby="phim-h">
  <div class="wrap">
    <div class="film-head">
      <h2 id="phim-h">${t.film.h2}</h2>
      <p class="lead">${t.film.lead}</p>
    </div>
    <div class="film-box">
      <div class="screen">
        <video poster="media/poster.webp" width="720" height="1280" preload="none" muted playsinline controls aria-label="${esc(t.film.about)}"><source src="media/film.mp4" type="video/mp4"></video>
        <button class="screen-tap" type="button" data-film="toggle" aria-label="${t.film.play}" hidden><span>${icon("play")}</span></button>
        <a class="screen-cta" href="${demo()}" hidden>${t.tryNow}</a>
      </div>
      <p class="film-ctl" hidden>
        <button type="button" data-film="sound" data-state="on" data-on="${t.film.sound}" data-off="${t.film.mute}" data-again="${t.film.again}">${icon("sound", "is-on")}${icon("mute", "is-off")}${icon("again", "is-again")}<span>${t.film.sound}</span></button>
        <button type="button" data-film="pause" data-off="${t.film.pause}" data-on="${t.film.play}">${icon("pause", "when-on")}${icon("play", "when-off")}<span>${t.film.play}</span></button>
      </p>
      <p class="film-credit">${t.film.music.replace("CC BY 4.0", '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>').replace("“Horizons”", '<a href="https://freemusicarchive.org/music/beat-mekanik/single/horizons-1/">“Horizons”</a>')}</p>
    </div>
    <ol class="asks">
      ${t.film.lines.map(([question, answer]) => `<li><span class="asks-line"><span>${question}</span><b>${answer}</b></span></li>`).join("\n      ")}
    </ol>
  </div>
</section>

<section class="try" id="thu" aria-labelledby="thu-h">
  <div class="wrap">
    <div class="try-head">
      <h2 id="thu-h">${t.demo.h2}</h2>
      <p class="lead">${t.demo.lead}</p>
    </div>
    <div class="book" data-demo>
      <p class="book-top"><span>${t.demo.book} <span data-shop></span></span><span class="tua"><span>${t.demo.who} <b data-tua data-text="${esc(t.demo.tua)}">${fill(t.demo.tua, { n: 4 })}</b></span>${tally(4, { seed: 12, growing: true, className: "tally--grow" })}</span></p>
      <dl class="entry">
        <div><dt>${t.demo.cols.time}</dt><dd>21:00</dd></div>
        <div><dt>${t.demo.cols.guest}</dt><dd>${t.demo.guest}</dd></div>
        <div><dt>${t.demo.cols.course}</dt><dd>${t.demo.course}</dd></div>
        <div class="field is-set" data-field="ktv"><dt>${t.demo.fields.ktv}</dt><dd><span class="blank">?</span><span class="value">Linh</span></dd></div>
        <div class="field is-set" data-field="room"><dt>${t.demo.fields.room}</dt><dd><span class="blank">?</span><span class="value">301</span></dd></div>
        <div class="field is-set" data-field="pay"><dt>${t.demo.fields.pay}</dt><dd><span class="blank">?</span><span class="value" data-value>${t.demo.pay.cash}</span></dd></div>
      </dl>
      <div class="stage">${step("ktv", `
          <h3 class="say" tabindex="-1">${t.demo.ktv.ask}</h3>
          <div class="ktvs">
            ${t.demo.ktv.people.map((one) => `<button type="button" class="ktv" ${one.no ? `data-no="${esc(one.no)}"` : "data-yes"}><b>${one.name}</b><span class="ktv-done">${one.done}</span>${chip(one.state, { use: "use", soon: "warn", free: "dot" }[one.state], one.label)}<span class="ktv-time">${one.time}</span></button>`).join("\n            ")}
          </div>`)}${step("room", `
          <h3 class="say" tabindex="-1">${t.demo.room.ask}</h3>
          <div class="fp">
            <svg viewBox="0 0 ${FLOOR.width} ${FLOOR.height}" preserveAspectRatio="none" aria-hidden="true"><path d="${floor.walls}"/><path class="soft" d="${floor.lift}"/></svg>
            <span class="fp-lift">${t.demo.room.lift}</span><span class="fp-hall">${t.demo.room.hall}</span>
            <button type="button" class="rm" style="${room(303)}" data-no="${esc(t.demo.room.no303)}"><b class="rm-no">303</b>${roomState("use", "dot", t.demo.room.use, 25, "Mai")}</button>
            <button type="button" class="rm" style="${room(302)}" data-no="${esc(t.demo.room.no302)}"><b class="rm-no">302</b>${roomState("clean", "half", t.demo.room.clean)}</button>
            <button type="button" class="rm rm--301" style="${room(301)}" data-yes><b class="rm-no">301</b>${roomState("free", "free", t.demo.room.free)}${roomState("use", "dot", t.demo.room.use, 60, "Linh")}</button>
          </div>`, t.demo.room.yes)}${step("pay", `
          <h3 class="say" tabindex="-1">${t.demo.pay.ask}</h3>
          <div class="pays"><button type="button" class="pay" data-yes="${t.demo.pay.cash}">${t.demo.pay.cash}</button><button type="button" class="pay" data-yes="${t.demo.pay.bank}">${t.demo.pay.bank}</button></div>
          <p class="pay-chip">${chip("soon", "warn", t.demo.pay.unpaid)}${chip("free", "dot", t.demo.pay.paid)}</p>`)}${step("phone", `
          <p class="scene">${t.demo.phone.scene}</p>
          <h3 class="say" tabindex="-1">${t.demo.phone.ask}</h3>
          <button type="button" class="phone phone--tap" data-yes aria-label="${esc(t.demo.phone.open)}">
            ${image("ktv-today", t.demo.phone.alt)}
            <span class="phone-off">${t.demo.phone.open}</span>
          </button>`, t.demo.phone.yes)}
        <p class="hint" role="status" data-hint></p>
        <div class="done" data-done>
          <p class="claim claim--even" tabindex="-1">${claim(t.demo.done, 21)}</p>
          <p class="done-say">${t.demo.doneSay}</p>
          <p class="cta"><a class="btn btn--pen" href="${demo()}">${t.tryNow}</a><button type="button" class="text-btn" data-again hidden>${t.demo.again}</button></p>
        </div>
      </div>
    </div>
    <p class="fine">${t.demo.note}</p>
  </div>
</section>

<section class="settle" aria-labelledby="settle-h">
  <div class="wrap">
    <div class="settle-head">
      <h2 id="settle-h">${t.settle.h2}</h2>
      <p class="lead">${t.settle.lead}</p>
    </div>
    <div class="settle-sheet">
      <table class="sheet">
        <thead><tr><th scope="col">${t.settle.cols.ktv}</th><th scope="col" colspan="2">${t.settle.cols.tua}</th><th scope="col">${t.settle.cols.pay}</th></tr></thead>
        <tbody>
          ${t.settle.rows.map(([name, count, pay], index) => `<tr><th scope="row">${name}</th><td class="marks">${tally(count, { seed: 40 + index })}</td><td class="n">${count}</td><td class="n">${pay}</td></tr>`).join("\n          ")}
        </tbody>
        <tfoot><tr><th scope="row" colspan="2">${t.settle.total[0]}</th><td class="n">${t.settle.total[1]}</td><td class="n">${t.settle.total[2]}</td></tr></tfoot>
      </table>
      <p class="fine">${t.settle.note}</p>
    </div>
    <figure class="settle-shot"><figcaption>${t.settle.shot}</figcaption>${image("settle", t.settle.alt)}</figure>
    <div class="change">
      <div>
        <h3>${t.settle.change.h3}</h3>
        <p>${t.settle.change.p}</p>
      </div>
      <table class="sheet">
        <tbody>
          ${t.settle.change.rows.map(([name, count, pay], index) => `<tr${index ? ' class="is-off"' : ""}><th scope="row">${name}</th><td class="marks">${tally(count, { seed: 60 + index, missing: index === 1 })}</td><td class="n">${count}</td><td class="n">${pay}</td></tr>`).join("\n          ")}
        </tbody>
        <tfoot><tr><th scope="row" colspan="2">${t.settle.change.gap[0]}</th><td class="n">${t.settle.change.gap[1]}</td><td class="n">${t.settle.change.gap[2]}</td></tr></tfoot>
      </table>
    </div>
  </div>
</section>

<section class="owner" aria-labelledby="owner-h">
  <div class="wrap">
    <h2 id="owner-h">${t.owner.h2}</h2>
    <div class="phone phone--month">${picture("month", "month-w", t.owner.alt, 720)}</div>
    <div class="owner-list">
      <section><h3>${t.owner.profit.h3}</h3><p>${t.owner.profit.p}</p></section>
      <section><h3>${t.owner.trace.h3}</h3><p>${t.owner.trace.p}</p>
        <div class="trace"><p>${t.owner.trace.time}<br><b>${t.owner.trace.who}</b></p><p class="trace-to">${chip("free", "dot", t.owner.trace.from)}${icon("next")}<span class="vh">${t.owner.trace.arrow}</span>${chip("soon", "warn", t.owner.trace.to)}</p></div></section>
      <section><h3>${t.owner.lock.h3}</h3><p>${t.owner.lock.p}</p></section>
      ${go("admin", t.owner.go)}
    </div>
  </div>
</section>

<section class="roles" aria-labelledby="roles-h">
  <div class="wrap">
    <h2 id="roles-h">${t.roles.h2}</h2>
    <article class="role role--desk">
      <h3>${t.roles.desk.name}</h3>
      <div><p>${t.roles.desk.p}</p>${go("counter", t.roles.desk.go)}</div>
      <div class="shot">${picture("ledger-m", "ledger-w", t.roles.desk.alt)}</div>
    </article>
    <article class="role role--ktv">
      <h3>${t.roles.ktv.name}</h3>
      <div><p>${t.roles.ktv.p}</p>${go("therapist", t.roles.ktv.go)}</div>
      <div class="phone phone--pay">${image("ktv-pay", t.roles.ktv.alt)}</div>
    </article>
    <article class="role role--hall">
      <h3>${t.roles.hall.name}</h3>
      <div><p>${t.roles.hall.p}</p></div>
      <div class="shot shot--tv">${picture("tv-m", "tv-w", t.roles.hall.alt)}</div>
    </article>
    <p class="fine">${t.roles.note}</p>
  </div>
</section>

<section class="plain" aria-labelledby="start-h">
  <div class="wrap">
    <div class="start">
      <h2 id="start-h">${t.start.h2}</h2>
      <ol>${t.start.steps.map((text, index) => `<li><b aria-hidden="true">${index + 1}</b>${text}</li>`).join("")}</ol>
    </div>
    <div class="faq">
      <h2>${t.faq.h2}</h2>
      <div>${t.faq.items.map(([question, answer, noPrice]) => `
        <details><summary><span>${question}</span>${icon("plus")}</summary><p>${fill(answer, { price: config.price[lang] ? `${config.price[lang]} ` : noPrice })}</p></details>`).join("")}
      </div>
    </div>
  </div>
</section>

<section class="final" id="lien-he" aria-labelledby="final-h">
  <div class="wrap">
    <h2 id="final-h">${t.final.h2}</h2>
    <div data-write data-message="${esc(fill(t.final.message, { brand: config.brand, shop: "{shop}", ktv: "{ktv}", room: "{room}" }))}" data-shop-fallback="${esc(t.final.shopFallback)}" data-copied="${esc(t.final.copied)}" data-copy-fail="${esc(t.final.copyFail)}">
      <p class="write">${fill(t.final.line, { ktv: number("ktv", t.final.ktvLabel, 15), room: number("room", t.final.roomLabel, 10) })}</p>
      <p class="cta">${contacts.join("")}<button type="button" class="btn ${contacts.length ? "btn--line" : "btn--paper"}" data-copy>${t.final.copy}</button></p>
      <p class="sent" role="status" data-sent></p>
    </div>
    ${!contacts.length && !release ? `<p class="todo" lang="ko">미리보기에만 보이는 메모: 연락처가 비어 있습니다. site.config.json의 zalo, phone, email을 채우고 다시 만들면 이 자리에 버튼이 나옵니다.</p>` : ""}
    <p class="tonight">${t.final.tonight}</p>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap">
    <p><b>${config.brand}</b>, ${t.foot.about}</p>${config.phone || config.email ? `
    <p>${[config.phone, config.email].filter(Boolean).join("<br>")}</p>` : ""}
  </div>
</footer>

<div class="bar" data-bar hidden><a class="btn btn--pen" href="${demo()}">${t.tryNow}</a><a class="btn btn--line" href="#lien-he">${t.askPrice}</a></div>
<script src="site.js"></script>
</body>
</html>
`;
}
