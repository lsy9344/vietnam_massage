import { FLOOR, floorPaths, scribble } from "./pencil.mjs";
import { strike, tally } from "./tally.mjs";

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
  play: '<path d="M4 2.2v11.6L13.6 8z"/>',
  pause: '<path d="M3.6 2.6h3v10.8h-3zM9.4 2.6h3v10.8h-3z"/>',
  sound: '<path d="M1.6 5.8h2.6L8 2.6v10.8L4.2 10.2H1.6z"/><path d="M10.4 5.4a3.6 3.6 0 0 1 0 5.2M12.4 3.4a6.4 6.4 0 0 1 0 9.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  mute: '<path d="M1.6 5.8h2.6L8 2.6v10.8L4.2 10.2H1.6z"/><path d="M10.4 5.4a3.6 3.6 0 0 1 0 5.2M12.4 3.4a6.4 6.4 0 0 1 0 9.2M2 1.6l12 13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  again: '<path d="M13.2 8.6a5.3 5.3 0 1 1-1.7-4.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M13.6 1.6v4.2H9.4z"/>',
  minus: '<path d="M3 8h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  plus: '<path d="M3 8h10M8 3v10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
};
const icon = (name, className = "") => `<svg class="i ${className}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${SYMBOL[name]}</svg>`;
const chip = (tone, name, label) => `<span class="chip chip--${tone}">${icon(name)}${label}</span>`;

