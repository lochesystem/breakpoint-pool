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
