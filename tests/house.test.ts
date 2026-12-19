import { expect, it } from "vitest";
import {
  fresh,
  objective,
  setup,
  config,
  mayAdvance,
  tally,
  reward,
} from "../src/run";
import {
  chooseRule,
  houseDraft,
  keys,
  offerPrice,
  rerollPrice,
  powerScale,
  spinScale,
} from "../src/house";
it("keeps a mandatory draft on reload, preventing rerolls or duplicate rewards", () => {
  const g = fresh(7);
  g.phase = "house";
  g.level = 2;
  expect(chooseRule(g, 0)).toBe(false);
  g.score = g.goal;
  expect(mayAdvance(g)).toBe(false);
  const cards = houseDraft(g);
  expect(houseDraft(JSON.parse(JSON.stringify(g)))).toEqual(cards);
  expect(chooseRule(g, 4)).toBe(false);
  expect(chooseRule(g, 1)).toBe(true);
  expect(mayAdvance(g)).toBe(true);
  expect(chooseRule(g, 2)).toBe(false);
  expect(g.house).toEqual([cards[1]]);
  expect(fresh(7).house).toEqual([]);
});
it("offers three unique choices across all 6561 campaign paths and permits endless play", () => {
  const g = fresh(234);
  for (let path = 0; path < 3 ** 8; path++) {
    g.house = [];
    for (let j = 0; j < 8; j++) {
      g.level = j * 3 + 2;
      const picks = houseDraft(g);
      if (new Set(picks).size !== 3 || picks.some((k) => g.house.includes(k)))
        throw Error("duplicate at " + path);
      g.house.push(picks[Math.floor(path / 3 ** j) % 3]);
    }
  }
  g.house = [...keys];
  expect(new Set(houseDraft(g)).size).toBe(3);
});
it("keeps every campaign rule combination playable with maximum shot penalties", () => {
  const g = fresh(1);
  g.mods = [32];
  g.risk = true;
  for (let mask = 0; mask < 2 ** keys.length; mask++) {
    g.house = keys.filter((_, i) => mask & (1 << i));
    for (let level = 0; level < 24; level++) {
      g.level = level;
      const { goal, shots } = objective(g);
      if (shots < 1 || !Number.isFinite(goal) || goal <= 0)
        throw Error("Invalid objective");
    }
  }
});
it("combines shop fees and physics modifiers with upgrades", () => {
  const g = fresh(3);
  g.money = 25;
  g.score = g.goal;
  const payout = reward(g);
  g.house = [...keys];
  g.mods = [35];
  g.slick = true;
  expect(reward(g)).toBe(payout - 7);
  expect(offerPrice(g, 6)).toBe(5);
  expect(rerollPrice(g)).toBe(4);
  expect(config(g).friction).toBeCloseTo(0.57 * 1.2);
  expect(powerScale(g)).toBe(0.85);
  expect(spinScale(g)).toBe(0.7);
  expect(objective(g).goal).toBe(690);
});
it("stacks conditional score penalties, with insurance covering the extra scratch cost", () => {
  const g = fresh(1);
  g.house = ["scratch", "opener", "smash"];
  setup(g);
  const pot = { kind: "pot" as const, i: 1, f: 1, j: 0 };
  const first = tally(g, [pot], 81);
  expect(first.mult).toBeCloseTo(0.75 * 0.7);
  expect(tally(g, [pot], 80).mult).toBe(1.5);
  g.B[0].out = true;
  expect(tally(g, [], 40).penalty).toBe(250);
  g.B[0].out = true;
  g.mods = [24];
  expect(tally(g, [], 40).penalty).toBe(0);
});