export function renderPage({ copy: t, config, release, siteUrl, sizes }) {
  const { lang } = t;
  const demo = (role) => esc(`${config.demoUrl}/sign-in?demo=${role}&lang=${lang}`);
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
  const go = (role, label, className) => `<a class="${className}" href="${demo(role)}">${label}</a>`;
  /** 주 버튼. 어디에 있든 같은 이름으로 견본 매장의 사장 화면에 들어간다. */
  const tryNow = (className = "btn btn--pen") => go("admin", t.tryNow, className);
  const role = (key, id) => `<div class="role"><h3>${t.roles[key].name}</h3><p>${t.roles[key].p}</p><p>${go(id, t.roles[key].go, "text-btn")}</p></div>`;
  /** 합친 표의 콜 수: 네모 획과 숫자. 첫 줄의 두 획은 첫 화면의 두 획과 같은 손이다. */
  const counted = (count, seed, missing) => `<td class="n marks" role="cell">${seed ? tally(count, { seed, missing }) : ""} ${count}</td>`;
  /** 차이: 어긋난 값만 빨갛게, 0은 옅게 적는다. */
  const gap = (value) => `<td class="n ${value === "0" ? "is-even" : "is-off"}" role="cell">${value}</td>`;
  /** 장부 두 줄: 글은 왼쪽, 획은 오른쪽 끝. off는 수가 모자란 줄이다. 수가 null이면 빈칸으로 둔다. */
  const claim = (lines, seed, off = -1) => lines.map(([before, count, after], index) =>
    `<span class="row"><span>${before}${count === null ? `<span class="blank-n"><span class="vh">${t.tonight.blank}</span></span>` : `<b>${count}</b>`}${after}</span>${count === null ? "" : tally(count, { seed: seed + index, missing: index === off })}</span>`).join(" ");
  /** 가게 이름을 붙인 링크로 열면 text의 {shop} 자리에 이름을 넣어 바꿔 쓴다. 이름이 없으면 plain 그대로다. */
  const withShop = (text, plain = "") => `<span data-shop-text="${esc(text)}">${plain}</span>`;
  /** 적은 줄이 보이는 한 곳. 스크립트가 없으면 다 적은 뒤의 모습이 보인다. */
  const seenAt = ([key, name, texts]) => {
    const last = fill(Object.values(texts).at(-1), { pay: t.demo.pay.cash.toLowerCase() });
    const data = Object.entries(texts).map(([when, text]) => `data-${when.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}="${esc(text)}"`);
    return `<div><dt>${name}</dt><dd><span class="is-on" data-at="${key}" ${data.join(" ")}>${last}</span></dd></div>`;
  };
  const number = (key, label, value) =>
    `<span class="num"><button type="button" data-step-by="-1" data-for="${key}" aria-label="${label}: ${t.final.less}">${icon("minus")}</button><input id="n-${key}" data-count="${key}" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${value}" aria-label="${label}"><button type="button" data-step-by="1" data-for="${key}" aria-label="${label}: ${t.final.more}">${icon("plus")}</button></span>`;

  // 문의: 큰 버튼은 하나(Zalo, 없으면 복사), 전화는 보조 버튼, 나머지는 글자 링크다.
  const tel = config.phone.replace(/[^\d+]/g, "");
  const copyButton = (className) => `<button type="button" class="${className}" data-copy>${t.final.copy}</button>`;
  const contacts = [
    zaloUrl ? `<a class="btn btn--paper" href="${esc(zaloUrl)}" data-send="zalo">${t.final.sendZalo}</a>` : copyButton("btn btn--paper"),
    tel && `<a class="btn btn--line" href="tel:${tel}">${fill(t.final.call, { phone: config.phone })}</a>`
  ].filter(Boolean);
  const otherWays = [
    tel && `<a class="text-btn" href="sms:${tel}" data-send="sms">${t.final.sendSms}</a>`,
    config.email && `<a class="text-btn" href="mailto:${config.email}?subject=${encodeURIComponent(t.final.mailSubject)}" data-send="mail">${t.final.sendMail}</a>`,
    zaloUrl && copyButton("text-btn")
  ].filter(Boolean);
  const todo = release ? [] : [
    !zaloUrl && !tel && !config.email && "연락처(zalo, phone, email)를 채우면 이 자리에 버튼이 나옵니다.",
    !config.sender[lang] && `보내는 사람 소개(sender.${lang})를 채우면 첫 화면의 “${t.hero.why.ask}”를 펼친 자리 맨 앞에 한 줄로 나옵니다.`
  ].filter(Boolean);
  const absolute = (path) => (siteUrl ? new URL(path, siteUrl).href : path);
  // 단계 넷은 모양이 같다: 제목 줄(오른쪽 끝에 몇 번째인지), 안내 한 자리, 카드
  const names = ["ktv", "room", "pay", "phone"];
  const step = (name, cards, after = "") => `
        <div class="step" data-step="${name}"${after ? ` data-after="${esc(after)}"` : ""}>
          <div class="step-top"><h3 class="say" tabindex="-1" aria-describedby="say-${name}">${t.demo[name].ask}</h3><span class="nth">${names.indexOf(name) + 1}/${names.length}</span></div>
          <p class="hint" id="say-${name}" role="status" data-hint>${t.demo[name].say}</p>${cards}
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
${/* 첫 화면의 제목과 본문이 쓰는 글꼴부터 받는다 */ ["bevietnam-800", ...(lang === "ko" ? ["pretendard-800", "pretendard-400"] : ["bevietnam-400"])].map((name) => `<link rel="preload" href="media/fonts/${name}.woff2" as="font" type="font/woff2" crossorigin>`).join("\n")}
<link rel="stylesheet" href="site.css">
<script>document.documentElement.classList.add("js")</script>
</head>
<body>
<a class="skip" href="#thu">${t.skip}</a>

<header class="top wrap">
  <a class="brand" href="#top">${config.brand}</a>
  <a class="lang" href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a>
</header>

<main id="top">
<section class="hero wrap">
  <p class="to" data-to hidden><span>${t.hero.to} <b>${withShop("{shop}")}</b></span></p>
  <h1 class="claim">${claim(t.hero.claim, 3, 1)} <span class="row row--ask">${t.hero.ask}</span></h1>
  <div class="hero-say">
    <p class="sub">${t.hero.sub}</p>
    <p class="cta" data-cta>${tryNow()}<a class="btn btn--line" href="#lien-he">${t.askPrice}</a></p>
    <p class="fine">${fill(t.hero.note, { demoName: config.demoName })}</p>
    <details class="why" id="vi-sao"><summary><span>${t.hero.why.ask}</span>${icon("plus")}</summary>${config.sender[lang] ? `<p>${config.sender[lang]}</p>` : ""}<p>${t.hero.why.p}</p></details>
  </div>
  <div class="hero-look">
    <p class="stamp"><b>${t.hero.time}</b>${t.hero.scene}</p>
    <div class="phone">${image("ktv-4", t.hero.alt, "eager")}</div>
  </div>
</section>

<section class="try" id="thu" aria-labelledby="thu-h">
  <div class="wrap">
    <div class="try-head">
      <h2 id="thu-h">${t.demo.h2}</h2>
      <p class="lead">${t.demo.lead}</p>
    </div>
    <div class="book" data-demo>
      <p class="book-top">${withShop(t.demo.bookOf, t.demo.book)}<span class="tua"><span>${t.demo.who} <b data-tua data-text="${esc(t.demo.tua)}">${fill(t.demo.tua, { n: 4 })}</b></span>${tally(4, { seed: 12, growing: true, className: "tally--grow" })}</span></p>
      <dl class="entry">
        <div><dt>${t.demo.cols.time}</dt><dd>21:00</dd></div>
        <div><dt>${t.demo.cols.guest}</dt><dd>${t.demo.guest}</dd></div>
        <div><dt>${t.demo.cols.course}</dt><dd>${t.demo.course}</dd></div>
        <div class="field is-set" data-field="ktv"><dt>${t.demo.fields.ktv}</dt><dd><span class="blank">?</span><span class="value">Linh</span></dd></div>
        <div class="field is-set" data-field="room"><dt>${t.demo.fields.room}</dt><dd><span class="blank">?</span><span class="value">301</span></dd></div>
        <div class="field is-set" data-field="pay"><dt>${t.demo.fields.pay}</dt><dd><span class="blank">?</span><span class="value" data-value>${t.demo.pay.cash}</span></dd></div>
      </dl>
      <div class="seen">
        <div class="seen-top"><h3>${t.demo.seen.h3}</h3><button type="button" class="text-btn" data-again hidden>${t.demo.again}</button></div>
        <dl>
          ${t.demo.seen.at.map(seenAt).join("\n          ")}
        </dl>
      </div>
      <div class="stage">${step("ktv", `
          <div class="ktvs">
            ${t.demo.ktv.people.map((one) => `<button type="button" class="ktv" ${one.no ? `data-no="${esc(one.no)}"` : "data-yes"}><span><b>${one.name}</b><span class="ktv-done">${one.done}</span></span><span class="ktv-now">${chip(one.state, { use: "use", soon: "warn", free: "dot" }[one.state], one.label)}<span class="ktv-time">${one.time}</span></span></button>`).join("\n            ")}
          </div>`)}${step("room", `
          <div class="fp">
            <svg viewBox="0 0 ${FLOOR.width} ${FLOOR.height}" preserveAspectRatio="none" aria-hidden="true"><path d="${floor.walls}"/><path class="soft" d="${floor.lift}"/></svg>
            <span class="fp-lift">${t.demo.room.lift}</span><span class="fp-hall">${t.demo.room.hall}</span>
            <button type="button" class="rm" style="${room(303)}" data-no="${esc(t.demo.room.no303)}"><b class="rm-no">303</b>${roomState("use", "dot", t.demo.room.use, 25, "Mai")}</button>
            <button type="button" class="rm" style="${room(302)}" data-no="${esc(t.demo.room.no302)}"><b class="rm-no">302</b>${roomState("clean", "half", t.demo.room.clean)}</button>
            <button type="button" class="rm rm--301" style="${room(301)}" data-yes><b class="rm-no">301</b>${roomState("free", "free", t.demo.room.free)}${roomState("use", "dot", t.demo.room.use, 60, "Linh")}</button>
          </div>`, t.demo.room.yes)}${step("pay", `
          <div class="pays"><button type="button" class="pay" data-yes="${t.demo.pay.cash}">${t.demo.pay.cash}</button><button type="button" class="pay" data-yes="${t.demo.pay.bank}">${t.demo.pay.bank}</button></div>`)}${step("phone", `
          <div class="phone-spot"><button type="button" class="phone phone--tap" data-yes aria-label="${esc(`${t.demo.phone.time}. ${t.demo.phone.open}`)}">
            ${image("ktv-4", t.demo.phone.alt)}
            <span class="phone-off"><b>${t.demo.phone.time}</b><span>${t.demo.phone.open}</span></span>
          </button></div>`, t.demo.phone.yes)}
        <div class="done" data-done>
          <p class="claim claim--even" tabindex="-1">${claim(t.demo.done, 21)}</p>
          <p class="done-say">${t.demo.doneSay}</p>
          <p class="cta">${tryNow()}</p>
        </div>
      </div>
    </div>
    <p class="fine">${t.demo.note}</p>
  </div>
</section>

<section class="owner" aria-labelledby="owner-h">
  <div class="wrap">
    <h2 id="owner-h">${t.owner.h2}</h2>
    <p class="lead">${t.owner.lead}</p>

    <section class="trace" data-trace>
      <h3 id="trace-h">${t.owner.trace.h3}</h3>
      <p>${t.owner.trace.say}</p>
      <div class="fix">
        <dl>
          <div><dt>${t.demo.cols.time}</dt><dd>21:00</dd></div>
          <div><dt>${t.demo.cols.guest}</dt><dd>${t.demo.guest}</dd></div>
          <div><dt>${t.demo.fields.room}</dt><dd>301</dd></div>
          <div class="fix-ktv"><dt>${t.demo.fields.ktv}</dt><dd><del>${t.owner.trace.from}${strike}</del><span class="vh">${t.owner.trace.swap}</span><ins>${t.owner.trace.to}</ins><span class="fix-by" aria-hidden="true"><b>${t.owner.trace.time}</b> ${t.owner.trace.who}</span></dd></div>
        </dl>
      </div>
      <div class="trace-more">
        <div>${/* 휴대전화에서 표를 flex로 놓으므로 표의 뜻을 role로 적어 둔다 */ ""}
          <table class="sheet" role="table" aria-labelledby="trace-h" data-sums="tua">
            <thead role="rowgroup"><tr role="row">${t.owner.trace.cols.map((name) => `<th scope="col" role="columnheader">${name}</th>`).join("")}</tr></thead>
            <tbody role="rowgroup">
              ${t.owner.trace.rows.map(([name, was, now, diff], index) => `<tr role="row"><th scope="row" role="rowheader">${name}</th>${counted(was, 3 + index * 10)}${counted(now, 4 + index * 10, now < was)}${gap(diff)}</tr>`).join("\n              ")}
            </tbody>
            <tfoot role="rowgroup"><tr role="row"><th scope="row" role="rowheader">${t.owner.trace.total[0]}</th>${counted(t.owner.trace.total[1])}${counted(t.owner.trace.total[2])}${gap(t.owner.trace.total[3])}</tr></tfoot>
          </table>
          <p class="fine">${t.owner.trace.note}</p>
        </div>
        <div>${t.owner.trace.p.map((text) => `<p>${text}</p>`).join("")}</div>
      </div>
    </section>

    <section class="month">
      <div>
        <h3>${t.owner.month.h3}</h3>
        <p>${t.owner.month.p}</p>
      </div>
      <div class="phone phone--month">${image("month", t.owner.month.alt)}</div>
      <div>
        <dl class="sum" data-sums="month">
          ${t.owner.month.rows.map(([name, parts, value]) => `<div><dt>${name}</dt><dd class="n">${value}</dd>${parts && `<dd class="parts">${parts}</dd>`}</div>`).join("\n          ")}
          <div class="total"><dt>${t.owner.month.total[0]}</dt><dd class="n">${t.owner.month.total[1]}</dd></div>
        </dl>
        <p class="fine">${t.owner.month.note}</p>
        ${tryNow("btn btn--line")}
      </div>
    </section>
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
        <video poster="media/poster.webp" width="720" height="1280" preload="none" loading="lazy" muted playsinline controls aria-label="${esc(t.film.about)}"><source src="media/film.mp4" type="video/mp4"></video>
        <button class="screen-tap" type="button" tabindex="-1" aria-hidden="true" hidden><span>${icon("play")}</span></button>
        <a class="screen-cta" href="${demo("admin")}" hidden>${t.tryNow}</a>
        <p class="film-ctl" hidden>
          <button type="button" data-film="pause" data-off="${t.film.pause}" data-on="${t.film.play}">${icon("pause", "when-on")}${icon("play", "when-off")}<span class="vh">${t.film.play}</span></button>
          <button type="button" data-film="sound" data-state="on" data-on="${t.film.sound}" data-off="${t.film.mute}" data-again="${t.film.again}">${icon("mute", "is-on")}${icon("sound", "is-off")}${icon("again", "is-again")}<span class="vh">${t.film.sound}</span></button>
        </p>
      </div>
      <p class="credit">${t.film.music.replace("CC BY 4.0", '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>').replace("“Horizons”", '<a href="https://freemusicarchive.org/music/beat-mekanik/single/horizons-1/">“Horizons”</a>')}</p>
    </div>
    <ol class="asks">
      ${t.film.lines.map(([question, answer]) => `<li><span class="asks-line"><span>${question}</span><b>${answer}</b></span></li>`).join("\n      ")}
    </ol>
  </div>
</section>

<section class="roles" aria-labelledby="roles-h">
  <div class="wrap">
    <h2 id="roles-h">${t.roles.h2}</h2>
    <p class="lead">${t.roles.lead}</p>
    <div class="same">
      <table class="views" role="table" aria-labelledby="roles-h">
        <thead role="rowgroup"><tr role="row"><td role="cell"><span class="key" aria-hidden="true">${scribble(2)}${t.roles.hidden}</span></td>${t.roles.who.map((name) => `<th scope="col" role="columnheader">${name}</th>`).join("")}</tr></thead>
        <tbody role="rowgroup">
          <tr class="line" role="row"><th scope="row" role="rowheader"><span class="vh">${t.roles.line[0]}</span></th><td colspan="3" role="cell" aria-colspan="3">${t.roles.line[1]}</td></tr>
          ${t.roles.rows.map(([name, ...cells], row) => `<tr role="row"><th scope="row" role="rowheader">${name}</th>${cells.map((value, index) => `<td role="cell">${value ?? `${scribble(row * 3 + index + 5)}<span class="vh">${t.roles.hidden}</span>`}</td>`).join("")}</tr>`).join("\n          ")}
        </tbody>
      </table>
      <div>${role("desk", "counter")}${role("ktv", "therapist")}</div>
    </div>
    <div class="shot">${image("ledger-w", t.roles.alt)}</div>
    <p class="fine">${t.roles.note}</p>
  </div>
</section>

<section class="plain" aria-labelledby="faq-h">
  <div class="wrap">
    <h2 id="faq-h">${t.faq.h2}</h2>
    <div class="faq">${t.faq.items.map(([question, answer]) => `
      <details><summary><span>${question}</span>${icon("plus")}</summary><p>${answer}</p></details>`).join("")}
    </div>
  </div>
</section>

<section class="final" id="lien-he" aria-labelledby="final-h">
  <div class="wrap">
    <div class="ask" data-write data-copied="${esc(t.final.copied)}" data-copy-fail="${esc(t.final.copyFail)}">
      <h2 id="final-h">${t.final.h2}</h2>
      <p class="lead">${config.price[lang] || t.final.noPrice}</p>
      <p class="write" data-line>${fill(t.final.message, { brand: config.brand, shop: withShop(" {shop}", t.final.shopFallback), ktv: number("ktv", t.final.ktvLabel, 15), room: number("room", t.final.roomLabel, 10) })}</p>
      ${zaloUrl ? `<p class="how">${t.final.how}</p>` : ""}
      <p class="cta">${contacts.join("")}</p>
      ${otherWays.length ? `<p class="ways">${otherWays.join("")}</p>` : ""}
      <p class="sent" role="status" data-sent></p>
      ${todo.length ? `<p class="todo" lang="ko">미리보기에만 보이는 메모 (site.config.json): ${todo.join(" ")}</p>` : ""}
    </div>
    <div class="start">
      <h3>${t.final.start.h3}</h3>
      <ol>${t.final.start.steps.map((text, index) => `<li><b aria-hidden="true">${index + 1}</b>${text}</li>`).join("")}</ol>
    </div>
  </div>
</section>

<section class="tonight" aria-labelledby="tonight-h">
  <div class="wrap">
    <h2 class="claim" id="tonight-h">${claim(t.tonight.claim)}</h2>
    <p>${t.tonight.p}</p>
    ${tryNow()}
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap">
    <p><b>${config.brand}</b>, ${t.foot.about}</p>
    ${config.phone || config.email ? `<p>${[config.phone, config.email].filter(Boolean).join("<br>")}</p>` : ""}
  </div>
</footer>

<div class="bar" data-bar hidden>${tryNow()}<a class="btn btn--line" href="#lien-he">${t.askPrice}</a></div>
<script src="site.js" onerror="document.documentElement.classList.remove('js')"></script>
</body>
</html>
`;
}
