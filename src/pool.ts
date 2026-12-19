import {
  Ball,
  Event,
  free,
  holes,
  make,
  R,
  rules,
  strike,
  World,
} from "./physics";
import { rng, Run } from "./run";

function triangle(balls: Ball[], y: number) {
  let row = 1,
    first = 0;
  balls.forEach((b, i) => {
    if (i === first + row) {
      first += row;
      row++;
    }
    const count = Math.min(row, balls.length - first);
    b.x = b.prevX = 0.47 + (row - 1) * 0.0501;
    b.y = b.prevY = y + (i - first - (count - 1) / 2) * 0.0576;
  });
}
export function fullRack() {
  const balls = [1, 9, 2, 10, 8, 3, 4, 11, 5, 12, 6, 13, 7, 14, 15].map((n) =>
    make(0, 0, n),
  );
  triangle(balls, 0);
  return [make(-0.64, 0), ...balls];
}

// Only the scatter is automatic. Resolve candidates with the game's fixed
// timestep and keep the first one that leaves all the player's balls in play.
export function opening(g: Run, bumper: boolean) {
  let rand = rng((g.seed + Math.imul(g.level + 1, 0x9e3779b1)) >>> 0);
  const r = { ...rules(), bumper, friction: 1.22 };
  for (let trial = 0; trial < 32; trial++) {
    // A repeatable reserve sequence covers unusually unlucky seeds.
    if (trial === 12) rand = rng(1817);
    const y = bumper ? 0.18 : 0.13 * (rand() - 0.5);
    const balls = g.B.slice(1).map((b) => make(0, 0, b.n));
    triangle(balls, y);
    const cue = make(-0.66, y + (rand() - 0.5) * 0.38);
    const a = Math.atan2(
      y - cue.y + (rand() - 0.5) * 0.048,
      balls[0].x - cue.x,
    );
    const force = 4.8 + rand() * 1.65;
    const rack = [cue, ...balls];
    const end = rack.map((b) => ({ ...b }));
    strike(end[0], a, force, 0, 0);
    const w = new World(end, r);
    while (w.step() && !end.some((b) => b.out)) {}
    if (
      end.some((b) => b.out) ||
      end.some((b, i) =>
        end
          .slice(i + 1)
          .some((q) => Math.hypot(q.x - b.x, q.y - b.y) < 2 * R - 0.00005),
      )
    )
      continue;
    if (Math.abs(end[0].y) > 0.51 || Math.abs(end[0].x) > 1.14) continue;
    const restore = (b: Ball, i: number) => ({
      ...make(b.x, b.y, b.n, g.B[i].m),
      enchant: g.B[i].enchant,
    });
    return { rack, a, force, r, end: end.map(restore) };
  }
  // In case no safe break was found keep the original playable seed.
  return null;
}
export type Match = {
  cpu: boolean;
  player: number;
  solids: number;
  turn: number;
  hand: boolean;
  winner: number;
  reason: string;
};
export const match = (cpu: boolean): Match => ({
  cpu,
  player: 0,
  solids: -1,
  turn: 0,
  hand: false,
  winner: -1,
  reason: "",
});
export function legal(m: Match, B: Ball[]) {
  const left = B.filter(
    (b) =>
      !b.out &&
      b.n &&
      b.n !== 8 &&
      (m.solids < 0 || b.n < 8 === (m.solids === m.player)),
  );
  return left.length ? left : B.filter((b) => b.n === 8 && !b.out);
}
export function resolve(m: Match, before: Ball[], events: Event[]) {
  const hit = events.findIndex((e) => e.kind === "hit" && e.i === 0);
  const first = before[events[hit]?.j];
  const pots = events.filter((e) => e.kind === "pot").map((e) => before[e.i].n);
  const allowed = legal(m, before);
  const reason = pots.includes(0)
    ? "scratch"
    : !first
      ? "miss"
      : !allowed.includes(first)
        ? "wrong"
        : !pots.length && !events.slice(hit + 1).some((e) => e.kind === "rail")
          ? "rail"
          : "";
  m.reason = reason;
  m.hand = !!reason;
  m.turn++;
  if (pots.includes(8)) {
    const won = !reason && first?.n === 8;
    m.winner = won ? m.player : 1 - m.player;
    if (!won && !reason) m.reason = "early";
    return;
  }
  if (!reason && pots.length && m.solids < 0)
    m.solids = pots[0] < 8 ? m.player : 1 - m.player;
  if (reason || !pots.some((n) => allowed.some((b) => b.n === n)))
    m.player = 1 - m.player;
}
export function placeWhite(B: Ball[]) {
  B[0].out = true;
  for (let i = 0; i < 110; i++) {
    const x = -0.64 + 0.14 * (i % 11),
      y =
        0.1 *
        Math.ceil(Math.floor(i / 11) / 2) *
        (Math.floor(i / 11) % 2 ? 1 : -1);
    if (free(B, x, y)) {
      B[0] = make(x, y);
      return;
    }
  }
}
// Prefer a clear, shallow cut. The opponent uses the same shot as a human.
export function plan(m: Match, B: Ball[]) {
  const cue = B[0],
    targets = legal(m, B);
  let best = -Infinity,
    angle = 0,
    power = 42;
  function clear(x: number, y: number, u: number, v: number, skip: Ball) {
    const dx = u - x,
      dy = v - y;
    return B.slice(1).every((b) => {
      if (b.out || b === skip) return true;
      const t = Math.min(
        1,
        Math.max(
          0,
          ((b.x - x) * dx + (b.y - y) * dy) / (dx * dx + dy * dy || 1),
        ),
      );
      return Math.hypot(b.x - x - t * dx, b.y - y - t * dy) >= R * 2;
    });
  }
  for (const b of targets) {
    const dx = b.x - cue.x,
      dy = b.y - cue.y;
    const direct =
      (clear(cue.x, cue.y, b.x, b.y, b) ? -3 : -6) - Math.hypot(dx, dy);
    if (direct > best) {
      best = direct;
      angle = Math.atan2(dy, dx);
    }
    for (const [x, y] of holes) {
      const d = Math.hypot(x - b.x, y - b.y),
        nx = (x - b.x) / d,
        ny = (y - b.y) / d;
      const u = b.x - 2 * R * nx,
        v = b.y - 2 * R * ny,
        len = Math.hypot(u - cue.x, v - cue.y);
      const cos = ((u - cue.x) * nx + (v - cue.y) * ny) / len;
      if (
        cos < 0.36 ||
        !clear(cue.x, cue.y, u, v, b) ||
        !clear(b.x, b.y, x, y, b)
      )
        continue;
      const score = cos * 3 - len - d;
      if (score > best) {
        best = score;
        angle = Math.atan2(v - cue.y, u - cue.x);
        power = Math.min(80, Math.round(28 + 10 * len + (10 * d) / cos));
      }
    }
  }
  return { angle: angle + (Math.random() - 0.5) * 0.018, power };
}
