import { chooseRule, rerollPrice, offerPrice, powerScale } from "../src/house";
import { it, expect } from "vitest";
import {
  fresh,
  setup,
  tally,
  config,
  offers,
  reward,
  rarity,
  Run,
} from "../src/run";
import { World, strike, Event, holes, R } from "../src/physics";

// A deterministic player that samples straight cuts. No state edits or bonus scores.
function attempt(g: Run) {
  const c = g.B[0],
    angles: number[] = [];
  for (let b of g.B.slice(1)) {
    if (b.out) continue;
    for (let [x, y] of holes) {
      let d = Math.hypot(x - b.x, y - b.y),
        dx = (x - b.x) / d,
        dy = (y - b.y) / d;
      let u = b.x - c.x - 2 * R * dx,
        v = b.y - c.y - 2 * R * dy;
      if ((u * dx + v * dy) / Math.hypot(u, v) > 0.52)
        angles.push(Math.atan2(v, u));
    }
  }
  let best: Run | null = null;
  for (let angle of angles.concat([0, 0.5, -0.5, 1.4, 2, 3])) {
    let n = structuredClone(g),
      events: Event[] = [];
    n.shots--;
    let w = new World(n.B, config(n), (e) => events.push(e));
    strike(n.B[0], angle, 0.058 * 52 * powerScale(g), 0, 0);
    while (w.step()) {}
    tally(n, events, 52);
    if (!best || best.score < n.score) best = n;
    if (
      n.score >= g.goal ||
      n.score - g.score >= Math.max(250, (g.goal - g.score) / g.shots)
    )
      break;
  }
  return best!;
}
it("clears the campaign using legal cuts and store purchases", () => {
  let g = fresh(234);
  for (let i = 0; i < 24; i++) {
    g.level = i;
    setup(g);
    while (g.shots && g.score < g.goal) g = attempt(g);
    expect(
      g.score,
      "table " + (i + 1) + " / powers " + g.mods.join(","),
    ).toBeGreaterThanOrEqual(g.goal);
    g.money += reward(g);
    if (i % 3 === 2 && i < 23) {
      g.phase = "house";
      expect(chooseRule(g, i % 2)).toBe(true);
    }
    if (g.money >= 14 && g.slots < 8) {
      g.money -= 9;
      g.slots++;
    }
    g.roll = 0;
    for (let k = 0; k < 3; k++) {
      offers(g);
      for (let id of g.offer.slice(0, 3)) {
        let cost = offerPrice(g, 4 + rarity(id));
        if (
          g.money >= cost &&
          g.mods.length < g.slots &&
          [2, 11, 14, 16, 19, 22, 25, 26, 28, 29, 30, 32, 34, 37, 38].includes(
            id,
          )
        ) {
          g.mods.push(id);
          g.money -= cost;
        }
      }
      if (g.money < 5 || g.mods.length >= g.slots) break;
      g.money -= rerollPrice(g);
      g.roll++;
    }
  }
}, 30000);
