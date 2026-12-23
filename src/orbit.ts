import { matchStats } from "./matchStats";
import { type Arena, type Ball, make, R, rules } from "./physics";
export type Point = [number, number];
export const zones = [
  ["Lua", "Moon", "#68faff", "#15449e", "#0a194e"],
  ["Marte", "Mars", "#ffb068", "#a63437", "#491133"],
  ["Saturno", "Saturn", "#ffde7f", "#5e399f", "#221456"],
  ["Netuno", "Neptune", "#63ffd8", "#076888", "#042445"],
  ["Eclipse", "Eclipse", "#ff85d8", "#79318a", "#311455"],
  ["Buraco Negro", "Black Hole", "#bc9aff", "#493cab", "#160f42"],
];
// Coordinates in centimetres. All boundaries, including islands, use the same
// vertices for drawing, collision detection, aiming and respawn checks.
function oval(x: number, y: number, w: number, h = w, n = 40): Point[] {
  return Array.from({ length: n }, (_, i) => [
    x + w * Math.sin((i * Math.PI * 2) / n),
    y - h * Math.cos((i * Math.PI * 2) / n),
  ]);
}
function plate(c = 10, w = 46, h = 76): Point[] {
  return [
    [-w + c, -h],
    [w - c, -h],
    [w, -h + c],
    [w, h - c],
    [w - c, h],
    [-w + c, h],
    [-w, h - c],
    [-w, -h + c],
  ];
}
const bar = (x: number, y: number, w: number, h: number): Point[] => [
  [x - w, y - h],
  [x + w, y - h],
  [x + w, y + h],
  [x - w, y + h],
];
function outline(level: number) {
  const i = (level - 1) % 10,
    z = Math.floor((level - 1) / 10);
  const diamond = oval(0, 0, 47, 80, 4),
    hex = oval(0, 0, 53, 80, 6),
    egg = oval(0, 0, 47, 79);
  const neck = (x: number, y: number): Point[] => [
    [-44, -76],
    [44, -76],
    [44, -y],
    [x, -y + 14],
    [x, y - 14],
    [44, y],
    [44, 76],
    [-44, 76],
    [-44, y],
    [-x, y - 14],
    [-x, -y + 14],
    [-44, -y],
  ];
  const slant = (d: number): Point[] => [
    [-46, -51],
    [-10, -78],
    [46, -60],
    [46, -24],
    [46 - d, 5],
    [46, 44],
    [17, 78],
    [-46, 62],
    [-46, 22],
    [-46 + d, -7],
  ];
  const wedge: Point[] = [
    [0, -79],
    [47, 71],
    [-47, 71],
  ];
  const snake = (w: number): Point[] => [
    [-46, -76],
    [46, -76],
    [46, -9],
    [-w, -9],
    [-w, 1],
    [46, 1],
    [46, 76],
    [-46, 76],
    [-46, 34],
    [w, 34],
    [w, 17],
    [-46, 17],
    [-46, -34],
    [w, -34],
    [w, -51],
    [-46, -51],
  ];
  // Alternating gates, always leaving a ball-width path around each end.
  const maze = (n: number, gap: number, flip = 1) =>
    Array.from({ length: n }, (_, k) =>
      bar(
        (k % 2 ? 1 : -1) * flip * (gap / 2 + 2),
        ((k - (n - 1) / 2) * 96) / n,
        44 - gap / 2,
        4,
      ),
    );
  const launchPad: Point[] = [
    [-27, -76],
    [27, -76],
    [46, -57],
    [46, -33],
    [34, -18],
    [34, 18],
    [46, 33],
    [46, 57],
    [27, 76],
    [-27, 76],
    [-46, 57],
    [-46, 33],
    [-34, 18],
    [-34, -18],
    [-46, -33],
    [-46, -57],
  ];
  switch (z) {
    case 0:
      return [
        [launchPad],
        [hex],
        [plate(25)],
        [wedge],
        [diamond],
        [neck(29, 39)],
        [egg],
        [slant(14)],
        [plate(18), oval(0, 0, 10)],
        [neck(18, 31)],
      ][i];
    case 1:
      return [
        [plate(), bar(0, 0, 24, 5)],
        [neck(15, 48)],
        [hex, oval(-15, -14, 9), oval(15, 14, 9)],
        [plate(16), ...maze(2, 33)],
        [plate(9), bar(0, 0, 5, 39)],
        [neck(23, 28), oval(0, -41, 10)],
        [plate(12), ...maze(3, 39, -1)],
        [plate(7), bar(-18, -24, 5, 31), bar(18, 24, 5, 31)],
        [slant(22), oval(0, 0, 9)],
        [plate(8), ...maze(3, 28)],
      ][i];
    case 2:
      return [
        [oval(0, 0, 47, 47)],
        [egg, oval(0, 0, 13, 23)],
        [oval(0, 0, 47, 63, 12), oval(0, 0, 18)],
        [egg, oval(0, -29, 12), oval(0, 29, 12)],
        [oval(0, 0, 47, 47), oval(0, 0, 19)],
        [egg, oval(0, 0, 19, 36, 4)],
        [oval(0, 0, 47, 65, 8), oval(-20, 0, 8), oval(20, 0, 8)],
        [egg, oval(0, 0, 25, 44)],
        [oval(0, 0, 47, 70, 16), oval(0, -22, 17), oval(0, 22, 11)],
        [egg, oval(0, 0, 30, 52, 8)],
      ][i];
    case 3:
      return [
        slant(10 + i * 2),
        ...[
          [oval(-18, 24, 10)],
          [bar(18, -30, 7, 19)],
          [oval(8, -31, 15, 10, 5)],
          [bar(-20, 40, 19, 5), oval(15, -32, 10)],
          [oval(-15, -25, 10), oval(18, 28, 9)],
          [bar(0, 0, 5, 35)],
          [oval(0, 0, 10), oval(0, 41, 10)],
          [bar(-10, -34, 23, 4), bar(12, 38, 20, 4)],
          [oval(0, -28, 14, 13, 3), oval(0, 32, 14, 13, 3)],
          [oval(0, -37, 20, 12), oval(0, 40, 20, 12)],
        ][i],
      ];
    case 4:
      return [
        [plate(), ...maze(2, 23)],
        [plate(13), ...maze(3, 24, -1)],
        [neck(15, 29), bar(0, 40, 22, 4)],
        [plate(8), bar(0, -18, 4, 54), bar(-25, 20, 11, 4), bar(25, 20, 11, 4)],
        [plate(), ...maze(4, 28)],
        [plate(8), bar(-17, -18, 4, 54), bar(17, 18, 4, 54)],
        [neck(13, 24), bar(-18, -41, 24, 4), bar(18, 41, 24, 4)],
        [plate(6), ...maze(3, 17)],
        [plate(7), ...maze(4, 20, -1)],
        [snake(14)],
      ][i];
    default:
      return [
        [hex, oval(0, 0, 24, 32, 6)],
        [plate(19), ...maze(3, 26), oval(12, 16, 4)],
        [neck(24, 27), oval(0, 0, 10), oval(0, -48, 13), oval(0, 48, 13)],
        [egg, oval(0, 0, 26, 50, 5)],
        [slant(27), bar(0, -34, 22, 5), bar(0, 37, 22, 5)],
        [plate(12), ...maze(4, 16)],
        [snake(23)],
        [egg, oval(0, -32, 17), oval(0, 32, 17), bar(0, 0, 30, 4)],
        [plate(6), ...maze(5, 17, -1)],
        [oval(0, 0, 47, 77, 32), oval(0, 0, 29, 49, 24)],
      ][i];
  }
}
export function stage(level: number) {
  const paths = outline(level);
  const edges = paths.flatMap((path) =>
    path.map(([x, y], i) => {
      const [u, v] = path[(i + 1) % path.length],
        dx = u - x,
        dy = v - y;
      return { x, y, v, dx, dy, len: dx * dx + dy * dy };
    }),
  );
  function valid([x, y]: Point, r = 4) {
    let inside = false;
    for (const e of edges) {
      const { dx, dy } = e,
        a = x - e.x,
        b = y - e.y;
      if (y > e.y !== y > e.v && a < (dx * b) / dy) inside = !inside;
      const t = Math.max(0, Math.min(1, (a * dx + b * dy) / e.len));
      if ((a - dx * t) ** 2 + (b - dy * t) ** 2 < r * r) return false;
    }
    return inside;
  }
  const grid: Point[] = [];
  for (let y = -76; y <= 76; y += 2)
    for (let x = -44; x <= 44; x += 2)
      if (valid([x, y], 4.6)) grid.push([x, y]);
  const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const nearest = (p: Point, choices = grid) =>
    choices.reduce((a, b) => (dist(a, p) < dist(b, p) ? a : b));
  const z = Math.floor((level - 1) / 10),
    i = (level - 1) % 10;
  const targets: Point[] = [
    [0, -84],
    [0, 84],
  ];
  if (level !== 1 && i % 3 !== 1)
    targets.push([-56, -28 + i * 6], [56, 28 - i * 6]);
  if (i === 1 || i === 5 || level === 1)
    targets.push([-50, -78], [50, -78], [-50, 78], [50, 78]);
  if (z === 4 || level === 56 || level === 57 || level === 59)
    targets.push([-52, -14], [52, 16], [-52, 42], [52, -42]);
  const holes: Point[] = [];
  for (const p of targets) {
    const h = nearest(p);
    if (holes.every((q) => dist(h, q) > 21)) holes.push(h);
  }
  const radius = 5.6 - z * 0.22;
  const open = grid.filter((p) => holes.every((h) => dist(h, p) > 11));
  const start = nearest([level === 1 ? 0 : (((i * 7) % 5) - 2) * 11, 46], open);
  const spots = [start];
  const count =
    level === 1
      ? 1
      : Math.min(6, 2 + Math.floor(level / 15) + (i === 9 ? 1 : 0));
  for (let k = 0; k < count; k++) {
    const p: Point =
      k === 0
        ? [0, -26]
        : [
            Math.sin(level * 17 + k * 9) * 29,
            Math.cos(level * 7 + k * 3.8) * 48,
          ];
    spots.push(
      nearest(
        p,
        open.filter((q) => spots.every((s) => dist(s, q) > 17)),
      ),
    );
  }
  const balls = spots.map(([x, y], n) => make(x / 100, y / 100, n));
  const arena: Arena = (b, wall) => {
    const hole = holes.findIndex(
      ([x, y]) => (b.x * 100 - x) ** 2 + (b.y * 100 - y) ** 2 < radius ** 2,
    );
    if (hole >= 0) return hole;
    for (let n = 0; n < edges.length; n++) {
      const e = edges[n],
        a = b.x * 100 - e.x,
        c = b.y * 100 - e.y;
      const t = Math.min(1, Math.max(0, (a * e.dx + c * e.dy) / e.len));
      const x = a - e.dx * t,
        y = c - e.dy * t,
        d2 = x * x + y * y;
      if (d2 < 1e4 * R * R && d2 > 0) {
        const d = Math.sqrt(d2);
        wall(x / d, y / d, R - d / 100, n);
      }
    }
    return -1;
  };
  function respawn(B: Ball[]) {
    const [x, y] = nearest(
      start,
      open.filter(([x, y]) =>
        B.every((b) => b.out || Math.hypot(b.x * 100 - x, b.y * 100 - y) > 7),
      ),
    );
    B[0] = make(x / 100, y / 100);
  }
  return {
    level,
    paths,
    holes,
    radius,
    balls,
    valid,
    respawn,
    z,
    rule: { ...rules(), arena, friction: 1.32 },
  };
}
export type Stage = ReturnType<typeof stage>;
export const freshOrbit = (level = 1) => ({
  report: matchStats(),
  level,
  lives: 3,
  miss: 0,
  score: 0,
  shots: 0,
  balls: stage(level).balls,
});
export type Flight = ReturnType<typeof freshOrbit>;
export function finishShot(f: Flight, pots: number) {
  f.shots++;
  if (pots) {
    f.miss = 0;
    f.score += 100 * pots + 50 * (pots - 1);
  } else if (++f.miss === 3) {
    f.miss = 0;
    f.lives--;
  }
  if (f.balls.slice(1).every((b) => b.out)) {
    f.score += f.lives * 100;
    return "clear";
  }
  return f.lives ? "play" : "lost";
}
