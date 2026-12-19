// Metres, seconds. u,v are the contact velocities due to rolling, with reversed sign.
export const R = 0.028575,
  W = 1.27,
  H = 0.635,
  dt = 1 / 480;
export const holes = [
  [-W, -H],
  [0, -H],
  [W, -H],
  [W, H],
  [0, H],
  [-W, H],
];
export const jaws = holes.flatMap(([x, y]) =>
  x
    ? [
        [x - Math.sign(x) * 0.092, y + Math.sign(y) * 0.011],
        [x + Math.sign(x) * 0.011, y - Math.sign(y) * 0.092],
      ]
    : [
        [-0.078, y + Math.sign(y) * 0.011],
        [0.078, y + Math.sign(y) * 0.011],
      ],
);
export const make = (x: number, y: number, n = 0, m = 0) => ({
  x,
  y,
  n,
  m,
  prevX: x,
  prevY: y,
  enchant: 0,
  vx: 0,
  vy: 0,
  u: 0,
  v: 0,
  s: 0,
  out: false,
  mag: 0,
  dist: 0,
});
export type Ball = ReturnType<typeof make>;
export const speed = (b: Ball) => Math.hypot(b.vx, b.vy);
export type Event = {
  kind: "hit" | "rail" | "pot" | "burst";
  i: number;
  j: number;
  f: number;
  stop?: boolean;
  range?: number;
};
export type Arena = (
  ball: Ball,
  rebound: (nx: number, ny: number, depth: number, edge: number) => void,
) => number;
export const rules = () => ({
  arena: undefined as Arena | undefined,
  special: -1,
  target: -1,
  friction: 1,
  bounce: 0.82,
  mass: 1,
  boss: -1,
  locked: -1,
  turn: 0,
  mods: [] as number[],
  bumper: false,
  portal: false,
});
export type Rules = ReturnType<typeof rules>;
export function strike(
  b: Ball,
  a: number,
  f: number,
  top: number,
  side: number,
) {
  b.vx = Math.cos(a) * f;
  b.vy = Math.sin(a) * f;
  b.u = b.vx * top * 1.6;
  b.v = b.vy * top * 1.6;
  b.s = side * f;
}
export class World {
  t = 0;
  quiet = 0;
  first = -1;
  activated = new Set<number>();
  private starts: { x: number; y: number }[];
  split = false;
  teleported = false;
  constructor(
    public balls: Ball[],
    public r = rules(),
    public emit = (e: Event) => {},
  ) {
    this.starts = balls.map(({ x, y }) => ({ x, y }));
  }
  step() {
    let { balls: B, r, emit, activated } = this,
      has = (n: number) => r.mods.includes(n);
    const ghost =
      this.first < 0 &&
      r.special === 2 &&
      r.target > 0 &&
      B[r.target] &&
      !B[r.target].out;
    this.t += dt;
    let moving = false;
    for (let i = 0; i < B.length; i++) {
      let b = B[i];
      b.prevX = b.x;
      b.prevY = b.y;
      if (b.out) continue;
      // The spirit ball follows a straight path until normal contact resolution.
      // Ignore fields, jaws, other balls and cushions only during this approach.
      if (!i && ghost) {
        const target = B[r.target],
          angle = Math.atan2(target.y - b.y, target.x - b.x);
        const v = 3.8;
        b.vx = Math.cos(angle) * v;
        b.vy = Math.sin(angle) * v;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.dist += v * dt;
        moving = true;
        continue;
      }
      let force = (x: number, y: number, k: number, radius: number) => {
        let dx = x - b.x,
          dy = y - b.y,
          d = Math.hypot(dx, dy);
        if (d > 0 && d < radius) {
          let p = (k * (1 - d / radius) * dt) / d;
          b.vx += dx * p;
          b.vy += dy * p;
          if (y === -H && has(4)) activated.add(4);
        }
      };
      if (this.t < 3.2 && speed(b) > 0.025) {
        if (has(4)) force(0, -H, 6, 0.36);
        if (r.boss === 7) force(0, 0, 2.2, 1.25);
        if (r.boss === 2)
          force(
            0.5 * Math.cos(this.t * 2),
            0.28 * Math.sin(this.t * 2),
            3,
            0.6,
          );
      }
      if (r.special === 3 && i && this.t < 5 && speed(b) > 0.025) {
        for (let j = 0; j < holes.length; j++) {
          if (r.boss === 0 && j % 3 === r.turn % 3) continue;
          force(holes[j][0], holes[j][1], 16, 0.31);
        }
      }
      if (b.mag > 0) {
        b.mag -= dt;
        for (let c of B)
          if (c !== b && !c.out) {
            let d = Math.hypot(c.x - b.x, c.y - b.y);
            if (d < 0.36 && d > 0.06) {
              let p = (dt * 1.6 * (1 - d / 0.36)) / d;
              c.vx += (b.x - c.x) * p;
              c.vy += (b.y - c.y) * p;
            }
          }
      }
      let sx = b.vx - b.u,
        sy = b.vy - b.v,
        slip = Math.hypot(sx, sy),
        mu = r.friction * (has(3) ? 0.64 : 1) * (r.boss === 1 ? 0.55 : 1);
      if (slip > 0.00001) {
        let k = Math.min(2 / 7, (dt * 1.95 * mu) / slip);
        b.vx -= sx * k;
        b.vy -= sy * k;
        b.u += sx * k * 2.5;
        b.v += sy * k * 2.5;
      } else {
        let k = Math.max(0, 1 - (dt * 0.25 * mu) / (speed(b) || 1e-8));
        b.u = b.vx *= k;
        b.v = b.vy *= k;
      }
      b.s *= 0.998;
      let f = speed(b);
      if (f < 0.001 && slip < 0.002) {
        b.vx = b.vy = b.u = b.v = 0;
        continue;
      }
      moving = true;
      if (f > 8) {
        b.vx *= 8 / f;
        b.vy *= 8 / f;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.dist += f * dt;
      function wall(nx: number, ny: number, depth: number, j: number) {
        b.x += nx * depth;
        b.y += ny * depth;
        let vn = b.vx * nx + b.vy * ny;
        if (vn >= 0) return;
        let kick =
          Math.max(-0.24, Math.min(0.24, b.s * 0.22)) * Math.min(1, -vn);
        let impulse = -vn * (1 + (has(1) ? 0.965 : r.bounce));
        b.vx += nx * impulse - ny * kick;
        b.vy += ny * impulse + nx * kick;
        b.s *= 0.5;
        b.u *= 0.6;
        b.v *= 0.6;
        if (has(1) && -vn > 0.08) activated.add(1);
        emit({ kind: "rail", i, j, f: -vn });
      }
      if (r.arena) {
        const j = r.arena(b, wall);
        if (j >= 0) {
          b.out = true;
          emit({ kind: "pot", i, j, f });
        }
        continue;
      }
      let X = Math.abs(b.x),
        Y = Math.abs(b.y);
      if (r.bumper) {
        let d = Math.hypot(b.x, b.y) || 1e-6;
        if (d < R + 0.055) wall(b.x / d, b.y / d, R + 0.055 - d, 5);
      }
      if (
        X < W - 0.12 &&
        Y < H - 0.12 &&
        !(r.portal && Math.hypot(b.x - 0.45, b.y) < 0.07)
      )
        continue;
      let pot = r.portal && b.n && Math.hypot(b.x - 0.45, b.y) < 0.06 ? 6 : -1;
      for (let j = 0; j < 6; j++) {
        let [x, y] = holes[j];
        if (
          Math.hypot(x - b.x, y - b.y) <
          (x ? 0.067 : 0.062) + (has(39) ? 0.009 : 0)
        ) {
          if (r.boss === 0 && j % 3 === r.turn % 3) {
            let d = Math.hypot(x - b.x, y - b.y) || 1;
            wall((b.x - x) / d, (b.y - y) / d, 0.085 - d, j);
            break;
          }
          if (has(39) && Math.hypot(x - b.x, y - b.y) >= (x ? 0.067 : 0.062))
            activated.add(39);
          pot = j;
          break;
        }
      }
      if (pot >= 0) {
        b.out = true;
        const start = this.starts[i];
        emit({
          kind: "pot",
          i,
          j: pot,
          f,
          range: start ? Math.hypot(b.x - start.x, b.y - start.y) : 0,
        });
        if (b.m === 5 || has(5)) {
          if (has(5)) activated.add(5);
          for (let c of B)
            if (!c.out) {
              let dx = c.x - b.x,
                dy = c.y - b.y,
                d = Math.hypot(dx, dy);
              if (d < 0.72 && d > 0.001) {
                let k = (1.85 * (1 - d / 0.72)) / d;
                c.vx += dx * k;
                c.vy += dy * k;
              }
            }
          emit({ kind: "burst", i, j: pot, f });
        }
        continue;
      }
      for (let [x, y] of jaws) {
        let d = Math.hypot(b.x - x, b.y - y);
        if (d < R + 0.011 && d > 0)
          wall((b.x - x) / d, (b.y - y) / d, R + 0.011 - d, 4);
      }
      if (X > W - R && (Y < H - 0.092 || X > W))
        wall(-Math.sign(b.x), 0, X - W + R, b.x > 0 ? 1 : 3);
      if (Y > H - R && ((X > 0.078 && X < W - 0.092) || Y > H))
        wall(0, -Math.sign(b.y), Y - H + R, b.y > 0 ? 2 : 0);
    }
    for (let i = 0; i < B.length; i++) {
      let a = B[i];
      if (a.out) continue;
      for (let j = i + 1; j < B.length; j++) {
        let b = B[j];
        if (b.out) continue;
        if (!i && ghost && j !== r.target) continue;
        let x = b.x - a.x,
          y = b.y - a.y,
          d2 = x * x + y * y;
        if (d2 >= 4 * R * R) continue;
        let d = Math.sqrt(d2),
          nx = d ? x / d : 1,
          ny = d ? y / d : 0;
        let m = a.n ? (a.m === 1 ? 1.8 : 1) : r.mass,
          n = b.m === 1 ? 1.8 : 1;
        let p = (2 * R - d) / (n + m);
        a.x -= nx * p * n;
        a.y -= ny * p * n;
        b.x += nx * p * m;
        b.y += ny * p * m;
        let f = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (f <= 0.000001) continue;
        let k = (1.955 * f) / (m + n),
          ang = 0.035 * (a.s - b.s) * Math.min(1, f);
        a.vx -= nx * k * n - ny * ang;
        a.vy -= ny * k * n + nx * ang;
        b.vx += nx * k * m - ny * ang;
        b.vy += ny * k * m + nx * ang;
        a.s *= 0.7;
        b.s *= 0.7;
        if (this.first === -1 && !i) {
          this.first = j;
          if (r.special === 1) {
            for (const c of B) {
              if (c === a || c === b || c.out) continue;
              const dx = c.x - b.x,
                dy = c.y - b.y,
                d = Math.hypot(dx, dy);
              if (d > 0 && d < 0.85) {
                const push = (3.4 * (1 - d / 0.85)) / d;
                c.vx += dx * push;
                c.vy += dy * push;
              }
            }
            emit({ kind: "burst", i: j, j: -1, f });
          }
          if (has(6)) {
            activated.add(6);
            let gx = b.x + nx * (R * 2 + 0.002),
              gy = b.y + ny * (R * 2 + 0.002);
            if (free(B, gx, gy)) {
              a.x = gx;
              a.y = gy;
            }
            a.vx += nx * f * 0.48;
            a.vy += ny * f * 0.48;
          }
          if (has(13)) {
            activated.add(13);
            a.u = a.v = a.vx = a.vy = 0;
          }
        }
        if (f > 0.06) {
          emit({
            kind: "hit",
            i,
            j,
            f,
            stop: speed(a) < 0.12 && Math.hypot(a.u, a.v) < 0.35,
          });
          if (this.t < 4 && (has(0) || b.m === 4)) {
            b.mag = 0.48;
            if (has(0)) activated.add(0);
          }
          if (b.m === 6) {
            a.u = a.v = a.vx = a.vy = 0;
          }
          if (b.m === 9 && !this.teleported) {
            let other = B.find((c) => c.n && c !== a && c !== b && !c.out);
            if (other) {
              this.teleported = true;
              let x = b.x,
                y = b.y;
              b.x = other.x;
              b.y = other.y;
              other.x = x;
              other.y = y;
            }
          }
          if (
            b.m === 10 &&
            f > 1 &&
            !this.split &&
            B.length < 22 &&
            free(B, b.x - ny * 0.075, b.y + nx * 0.075)
          ) {
            this.split = true;
            B.push({
              ...make(b.x - ny * 0.075, b.y + nx * 0.075, b.n),
              vx: -ny,
              vy: nx,
            });
          }
          if (b.m === 7) {
            b.vx += a.vx * 0.25;
            b.vy += a.vy * 0.25;
            a.vx *= 0.75;
            a.vy *= 0.75;
          }
          if (has(7) && !this.split && B.length < 22 && f > 1) {
            let cx = b.x - ny * 0.075,
              cy = b.y + nx * 0.075;
            if (free(B, cx, cy)) {
              activated.add(7);
              this.split = true;
              B.push({ ...make(cx, cy, b.n), vx: -ny, vy: nx });
            }
          }
        }
      }
    }
    this.quiet = moving ? 0 : this.quiet + 1;
    if (this.t > 20 || this.quiet >= 3) {
      for (let b of B) b.vx = b.vy = b.u = b.v = b.s = b.mag = 0;
      return false;
    }
    return true;
  }
}
export function free(B: Ball[], x: number, y: number) {
  return (
    Math.abs(x) < W - 0.07 &&
    Math.abs(y) < H - 0.07 &&
    B.every((b) => b.out || Math.hypot(x - b.x, y - b.y) > 2 * R + 0.001)
  );
}
export function preview(
  B: Ball[],
  r: Rules,
  a: number,
  f: number,
  t: number,
  s: number,
  limit: number,
  predictTarget = false,
  predictBanks = false,
) {
  let rail = false;
  let b = B.map((x) => ({ ...x })),
    w = new World(b, r, (e) => {
      if (e.kind === "rail" && e.i === 0) rail = true;
    }),
    lines: number[][] = [[], []],
    ghost: number[] = [];
  strike(b[0], a, f, t, s);
  for (let k = 0; k < limit; k++) {
    if (k % 5 === 0)
      for (let [l, i] of [0, w.first].entries())
        if (i >= 0 && !b[i].out) lines[l].push(b[i].x, 0.002, b[i].y);
    if (!w.step()) break;
    if (rail && !predictBanks && !predictTarget) {
      lines[0].push(b[0].x, 0.002, b[0].y);
      break;
    }
    if (!ghost.length && w.first >= 0) {
      ghost = [b[0].x, b[0].y];
      if (!predictTarget) {
        lines[0].push(b[0].x, 0.002, b[0].y);
        break;
      }
    }
  }
  return { lines, ghost };
}

export function rearAim(b: Ball, x: number, y: number, current: number) {
  if (Math.hypot(x - b.x, y - b.y) < R * 1.4) return current;
  return Math.atan2(b.y - y, b.x - x);
}
