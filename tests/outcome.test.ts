import { expect, it } from "vitest";
import { fresh, setup } from "../src/run";
import { replenish, rescues } from "../src/outcome";

it("only offers actions that can restore a turn", () => {
  const g = fresh(42, 6);
  setup(g);
  const before = structuredClone(g);
  g.mods = [8, 9];
  g.items.fill(2);
  expect(rescues(g, before)).toEqual([]);
  g.shots = 0;
  expect(rescues(g, before)).toEqual(["use1", "special", "undo", "extra"]);
  g.special = "spent";
  g.money = 3;
  g.items[1] = 0;
  expect(rescues(g, null)).toEqual([]);
  g.used = true;
  expect(rescues(g, before)).toEqual([]);
  g.money = 4;
  expect(rescues(g, before)).toEqual(["extra"]);
  g.score = g.goal;
  expect(rescues(g, before)).toEqual([]);
});
it("refreshes an empty rack without resetting the run or the rescue", () => {
  const g = fresh(777);
  setup(g);
  for (const b of g.B.slice(1)) b.out = true;
  Object.assign(g, {
    shots: 0,
    turn: 5,
    scope: 0,
    used: true,
    score: 99,
    streak: 2,
  });
  expect(replenish(g)).toBe(false);
  g.shots++;
  const before = structuredClone(g);
  expect(replenish(g)).toBe(true);
  expect(g.B.some((b) => b.n && !b.out)).toBe(true);
  expect({ ...g, B: [] }).toEqual({ ...before, B: [] });
  expect(replenish(g)).toBe(false);
});
