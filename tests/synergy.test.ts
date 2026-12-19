import { it, expect } from "vitest";
import { World, make, strike, Event } from "../src/physics";
import { config, fresh, tally, setup, materials, relics } from "../src/run";

it("resolves every pair of relics with a rotating material and boss", () => {
  let runs = 0;
  for (let i = 0; i < relics.length; i++)
    for (let j = i + 1; j < relics.length; j++) {
      let g = fresh(234);
      g.mods = [i, j];
      g.level = 2 + 3 * (runs % 8);
      setup(g);
      g.B = [
        make(0, 0.25),
        make(0, 0.02, 7, runs % materials.length),
        make(0.15, -0.25, 8),
        make(-0.18, -0.28, 4),
      ];
      let events: Event[] = [];
      strike(g.B[0], -Math.PI / 2, 3.1, 0, 0);
      let w = new World(g.B, config(g), (e) => events.push(e));
      while (w.step()) {}
      let result = tally(g, events, 52);
      if (
        !g.B.every(
          (b) => Number.isFinite(b.x + b.y) && b.vx === 0 && b.vy === 0,
        ) ||
        !Number.isFinite(result.points) ||
        events.length > 3000
      )
        throw new Error("unstable: " + i + " and " + j);
      runs++;
    }
  expect(runs).toBe(780);
}, 30000);

it("itemizes cash, base points and multipliers for a multi-pot", () => {
  const g = fresh(1, 5);
  g.B = [make(0, 0), make(0, 0, 2), make(0, 0, 4)];
  g.mods = [18, 30, 37];
  const events: Event[] = [1, 2].map((i) => ({ kind: "pot", i, j: 1, f: 1 }));
  const r = tally(g, events, 60);
  expect(r.cash).toBe(8);
  expect(r.base).toBe(375);
  expect(r.points).toBe(1500);
  expect(r.labels).toEqual(
    expect.arrayContaining([
      "Jackpot +$4",
      "Midas +$4",
      "Centelha +90 pts",
      "Combo ×2",
      "Abertura ×2",
    ]),
  );
  expect(tally(g, [], 60).labels).toEqual([]);
});
it("only reports physics perks that trigger", () => {
  const B = [make(0, 0.25), make(0, 0.02, 7)];
  let g = fresh(1);
  g.mods = [13, 5];
  const w = new World(B, config(g));
  strike(B[0], -Math.PI / 2, 1.8, 0, 0);
  while (w.first === -1 && w.step()) {}
  expect([...w.activated]).toEqual([13]);
});
