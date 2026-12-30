// 앱의 객실 평면도와 같은 연필선. src/modules/rooms/floor-plan.ts의 seededRandom·wobble과 같은 식이라
// 3층 도면은 앱 화면과 선 하나까지 같다. 페이지의 벽, 문틀, 구분선도 전부 이 연필로 긋는다.

function seededRandom(seed) {
  let value = seed % 2147483647 || 1;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

function wobble([x1, y1, x2, y2], rand, ampX, ampY, extend) {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  const jx = () => (rand() - 0.5) * 2 * ampX;
  const jy = () => (rand() - 0.5) * 2 * ampY;
  let d = "";
  for (const e of extend) {
    const bow = (rand() - 0.5) * Math.min(10, length * 0.03);
    const mx = (x1 + x2) / 2 - uy * bow + jx();
    const my = (y1 + y2) / 2 + ux * bow + jy();
    const sx = x1 - ux * e + jx() * 0.6;
    const sy = y1 - uy * e + jy() * 0.6;
    const ex = x2 + ux * e + jx() * 0.6;
    const ey = y2 + uy * e + jy() * 0.6;
    d += `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} `;
  }
  return d;
}

/** 선분 묶음을 연필 두 겹으로. ampX·ampY는 도면이 가로세로 다르게 늘어날 때 흔들림을 맞춘다. */
export function pencil(segments, { seed, amp = 2, ampX = amp, ampY = amp, extend = [5, -3] }) {
  const rand = seededRandom(seed);
  return segments.map((segment) => wobble(segment, rand, ampX, ampY, extend)).join("");
}

const rect = ([x, y, w, h]) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]];

/** 앱 3층 도면: 303·302·301호, 엘리베이터, 복도. */
export const FLOOR = {
  width: 1165,
  height: 400,
  rooms: { 303: [115, 0, 343, 300], 302: [458, 0, 382, 300], 301: [840, 0, 325, 400] }
};

export function floorPaths(floor = 3) {
  const rand = seededRandom(floor * 7919);
  const lines = (segments, amp) => segments.map((segment) => wobble(segment, rand, amp, amp, [5, -3])).join("");
  const partitions = [
    [115, 0, 115, 300], [458, 0, 458, 300], [840, 0, 840, 320], [840, 380, 840, 400],
    [115, 300, 360, 300], [420, 300, 760, 300], [820, 300, 840, 300]
  ];
  const lift = [30, 232, 56, 56];
  const cx = 58;
  const chevrons = [[cx - 9, 256, cx, 246], [cx, 246, cx + 9, 256], [cx - 9, 264, cx, 274], [cx, 274, cx + 9, 264]];
  const walls = lines(rect([4, 4, 1157, 392]), 2.5) + lines(partitions, 2);
  return { walls, lift: lines(rect(lift), 1.5) + lines(chevrons, 0.8) };
}

/** 볼펜으로 덧칠해 가린 한 칸: 떼지 않고 좌우로 오가며 글자 한 줄을 덮는다. seed마다 손이 다르다. */
export function scribble(seed) {
  const rand = seededRandom(seed * 97);
  const by = (amount) => (rand() - 0.5) * amount;
  let d = `M${(4 + by(4)).toFixed(1)} 4`;
  for (let pass = 1; pass < 8; pass += 1) {
    const y = 4 + pass * 2.2;
    d += `Q${(62 + by(40)).toFixed(1)} ${(y - 2 + by(3)).toFixed(1)} ${((pass % 2 ? 120 : 4) + by(7)).toFixed(1)} ${(y + by(1.6)).toFixed(1)}`;
  }
  return `<svg class="scribble" viewBox="0 0 124 24" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}
