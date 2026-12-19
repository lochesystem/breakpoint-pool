import { it, expect } from "vitest";
import {
  fresh,
  objective,
  tally,
  setup,
  linkFactor,
  averageNeeded,
} from "../src/run";
import { make, type Event, World } from "../src/physics";

function rack() {
  const g = fresh(20);
  g.B = [
    make(0, 0),
    make(0, 0, 1),
    make(0, 0, 3),
    make(0, 0, 8),
    make(0, 0, 7),
  ];
  return g;
}
const pot = (i: number, range = 0): Event => ({
  kind: "pot",
  i,
  j: 2,
  f: 1,
  range,
});
const rail = (i: number, j = 2): Event => ({ kind: "rail", i, j, f: 1 });
it("uses the full normal ladder, recalculates pace and stacks risk modifiers", () => {
  const g = fresh(2);
  expect(
    Array.from({ length: 24 }, (_, level) => objective({ ...g, level }).goal),
  ).toEqual([
    600, 900, 1200, 1500, 2250, 3000, 3500, 5250, 7000, 7500, 11250, 15000,
    15000, 22500, 30000, 30000, 45000, 60000, 60000, 90000, 120000, 120000,
    180000, 240000,
  ]);
  g.level = 23;
  g.house = ["target"];
  g.hard = g.risk = true;
  expect(objective(g)).toEqual({ goal: 483000, shots: 4 });
  expect(averageNeeded(600, 110, 5)).toBe(98);
  expect(averageNeeded(600, 335, 4)).toBe(67);
  expect(averageNeeded(600, 601, 4)).toBe(0);
  expect(averageNeeded(600, 300, 0)).toBe(0);
});
it("ignores unrelated hits, other balls, cue rails, jaws, bumpers and events after the pot", () => {
  const g = rack();
  const events: Event[] = [
    { kind: "hit", i: 0, j: 1, f: 1 },
    { kind: "hit", i: 1, j: 2, f: 1 },
    rail(0),
    rail(2),
    rail(1, 4),
    rail(1, 5),
    pot(1),
    rail(1),
  ];
  expect(tally(g, events, 50).points).toBe(110);
  expect(tally(rack(), [rail(1), rail(1), pot(1, 1)], 50).mult).toBe(2.25);
  expect(tally(rack(), [pot(1, 0.999)], 50).mult).toBe(1);
});
it("measures long pots from positions at the start of the shot", () => {
  const g = rack();
  g.B = [make(-0.6, 0.12), make(0, 0.55, 1)];
  g.B[1].vy = -1.7;
  const events: Event[] = [];
  const w = new World(g.B, undefined, (e) => events.push(e));
  while (w.step()) {}
  expect(events.find((e) => e.kind === "pot")?.range).toBeGreaterThan(1);
  expect(tally(g, events, 50).points).toBe(165);
});
it("rewards multi-pots and a clean final eight", () => {
  const g = rack();
  expect(tally(g, [pot(1), pot(2)], 50).mult).toBe(3);
  expect(tally(rack(), [pot(1), pot(2), pot(3)], 50).mult).toBe(6);
  expect(tally(rack(), [pot(3)], 50).mult).toBe(1);
  const end = rack();
  end.B.slice(1).forEach((b) => (b.out = true));
  expect(tally(end, [pot(3)], 50).mult).toBe(4);
  end.B[0].out = true;
  expect(tally(end, [pot(3)], 50).mult).toBe(1);
});
it("keeps the clean streak through save and resets it on miss, foul or new table", () => {
  const g = rack();
  tally(g, [pot(1)], 50);
  expect(tally(JSON.parse(JSON.stringify(g)), [pot(2)], 50).mult).toBe(1.5);
  tally(g, [], 50);
  expect(g.streak).toBe(0);
  tally(g, [pot(2)], 50);
  g.B[0].out = true;
  tally(g, [pot(3)], 50);
  expect(g.streak).toBe(0);
  tally(g, [pot(4)], 50);
  setup(g);
  expect(g.streak).toBe(0);
});
it("combines number seven, odd, bank and last shot then applies the league bonus once", () => {
  const g = rack();
  g.mods = [10, 11, 14, 17];
  g.shots = 0;
  g.level = 21;
  const r = tally(g, [rail(4), pot(4)], 50);
  expect(r.points).toBe(947 * 1.5 * 2 * 3 * 4 * 17);
  expect(linkFactor(21, 8)).toBe(17);
  expect(r.labels).toContain("Sintonia (4) ×17");
});
it("counts a cash relic only once across multiple pots and never links inactive effects", () => {
  const g = rack();
  g.mods = [18, 23, 14];
  g.level = 21;
  expect(tally(g, [pot(1), pot(2)], 50).mult).toBe(3);
});
