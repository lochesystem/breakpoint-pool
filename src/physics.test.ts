import { it, expect } from "vitest";
import { World, make, strike, free, preview, rules, R } from "./physics";
it("transfers impulse without tunneling", () => {
  let B = [make(-0.4, 0), make(0.2, 0, 1)],
    w = new World(B);
  strike(B[0], 0, 8, 0, 0);
  while (w.step() && w.first === -1) {}
  expect(B[1].vx).toBeGreaterThan(7);
  expect(B[0].vx).toBeLessThan(0.3);
});
it("predicts contact and pockets the target", () => {
  let B = [make(0, 0.28), make(0, 0, 1)],
    w = new World(B);
  expect(preview(B, rules(), -Math.PI / 2, 2, 0, 0, 600).ghost[1]).toBeCloseTo(
    R * 2,
    2,
  );
  strike(B[0], -Math.PI / 2, 2, 0, 0);
  while (w.step()) {}
  expect(B[1].out).toBe(true);
  expect(free(B, B[0].x, B[0].y)).toBe(false);
});
it("draw and follow produce opposite directions after short straight contact", () => {
  for (let sign of [-1, 1]) {
    let B = [make(-0.16, 0), make(0, 0, 2)],
      w = new World(B);
    strike(B[0], 0, 2, sign * 0.65, 0);
    for (let i = 0; i < 115; i++) w.step();
    expect(B[0].vx * sign).toBeGreaterThan(0.1);
  }
});
it("side spin changes the first rebound", () => {
  let B = [make(0.34, 0)],
    w = new World(B);
  strike(B[0], Math.PI / 2, 3, 0, 0.8);
  for (let i = 0; i < 140; i++) w.step();
  expect(B[0].vy).toBeLessThan(0);
  expect(Math.abs(B[0].vx)).toBeGreaterThan(0.05);
});
it("gives the same result at 30, 60 and 120 Hz", () => {
  function run(fps: number) {
    let B = [make(-0.6, 0.04), make(0.1, 0, 1), make(0.33, 0.16, 7)],
      w = new World(B);
    strike(B[0], 0, 4, 0.27, -0.34);
    for (let frame = 0; frame < fps * 12; frame++)
      for (let k = 0; k < 480 / fps; k++) if (!w.step()) return B;
    return B;
  }
  expect(run(30)).toEqual(run(120));
  expect(run(30)).toEqual(run(60));
});
it("keeps a hard break finite, separated and at rest", () => {
  const B = [make(-0.64, 0)];
  for (let j = 0; j < 5; j++)
    for (let k = 0; k <= j; k++)
      B.push(make(0.47 + j * 0.0501, (k - j / 2) * 0.0576, B.length));
  let w = new World(B);
  strike(B[0], 0, 7.7, 0, 0);
  while (w.step()) {}
  expect(w.t).toBeLessThan(20);
  for (let a of B.filter((b) => !b.out)) {
    expect(Math.abs(a.x)).toBeLessThan(1.28);
    expect(Math.abs(a.y)).toBeLessThan(0.64);
    expect(a.vx).toBe(0);
    for (let b of B)
      if (b !== a && !b.out)
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(
          2 * R - 0.0002,
        );
  }
});
it("magnetism and explosions respect the simulation time limit", () => {
  let r = rules();
  r.mods = [0, 1, 3, 4, 5, 6, 7, 12, 39];
  r.boss = 7;
  let B = [
    make(-0.5, 0),
    make(0, 0, 1),
    make(0.22, 0.02, 2, 4),
    make(0.15, 0.18, 3, 5),
  ];
  let w = new World(B, r);
  strike(B[0], 0, 6, 1, 0.6);
  while (w.step()) {}
  expect(w.t).toBeLessThan(20.01);
  for (let b of B) expect(Number.isFinite(b.x + b.y)).toBe(true);
});
