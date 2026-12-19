import { expect, it } from "vitest";
import { make, preview, rearAim, rules } from "../src/physics";
import {
  fresh,
  armScope,
  spendScope,
  setup,
  mayAdvance,
  objective,
} from "../src/run";

it("aims away from the finger and ignores movement inside the cue ball", () => {
  const b = make(0.2, 0.2);
  expect(rearAim(b, -1, 0.2, 1)).toBe(0);
  expect(rearAim(b, 0.2, 0.9, 0)).toBeCloseTo(-Math.PI / 2);
  expect(rearAim(b, 0.2, 0.2, 1.5)).toBe(1.5);
});
it("stops at first contact by default and only predicts the target when requested", () => {
  const balls = [make(0, 0.4), make(0, 0.1, 2)];
  const line = (enabled: boolean) =>
    preview(balls, rules(), -Math.PI / 2, 2, 0, 0, 600, enabled);
  expect(line(false).lines[1]).toEqual([]);
  expect(line(false).lines[0].at(-1)).toBeCloseTo(0.157, 2);
  expect(line(true).lines[1].length).toBeGreaterThan(6);
});
it("limits Telescope to two chosen shots and keeps the count on reload", () => {
  let g = fresh(234);
  setup(g);
  expect(armScope(g)).toBe(false);
  g.mods = [15];
  spendScope(g);
  expect(g.scope).toBe(2);
  for (let i = 0; i < 2; i++) {
    expect(armScope(g)).toBe(true);
    g = JSON.parse(JSON.stringify(g));
    expect(armScope(g)).toBe(false);
    spendScope(g);
  }
  expect(armScope(g)).toBe(false);
  g.level++;
  setup(g);
  expect(armScope(g)).toBe(true);
});
it("checks the actual score at the shop and previews the next contract", () => {
  let g = fresh(1);
  setup(g);
  expect(g.goal).toBe(330);
  g.phase = "shop";
  g.score = 329;
  expect(mayAdvance(g)).toBe(false);
  g.score = 330;
  expect(mayAdvance(g)).toBe(true);
  g.level++;
  g.risk = true;
  g.mods = [16];
  let next = objective(g);
  setup(g);
  expect(next).toEqual({ goal: g.goal, shots: g.shots });
});
it("leaves bank shots to the player unless using Oracle", () => {
  const balls = [make(0.3, 0)];
  const guide = (banks: boolean) =>
    preview(balls, rules(), Math.PI / 2, 3, 0, 0, 300, false, banks);
  expect(guide(false).lines[0].at(-1)).toBeCloseTo(0.606, 2);
  expect(guide(true).lines[0].at(-1)).toBeLessThan(0.55);
  expect(guide(true).lines[1]).toEqual([]);
});
