import { expect, it } from "vitest";
import { fresh, setup, config, tally, cues } from "../src/run";
import { activate, refill, refillPrice, specials } from "../src/special";
import { World, make, strike, type Event } from "../src/physics";

it("grants one refill for the whole route, independent of equipment and table", () => {
  expect(specials.length).toBe(cues.length);
  const g = fresh(1, 6);
  setup(g);
  g.shots = 0;
  expect(activate(g)).toBe(true);
  expect(g.shots).toBe(2);
  expect(activate(g)).toBe(false);
  g.money = 11;
  g.phase = "shop";
  g.score = g.goal;
  expect(refill(g)).toBe(false);
  g.money = 35;
  expect(refillPrice(g)).toBe(12);
  expect(refill(g)).toBe(true);
  expect(g.money).toBe(23);
  expect(refill(g)).toBe(false);
  g.level++;
  g.cue = 2;
  setup(g);
  expect(activate(g, 0)).toBe(false);
  expect(activate(g, 999)).toBe(false);
  g.cue = 6;
  expect(activate(g)).toBe(true);
  const saved = JSON.parse(JSON.stringify(g));
  saved.cue = 1;
  setup(saved);
  expect(activate(saved)).toBe(false);
  saved.phase = "shop";
  saved.score = saved.goal;
  expect(refill(saved)).toBe(false);
});
it("Oracle hits the chosen target first through a blocker on every boss", () => {
  for (let level = 2; level < 24; level += 3) {
    const g = fresh(1, 2);
    g.level = level;
    g.B = [make(-1, 0), make(-0.5, 0, 3), make(1, 0, 4)];
    expect(activate(g, 2)).toBe(true);
    const r = config(g);
    r.target = 2;
    const w = new World(g.B, r);
    strike(g.B[0], 0, 3, 0, 0);
    for (let i = 0; i < 480 && w.first === -1; i++) w.step();
    expect(w.first).toBe(2);
    expect(g.B[2].vx).toBeGreaterThan(0);
    expect(g.B[1].vx).toBe(0);
  }
});
it("Comet pushes nearby balls only on first impact", () => {
  const g = fresh(1, 1);
  g.B = [make(-0.1, 0), make(0, 0, 2), make(0, 0.3, 1)];
  activate(g);
  let bursts = 0;
  const w = new World(g.B, config(g), (e) => {
    if (e.kind === "burst") bursts++;
  });
  strike(g.B[0], 0, 2, 0, 0);
  for (let i = 0; i < 40; i++) w.step();
  expect(g.B[2].vy).toBeGreaterThan(0);
  expect(bursts).toBe(1);
});
it("Lotus pulls moving objects only toward open pockets", () => {
  function pull(turn: number) {
    const g = fresh(1, 3);
    g.level = 2;
    g.turn = turn;
    g.B = [make(-0.5, 0), make(0, -0.45, 2), make(0, 0.44, 3)];
    activate(g);
    strike(g.B[1], 0, 0.1, 0, 0);
    new World(g.B, config(g)).step();
    expect(g.B[2].vy).toBe(0);
    return g.B[1].vy;
  }
  expect(pull(0)).toBeLessThan(0);
  expect(pull(1)).toBe(0);
});
function score(cue: number, n: number, on: boolean, bank = false) {
  const g = fresh(1, cue);
  g.B = [make(-0.4, 0), make(0, 0, 3), make(0.2, 0.1, 4)];
  const events: Event[] = [];
  if (bank) events.push({ kind: "rail", i: 1, j: 0, f: 1 });
  for (let i = 1; i <= n; i++) {
    g.B[i].out = true;
    events.push({ kind: "pot", i, j: 1, f: 1 });
  }
  if (on) activate(g);
  const r = config(g),
    result = tally(g, events, 60, false, r.special);
  return { ...result, shots: g.shots, mass: r.mass };
}
it("Classic refunds misses and doubles successful shots", () => {
  expect(score(0, 0, true).shots).toBe(score(0, 0, false).shots + 1);
  expect(score(0, 1, true).points).toBe(2 * score(0, 1, false).points);
});
it("Titan raises mass and triples only bank shots", () => {
  expect(score(4, 1, true).mass).toBe(4);
  expect(score(4, 1, true).points).toBe(score(4, 1, false).points);
  expect(score(4, 1, true, true).points).toBe(
    3 * score(4, 1, false, true).points,
  );
});
it("Jackpot and Viper stack with existing cue bonuses", () => {
  expect(score(5, 2, true).cash).toBe(score(5, 2, false).cash + 20);
  expect(score(7, 1, true).points).toBe(3 * score(7, 1, false).points);
  expect(score(7, 2, true).points).toBe(5 * score(7, 2, false).points);
});
