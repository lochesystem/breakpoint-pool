import { it, expect } from "vitest";
import { stage, freshOrbit, finishShot } from "../src/orbit";
import { World, strike } from "../src/physics";
it("connects every spawn to every pocket with ball-width clearance", () => {
  const layouts = new Set();
  for (let l = 1; l <= 60; l++) {
    const s = stage(l);
    layouts.add(JSON.stringify([s.paths, s.holes, s.balls]));
    const reached = new Set<number>();
    const queue = [[s.balls[0].x * 100, s.balls[0].y * 100].map(Math.round)];
    for (let k = 0; k < queue.length; k++) {
      const [x, y] = queue[k],
        key = x * 200 + y;
      if (reached.has(key) || !s.valid([x, y], 2.86)) continue;
      reached.add(key);
      if (s.holes.some(([u, v]) => Math.hypot(u - x, v - y) < s.radius))
        continue;
      queue.push([x - 2, y], [x + 2, y], [x, y + 2], [x, y - 2]);
    }
    for (const [x, y] of [
      ...s.balls.map((b) => [Math.round(b.x * 100), Math.round(b.y * 100)]),
    ])
      expect
        .soft(reached.has(x * 200 + y), "level " + l + " " + x + "," + y)
        .toBe(true);
    for (const [x, y] of s.holes)
      expect
        .soft(
          [...reached].some(
            (n) =>
              Math.hypot(
                Math.round(n / 200) - x,
                n - 200 * Math.round(n / 200) - y,
              ) < s.radius,
          ),
          "pocket " + l + " " + x + "," + y,
        )
        .toBe(true);
  }
  expect(layouts.size).toBe(60);
});
it("keeps full-power shots inside every arena", () => {
  for (let l = 1; l <= 60; l++) {
    const s = stage(l);
    for (let i = 0; i < 5; i++) {
      const B = structuredClone(s.balls),
        w = new World(B, s.rule);
      strike(B[0], i * 1.3 + l * 0.37, 5, 0.25, 0.6);
      while (w.step()) {}
      for (const b of B)
        if (!b.out)
          expect(s.valid([b.x * 100, b.y * 100], 2.6), "level " + l).toBe(true);
    }
  }
}, 30000);
it("opens with a straight pot, credits a clear and counts only consecutive misses", () => {
  const f = freshOrbit(),
    w = new World(f.balls, stage(1).rule);
  strike(f.balls[0], -Math.PI / 2, 1.6, 0, 0);
  while (w.step()) {}
  expect(f.balls[1].out).toBe(true);
  expect(finishShot(f, 1)).toBe("clear");
  expect(f.score).toBe(400);
  const g = freshOrbit(2);
  for (const n of [0, 0, 1, 0, 0]) finishShot(g, n);
  expect(g.lives).toBe(3);
  for (let i = 0; i < 6; i++) finishShot(g, 0);
  expect(finishShot(g, 0)).toBe("lost");
});
