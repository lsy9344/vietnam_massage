(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  // 문자나 메일에 ?quan=가게이름 을 붙여 보내면 첫 화면, 체험 장부, 문의 문장에 그 이름이 들어간다.
  const shop = (new URLSearchParams(location.search).get("quan") ?? "").trim().slice(0, 40);
  for (const place of $$("[data-shop]")) place.textContent = shop;
  $("[data-to]").hidden = !shop;

  /* 영상: 화면에 들어오면 소리 없이 돌고, 지금 나오는 질문을 목록에서 짚어 준다 */
  const box = $(".film");
  const video = $("video", box);
  const film = {
    asks: [2.45, 5.2, 13.6, 16.6, 19.1, 22.6], // 질문이 뜨는 시각
    rest: 26.9, pill: 35.2,                    // 질문이 끝나는 시각, 끝 화면에 버튼이 뜨는 시각
    file: $("source", video), screen: $(".screen", box), tap: $(".screen-tap", box), link: $(".screen-cta", box), bar: $(".film-ctl", box),
    sound: $("[data-film=sound]", box), pause: $("[data-film=pause]", box),
    credit: $(".film-credit", box)
  };
  let started = false;
  let onScreen = false;
  let stoppedByHand = calm || navigator.connection?.saveData === true;

  // 스크립트가 있을 때만 질문 줄이 누를 수 있는 단추가 된다.
  const asks = $$(".asks-line", box).map((line, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = line.className;
    button.append(...line.childNodes);
    line.replaceWith(button);
    button.addEventListener("click", () => {
      stoppedByHand = false;
      play(film.asks[index]);
      const { top, bottom } = film.screen.getBoundingClientRect();
      if (top < 0 || bottom > innerHeight) film.screen.scrollIntoView({ block: "center" });
    });
    return button;
  });

  function scene(time = started ? video.currentTime : -1) {
    film.link.hidden = time < film.pill;
    const now = time > film.rest ? -1 : film.asks.filter((at) => time >= at - 0.05).length - 1;
    asks.forEach((button, index) => {
      if (index === now) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }
  function controls() {
    const playing = !video.paused && !video.ended;
    box.classList.toggle("is-playing", playing);
    box.classList.toggle("is-over", video.ended);
    const state = video.ended ? "again" : started && !video.muted ? "off" : "on";
    film.sound.dataset.state = state;
    film.credit.hidden = !started || video.muted;   // 음악 표시는 소리가 켜져 있을 때만
    $("span", film.sound).textContent = film.sound.dataset[state];
    film.pause.hidden = video.ended;
    $("span", film.pause).textContent = film.pause.dataset[playing ? "off" : "on"];
    film.tap.setAttribute("aria-label", video.ended ? film.sound.dataset.again : film.pause.dataset[playing ? "off" : "on"]);
  }
  // 장면을 건너뛰려면 서버가 구간 요청을 받아야 한다. 받지 않는 곳에 올리면 처음부터만 나오고 아이폰은 틀지 못한다.
  // 그때만 파일을 통째로 받아서 튼다.
  let goal = film.asks[0]; // 가려는 시각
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
      whole = false;
      controls();
    }
  }
  function skip() {
    const { seekable } = video;
    if (seekable.length && seekable.end(seekable.length - 1) >= goal) {
      if (video.currentTime < goal) video.currentTime = goal;
    } else if (asked) takeWhole();
  }
  async function play(from) {
    if (from !== undefined || !started) {
      goal = from ?? film.asks[0];
      asked = from > 0;
      video.currentTime = goal;
      if (video.readyState > 0) skip(); // 아직 읽기 전이면 읽힌 뒤에 한 번 더 맞춘다
    }
    started = true;
    try { await video.play(); } catch { controls(); }
  }
  function follow() {
    scene();
    if (!video.paused && !video.ended) requestAnimationFrame(follow);
  }
  function toggle() {
    if (video.ended) return void play(0);
    if (video.paused) { stoppedByHand = false; play(); } else { stoppedByHand = true; video.pause(); }
  }

  video.controls = false;
  film.tap.hidden = film.bar.hidden = false;
  film.credit.hidden = true;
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
  video.addEventListener("loadedmetadata", skip);
  film.file.addEventListener("error", takeWhole);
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
  const hint = $("[data-hint]", demo);
  const done = $("[data-done]", demo);
  const again = $("[data-again]", demo);
  const tua = $("[data-tua]", demo);
  let busy = false;

  function draw(filled) {
    demo.style.setProperty("--p", filled / steps.length);
    tua.textContent = tua.dataset.text.replace("{n}", filled === steps.length ? 4 : 3);
  }
  function say(text, no = false) {
    hint.textContent = text;
    hint.classList.toggle("is-no", no);
  }
  function open(index, focus) {
    steps.forEach((step, at) => { step.hidden = at !== index; });
    $$(".field", demo).forEach((field) => field.classList.toggle("is-now", field.dataset.field === steps[index].dataset.step));
    say("");
    if (focus) $(".say", steps[index]).focus({ preventScroll: true });
  }
  function restart(focus) {
    stage.classList.remove("is-paid", "is-done");
    done.hidden = true;
    $$(".is-yes, .is-no, .just-set", demo).forEach((element) => element.classList.remove("is-yes", "is-no", "just-set"));
    $$(".field", demo).forEach((field) => field.classList.remove("is-set"));
    demo.classList.add("is-new");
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
      say(button.dataset.no, true);
      void button.offsetWidth;
      button.classList.add("is-no");
      return;
    }
    busy = true;
    const byKey = event.detail === 0;
    const step = button.closest(".step");
    const index = steps.indexOf(step);
    const field = $(`[data-field="${step.dataset.step}"]`, demo);
    button.classList.add("is-yes");
    say(step.dataset.after ?? "");
    draw(index + 1);
    if (field) {
      if (button.dataset.yes) $("[data-value]", field).textContent = button.dataset.yes;
      field.classList.remove("is-now");
      field.classList.add("is-set", "just-set");
    }
    if (step.dataset.step === "pay") stage.classList.add("is-paid");
    await wait(step.dataset.after ? 1900 : 1100);
    busy = false;
    if (index < steps.length - 1) return open(index + 1, byKey);
    stage.classList.add("is-done");
    done.hidden = false;
    done.scrollIntoView({ block: "nearest" });
    if (byKey) $(".claim", done).focus({ preventScroll: true });
  });
  again.hidden = false;
  again.addEventListener("click", (event) => restart(event.detail === 0));
  restart(false);

  /* 문의: 숫자 두 개로 보낼 문장이 만들어진다 */
  const write = $("[data-write]");
  const sent = $("[data-sent]", write);
  const counts = Object.fromEntries($$("[data-count]", write).map((input) => [input.dataset.count, input]));
  const count = (input) => Math.min(999, Math.max(1, parseInt(input.value, 10) || 1));
  const message = () => write.dataset.message
    .replace("{shop}", () => (shop ? ` ${shop}` : write.dataset.shopFallback))
    .replace("{ktv}", count(counts.ktv))
    .replace("{room}", count(counts.room));
  async function copy() {
    const text = message();
    try {
      await navigator.clipboard.writeText(text);
      sent.textContent = write.dataset.copied;
    } catch {
      sent.textContent = write.dataset.copyFail + text;
    }
  }
  write.addEventListener("change", (event) => { if (event.target.dataset.count) event.target.value = count(event.target); });
  write.addEventListener("click", async (event) => {
    if (event.target.closest("[data-copy]")) return void copy();
    const step = event.target.closest("[data-step-by]");
    if (step) {
      const input = counts[step.dataset.for];
      input.value = Math.min(999, Math.max(1, count(input) + Number(step.dataset.stepBy)));
      return;
    }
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

  /* 휴대전화 고정 버튼: 첫 버튼, 영상, 체험, 문의가 보이는 동안에는 숨는다 */
  const bar = $("[data-bar]");
  const seen = new Map([$("[data-cta]"), film.screen, demo, $(".final"), $(".foot")].map((element) => [element, true]));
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
