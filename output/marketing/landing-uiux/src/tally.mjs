// 베트남에서 손으로 수를 셀 때 쓰는 네모 획: 한 건에 한 획, 네 획이면 닫힌 네모, 다섯째는 대각선.
// 이 페이지에서는 콜(tua) 수를 셀 때만 쓴다. 다른 장식으로 쓰지 않는다.
const SIDES = [
  [6, 4.4, 5.8, 27.4],   // 왼쪽
  [4.2, 6, 27.8, 5.8],   // 위
  [4.4, 26.4, 28, 26.2], // 아래
  [26.4, 4.2, 26.2, 28], // 오른쪽: 네모를 닫는 넷째 획
  [5.4, 27.6, 27.4, 4.8] // 대각선
];

/** 손의 흔들림. 같은 seed면 늘 같은 손이다. */
function hand(seed) {
  let value = (seed * 48271) % 2147483647;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

/** 볼펜으로 그은 것처럼 끝점과 가운데를 조금 흔든다. */
function stroke([x1, y1, x2, y2], random) {
  const shake = (value, by) => (value + (random() - 0.5) * by).toFixed(1);
  return `M${shake(x1, 1.4)} ${shake(y1, 1.6)}Q${shake((x1 + x2) / 2, 2)} ${shake((y1 + y2) / 2, 2)} ${shake(x2, 1.4)} ${shake(y2, 1.6)}`;
}

/**
 * count획을 그린다. 획마다 --n(순서)이 있어 차례로 그리는 움직임을 CSS에서 줄 수 있다.
 * missing: 비어 있는 다음 획을 빨간 점선으로 함께 보여 준다.
 * growing: 마지막 획 밑에 빨간 점선을 깔아 둔다. 획이 자라면서 점선을 덮는다(체험에서 쓴다).
 */
export function tally(count, { seed = 1, missing = false, growing = false, className = "" } = {}) {
  const random = hand(seed);
  const gap = (d) => `<path class="gap" d="${d}"/>`;
  const squares = [];
  for (let left = count; left > 0; left -= 5) {
    const drawn = Math.min(5, left);
    const lines = SIDES.slice(0, drawn).map((side) => stroke(side, random));
    const paths = lines.map((d, index) => `<path pathLength="1" style="--n:${squares.length * 5 + index}" d="${d}"/>`);
    if (growing && left <= 5) paths.splice(-1, 0, gap(lines.at(-1)));
    if (missing && drawn < 5) paths.push(gap(stroke(SIDES[drawn], random)));
    squares.push(`<svg viewBox="0 0 32 32">${paths.join("")}</svg>`);
  }
  return `<span class="tally ${className}" aria-hidden="true">${squares.join("")}</span>`;
}

/** 장부에서 이름을 지울 때 긋는 선: 긋고, 떼지 않고 되돌아왔다가, 다시 긋고 나가는 한 획. 이름의 폭에 맞춰 늘어난다. */
export const strike = '<svg class="strike" viewBox="0 0 220 42" preserveAspectRatio="none" aria-hidden="true"><path d="M1 21.6C52 13.4 130 7.6 212.6 3.4C205 7.8 150 16 98 21.4C62 25 27 27.6 17 32.2C10.8 35.4 21 37.6 33 36.8C88 33 134 31.8 178 26.4C198 23.8 215 20.6 230 16.4"/></svg>';
