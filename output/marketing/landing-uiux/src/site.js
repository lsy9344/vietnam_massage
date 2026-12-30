(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 문자나 메일에 ?quan=가게이름 을 붙여 보내면 첫 화면, 체험 장부, 문의 문장에 그 이름이 들어간다.
  const shop = short((new URLSearchParams(location.search).get("quan") ?? "").normalize("NFC").replace(/\s+/g, " ").replace(/[\p{Cc}\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/gu, "").trim());
  /** 이름은 40자까지 쓴다. 단어 사이에서 자르고, 한 단어가 그보다 길면 글자 사이에서 자른다(이모지도 한 글자다). */
  function short(name, most = 40) {
    if (name.length <= most) return name;
    const space = name.lastIndexOf(" ", most);
    if (space > 0) return name.slice(0, space).replace(/[\s\p{P}]+$/u, "");
    let kept = "";
    for (const letter of Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(name), (one) => one.segment) : name) {
      if (kept.length + letter.length > most) break;
      kept += letter;
    }
    return kept;
  }
  if (shop) for (const place of $$("[data-shop-text]")) place.textContent = place.dataset.shopText.replace("{shop}", () => shop);
  $("[data-to]").hidden = !shop;

  /* 영상: 화면에 들어오면 소리 없이 돌고, 지금 나오는 질문을 목록에서 짚어 준다 */
  const box = $(".film");
  const video = $("video", box);
  const film = {
    start: 2.5, pill: 35.2,                            // 처음 틀 때 시작하는 시각, 끝 화면에 버튼이 뜨는 시각
    dark: [[0.05, 2.43], [35.08, Infinity]],           // 바탕이 어두운 장면
    asks: [[13.6, 16.6], [16.6, 19.1], [22.6, 26.9]],  // 목록의 질문마다 그 장면의 시작과 끝
    file: $("source", video), screen: $(".screen", box), tap: $(".screen-tap", box), link: $(".screen-cta", box), bar: $(".film-ctl", box), credit: $(".credit", box),
    sound: $("[data-film=sound]", box), pause: $("[data-film=pause]", box)
  };
  let started = false;
  let onScreen = false;
  let stoppedByHand = calm || navigator.connection?.saveData === true;

  /** 글과 모양은 그대로 두고 태그만 바꾼다. */
  function turn(from, tag) {
    const to = document.createElement(tag);
    to.className = from.className;
    to.append(...from.childNodes);
    from.replaceWith(to);
    return to;
  }
  // 스크립트가 있을 때만 질문 줄이 누를 수 있는 단추가 된다.
  const asks = $$(".asks-line", box).map((line, index) => {
    const button = turn(line, "button");
    button.type = "button";
    button.addEventListener("click", () => {
      stoppedByHand = false;
      play(film.asks[index][0]);
      // 영상과 누른 줄이 함께 보이게 한다
      if (film.screen.getBoundingClientRect().top < 0 || button.getBoundingClientRect().bottom > innerHeight) film.screen.scrollIntoView();
    });
    return button;
  });

  function scene(time = started ? video.currentTime : -1) {
    film.link.hidden = time < film.pill;
    box.classList.toggle("is-dark", film.dark.some(([from, to]) => time >= from && time < to));
    const now = film.asks.findIndex(([from, to]) => time >= from - 0.05 && time < to - 0.05);
    asks.forEach((button, index) => {
      if (index === now) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }
  function controls() {
    const playing = !video.paused && !video.ended;
    box.classList.toggle("is-playing", playing);
    box.classList.toggle("is-loud", started && !video.muted); // 소리가 켜져 있는 동안 곡과 만든 사람이 보인다
    if (playing) box.classList.add("is-started"); // 큰 재생 단추는 한 번도 돌지 않은 포스터에서만 보인다
    const state = video.ended ? "again" : started && !video.muted ? "off" : "on";
    film.sound.dataset.state = state;
    $("span", film.sound).textContent = film.sound.dataset[state];
    film.pause.hidden = video.ended;
    $("span", film.pause).textContent = film.pause.dataset[playing ? "off" : "on"];
  }
  // 장면을 건너뛰려면 서버가 구간 요청을 받아야 한다. 받지 않는 곳에 올리면 처음부터만 나오고 아이폰은 틀지 못한다.
  // 그때만 파일을 통째로 받아서 튼다.
  let goal = film.start;   // 가려는 시각
  let asked = false;       // 그 장면을 눌러서 골랐는가
  let whole = false;
  async function takeWhole() {
    if (whole) return;
    whole = true;
    video.pause();
    scene(goal);
    try {
      const answer = await fetch(film.file.src);
      if (!answer.ok) throw new Error(answer.status);
      video.src = URL.createObjectURL(new Blob([await answer.blob()], { type: "video/mp4" }));
      if (onScreen && !stoppedByHand) play(goal);
      else video.currentTime = goal;
    } catch {
      giveUp();
    }
  }
  /** 영상을 끝내 받지 못하면 영상 자리를 걷고 질문을 도로 글로 바꾼다. 누르면 아무 일도 없는 단추를 남기지 않는다. */
  function giveUp() {
    box.classList.add("is-lost");
    for (const button of $$("button.asks-line", box)) {
      button.removeAttribute("aria-current");
      turn(button, "span");
    }
  }
  function skip() {
    const { seekable } = video;
    if (seekable.length && seekable.end(seekable.length - 1) >= goal) {
      if (video.currentTime < goal - 0.1) video.currentTime = goal;
    } else if (asked) takeWhole();
  }
  async function play(from) {
    if (from !== undefined || !started) {
      goal = from ?? film.start;
      asked = from > 0;
      video.currentTime = goal;
      if (video.readyState > 0) skip(); // 아직 읽기 전이면 읽힌 뒤에 한 번 더 맞춘다
    }
    if (!started) {
      // WebKit은 첫 장면이 오기 전에 포스터를 치우고, 건너뛰기 전의 어두운 0초 장면도 잠깐 그린다.
      // 같은 그림을 뒤에 깔고, 가려던 장면부터 돌기 시작할 때까지 영상을 가려 둔다(follow에서 걷는다)
      film.screen.style.backgroundImage = `url("${video.poster}")`;
      video.style.opacity = 0;
    }
    started = true;
    try { await video.play(); } catch { controls(); }
  }
  function follow() {
    if (video.currentTime > goal + 0.05) video.style.opacity = "";
    scene();
    if (!video.paused && !video.ended) requestAnimationFrame(follow);
  }
  function toggle() {
    if (video.ended) return void play(0);
    if (video.paused) { stoppedByHand = false; play(); } else { stoppedByHand = true; video.pause(); }
  }

  /** 곡 표시는 영상 위쪽의 늘 비어 있는 띠에 앉는다. 화면이 좁거나 글자가 커서 넘치면 영상 아래에 자리를 잡아 둔다. */
  function seat() {
    film.credit.classList.remove("is-below");
    film.credit.classList.toggle("is-below", film.credit.offsetTop + film.credit.offsetHeight > film.screen.offsetHeight * 0.11);
  }
  document.fonts?.ready.then(seat);
  addEventListener("resize", seat);
  seat();

  video.controls = false;
  film.tap.hidden = film.bar.hidden = false;
  film.tap.addEventListener("click", toggle);
  film.pause.addEventListener("click", toggle);
  film.sound.addEventListener("click", () => {
    if (video.ended) return void play(0);
    video.muted = started && !video.muted;
    stoppedByHand = false;
    if (!video.muted) play(0);
  });
  for (const name of ["play", "pause", "ended", "volumechange"]) video.addEventListener(name, controls);
  video.addEventListener("play", follow);
  video.addEventListener("seeked", () => scene());
  // 화면에 들어오면서 파일을 다시 읽으면 갈 시각을 잃는다. 돌기 시작할 때 한 번 더 맞춘다
  for (const name of ["loadedmetadata", "playing"]) video.addEventListener(name, skip);
  film.file.addEventListener("error", takeWhole);
  video.addEventListener("error", () => (whole ? giveUp() : takeWhole()));
  controls();
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (!onScreen) return video.pause();
    if (!stoppedByHand && !video.ended) play();
  }, { threshold: 0.4 }).observe(film.screen);

  /* 직접 적어 보기: 네 번 누르면 장부 한 줄이 채워지고 Linh의 네모가 닫힌다 */
  const demo = $("[data-demo]");
  const stage = $(".stage", demo);
  const steps = $$(".step", demo);
  const hints = $$("[data-hint]", demo);        // 단계마다 안내가 하나씩 있고, 처음 글은 문구에 있다
  const guides = hints.map((hint) => hint.textContent);
  const seenBox = $(".seen", demo);
  const done = $("[data-done]", demo);
  const again = $("[data-again]", demo);
  const tua = $("[data-tua]", demo);
  const places = $$("[data-at]", demo); // 적은 줄이 보이는 세 곳
  let at = 0;    // 지금 단계
  let busy = false;

  function draw(filled) {
    demo.style.setProperty("--p", filled / steps.length);
    tua.textContent = tua.dataset.text.replace("{n}", filled === steps.length ? 4 : 3);
  }
  function say(text = guides[at], look = "") {
    hints[at].textContent = text;
    for (const one of ["is-no", "is-yes"]) hints[at].classList.toggle(one, one === look);
  }
  /** 안내를 읽을 시간. 그동안 체험 안을 누르면 바로 넘어간다. 두 번 누른 것은 세지 않고, 넘긴 누름은 답이 되지 않는다. */
  function pause(ms) {
    const began = performance.now();
    return new Promise((done) => {
      const hurry = (event) => {
        const restarts = event.target.closest("[data-again]"); // 다시 시작하면 기다리던 것은 그대로 버린다
        if (!restarts) event.stopPropagation();
        if (!restarts && performance.now() - began < 400) return;
        clearTimeout(timer);
        demo.removeEventListener("click", hurry, true);
        if (!restarts) done();
      };
      const timer = setTimeout(() => { demo.removeEventListener("click", hurry, true); done(); }, ms);
      demo.addEventListener("click", hurry, true);
    });
  }
  /** 세 곳의 글을 바꾼다. 그때 바뀌는 글이 없는 곳은 그대로 남는다. 바뀐 줄을 돌려준다. */
  function show(when) {
    return places.filter((place) => when in place.dataset).map((place) => {
      place.parentElement.dataset.was = place.textContent;
      place.parentElement.classList.toggle("was-on", place.classList.contains("is-on"));
      place.textContent = place.dataset[when].replace("{pay}", () => $("[data-value]", demo).textContent.toLowerCase());
      place.classList.toggle("is-on", when !== "start");
      return place.closest("div");
    });
  }
  /** 방금 바뀐 줄만 적히는 모습을 보인다. 앞의 움직임은 거둔다. */
  function pen(lines) {
    for (const line of $$(".just-set", demo)) line.classList.remove("just-set");
    void demo.offsetWidth;
    for (const line of lines) line.classList.add("just-set");
  }
  /** 글자를 크게 쓰는 휴대전화에서 방이나 잠금 화면에 글이 다 들어가지 않으면 넉넉한 모양으로 바꾼다. */
  function fit() {
    for (const step of steps) {
      step.classList.remove("is-loose");
      step.classList.toggle("is-loose", $$(".rm, .phone-off", step).some((one) => one.scrollWidth > one.clientWidth + 1 || one.scrollHeight > one.clientHeight + 1));
    }
  }
  let opening;
  function open(index, focus) {
    at = index;
    steps.forEach((step) => { step.hidden = step !== steps[index]; });
    // 앞 단계를 누르던 손이 새 질문의 답이 되지 않게, 막 열린 단계는 화면에 나오고 0.4초 뒤부터 눌린다. 키보드는 바로 된다
    clearTimeout(opening);
    stage.classList.add("is-opening");
    requestAnimationFrame(() => { opening = setTimeout(() => stage.classList.remove("is-opening"), 400); });
    fit();
    $$(".field", demo).forEach((field) => field.classList.toggle("is-now", field.dataset.field === steps[index].dataset.step));
    say();
    pen(show(`${steps[index].dataset.step}Open`));
    again.hidden = index === 0;
    if (focus) $(".say", steps[index]).focus({ preventScroll: true }); // 안내는 제목의 설명으로 함께 읽힌다
    else if (index) setTimeout(() => { if (hints[at].textContent === guides[at]) say(); }, 60); // 막 나타난 안내는 글을 한 번 더 넣어야 읽어 준다
  }
  function restart(focus) {
    busy = false;
    stage.classList.remove("is-done");
    done.hidden = true;
    $$(".is-yes, .is-no", demo).forEach((element) => element.classList.remove("is-yes", "is-no"));
    $$(".field", demo).forEach((field) => field.classList.remove("is-set"));
    demo.classList.add("is-new");
    show("start");
    draw(0);
    void demo.offsetWidth;
    demo.classList.remove("is-new");
    open(0, focus);
  }
  demo.addEventListener("click", async (event) => {
    const button = event.target.closest(".step button");
    if (!button || busy || button.classList.contains("is-yes")) return;
    $$("button.is-no", demo).forEach((element) => element.classList.remove("is-no"));
    if (button.dataset.no) {
      say(button.dataset.no, "is-no");
      void button.offsetWidth;
      button.classList.add("is-no");
      return;
    }
    busy = true;
    const byKey = event.detail === 0;
    const step = steps[at];
    const field = $(`[data-field="${step.dataset.step}"]`, demo);
    button.classList.add("is-yes");
    say(step.dataset.after, step.dataset.after && "is-yes");
    draw(at + 1);
    if (field) {
      if (button.dataset.yes) $("[data-value]", field).textContent = button.dataset.yes;
      field.classList.remove("is-now");
      field.classList.add("is-set");
    }
    const wrote = step.dataset.step === "room"; // 이때 세 곳에 한꺼번에 적힌다
    const { top, bottom } = seenBox.getBoundingClientRect();
    const away = wrote && (top < 0 || bottom > innerHeight);
    seenBox.classList.toggle("is-coming", away);
    if (away) seenBox.scrollIntoView({ block: "nearest" });
    pen([field, ...show(step.dataset.step)].filter(Boolean));
    await pause(wrote ? 1400 : step.dataset.after ? 1900 : 1100);
    busy = false;
    if (at < steps.length - 1) return open(at + 1, byKey);
    stage.classList.add("is-done");
    done.hidden = false;
    done.scrollIntoView({ block: "nearest" });
    if (byKey) $(".claim", done).focus({ preventScroll: true });
  });
  again.addEventListener("click", (event) => restart(event.detail === 0));
  addEventListener("resize", fit);
  restart(false);
  stage.classList.add("is-live");

  /* 누가 고쳤나: 아래에서 올라와 이름이 보이면 한 번만 긋고 적는다. 처음부터 보이거나 이미 지나친 자리면 다 그어진 그대로 둔다 */
  const fix = $(".fix-ktv");
  const name = $("del", fix);
  let first = true;
  // 위쪽은 끝까지 본다. 한 번에 뛰어넘어도 지나친 줄을 안다
  const near = new IntersectionObserver(([entry]) => {
    if (first && entry.boundingClientRect.top < innerHeight) return finish();
    first = false;
    fix.classList.toggle("is-waiting", entry.isIntersecting);
    clear[entry.isIntersecting ? "observe" : "unobserve"](name);
  }, { rootMargin: "99999px 0px 50%" });
  // 휴대전화의 고정 버튼 뒤에서 그어지지 않게 조금 올라온 뒤에 시작한다
  const clear = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < 0.8) return;
    finish();
    fix.classList.toggle("is-writing", entry.boundingClientRect.top >= 0);
  }, { rootMargin: "99999px 0px -20%", threshold: 0.8 });
  // 거기까지 올라오지 않고 멈춰도, 이름이 1초 동안 다 보였으면 그 자리에서 시작한다. 스치고 지나가면 시작하지 않는다
  let staying;
  const stay = new IntersectionObserver((entries) => {
    clearTimeout(staying);
    if (entries.pop().intersectionRatio < 0.99) return;
    staying = setTimeout(() => {
      if (!fix.classList.contains("is-waiting")) return;
      finish();
      fix.classList.add("is-writing");
    }, 1000);
  }, { threshold: 0.99 });
  function finish() {
    for (const one of [near, clear, stay]) one.disconnect();
    fix.classList.remove("is-waiting");
  }
  if (!calm) for (const one of [near, stay]) one.observe(name);

  /* 문의: 화면에 보이는 문장이 곧 보내는 문장이다 */
  const write = $("[data-write]");
  const line = $("[data-line]", write);
  const sent = $("[data-sent]", write);
  const counts = Object.fromEntries($$("[data-count]", write).map((input) => [input.dataset.count, input]));
  const kept = Object.fromEntries(Object.entries(counts).map(([key, input]) => [key, Number(input.defaultValue)]));
  /** 1–999로 맞춘다. 글자, 빈 값, 음수, 소수면 바로 앞의 값으로 돌아간다. */
  function count(input, add = 0) {
    const typed = /^\s*(\d+)\D*$/.exec(input.value)?.[1];
    const { count: key } = input.dataset;
    kept[key] = Math.min(999, Math.max(1, Number(typed ?? kept[key]) + add));
    input.value = kept[key];
    return input.value;
  }
  function message() {
    const text = line.cloneNode(true);
    for (const button of $$("button", text)) button.remove();
    for (const input of $$("input", text)) input.replaceWith(count(counts[input.dataset.count]));
    return text.textContent.replace(/\s+/g, " ").trim();
  }
  async function copy() {
    const text = message();
    try {
      await navigator.clipboard.writeText(text);
      sent.textContent = write.dataset.copied;
    } catch {
      sent.textContent = write.dataset.copyFail + text;
    }
  }
  write.addEventListener("change", (event) => { if (event.target.dataset.count) count(event.target); });
  write.addEventListener("click", async (event) => {
    if (event.target.closest("[data-copy]")) return void copy();
    const step = event.target.closest("[data-step-by]");
    if (step) return void count(counts[step.dataset.for], Number(step.dataset.stepBy));
    const link = event.target.closest("[data-send]");
    if (!link) return;
    if (link.dataset.send === "zalo") {
      event.preventDefault();
      await copy();
      location.href = link.href;
    } else {
      const base = link.href.split(link.dataset.send === "sms" ? "?" : "&body=")[0];
      link.href = `${base}${link.dataset.send === "sms" ? "?&body=" : "&body="}${encodeURIComponent(message())}`;
    }
  });

  /* 휴대전화 고정 버튼: 첫 버튼, 체험, 영상, 문의부터 끝까지가 보이는 동안에는 숨는다 */
  const bar = $("[data-bar]");
  const seen = new Map([$("[data-cta]"), demo, film.screen, $(".final"), $(".tonight"), $(".foot")].map((element) => [element, true]));
  const watch = new IntersectionObserver((entries) => {
    for (const entry of entries) seen.set(entry.target, entry.isIntersecting);
    bar.classList.toggle("is-away", [...seen.values()].some(Boolean));
  });
  bar.classList.add("is-away");
  bar.hidden = false;
  for (const element of seen.keys()) watch.observe(element);

  const lang = $(".lang");
  if (shop && !/^https?:/.test(lang.getAttribute("href"))) lang.search = location.search;
})();
