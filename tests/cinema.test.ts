import { expect, test } from "vitest";
import { PocketCamera } from "../src/cinema";
import { turnRate, dialAngle } from "../src/controls";
import { World, dt, make, rules, strike } from "../src/physics";

test("thumb rotation is symmetric, precise near center and bounded", () => {
  expect(turnRate(4, 1)).toBe(0);
  expect(turnRate(-35, 1)).toBe(-turnRate(35, 1));
  expect(turnRate(10, 1)).toBeLessThan(0.02);
  expect(turnRate(90, 1)).toBe(turnRate(68, 1));
  expect(turnRate(68, 1) * 2).toBeGreaterThan(2 * Math.PI);
  expect(dialAngle(0, true)).toBe(Math.PI / 2);
});

test.each([30, 60, 120])(
  "forecast tracks the physical pocket at %i fps",
  (fps) => {
    const balls = [make(0, 0.2), make(0, -0.25, 7)];
    strike(balls[0], -Math.PI / 2, 3, 0, 0);
    const camera = new PocketCamera(balls, rules());
    const before = structuredClone(balls);
    const live = new World(balls, rules(), () => {});
    let t = 0,
      seen = false,
      down = false,
      previous = 0;
    for (let i = 0; i < fps * 3; i++) {
      t += camera.advance(t, 1 / fps, false);
      if (!i) expect(balls).toEqual(before);
      while (live.t + dt <= t) live.step();
      const frame = camera.shot;
      if (!frame) continue;
      expect(frame.index).toBe(1);
      expect(frame.pocket).toBe(1);
      if (frame.fall > 0) {
        expect(balls[1].out).toBe(true);
        if (!down) expect(frame.mix).toBe(1);
        down = true;
      } else seen = true;
      expect(Math.abs(previous - frame.mix)).toBeLessThan(0.12);
      previous = frame.mix;
    }
    expect(seen && down).toBe(true);
    expect(previous).toBeLessThan(0.01);
    expect(camera.active).toBe(false);
  },
);

test("corner pot, fast forward and scratch", () => {
  const balls = [make(0, 0), make(0.91, 0.275, 6)];
  strike(balls[1], Math.PI / 4, 2, 0, 0);
  const c = new PocketCamera(balls, rules());
  c.advance(0, 0.01, false);
  expect(c.shot?.pocket).toBe(3);
  c.advance(0.01, 0.16, true);
  expect(c.shot?.mix).toBeLessThan(0.1);
  const skip = new PocketCamera(balls, rules());
  expect(skip.advance(0, 0.16, true)).toBe(0.16);
  expect(skip.active).toBe(false);
  const white = make(0, 0.45);
  strike(white, Math.PI / 2, 1, 0, 0);
  const scratch = new PocketCamera([white], rules());
  scratch.advance(0, 0.04, false);
  expect(scratch.active).toBe(false);
});
