import { it, expect } from "vitest";
import { fresh, setup, tally, config, offers } from "./run";
import { World, strike, Event } from "./physics";
it("first shot is playable across seeds", () => {
  for (let i = 0; i < 30; i++) {
    let g = fresh(i * 123457);
    setup(g);
    let b = g.B[0],
      c = g.B[1],
      ev: Event[] = [];
    strike(b, Math.atan2(c.y - b.y, c.x - b.x), 0.058 * 52, 0, 0);
    let w = new World(g.B, config(g), (e) => ev.push(e));
    while (w.step()) {}
    expect(c.out).toBe(true);
    expect(b.out).toBe(false);
    expect(tally(g, ev, 52).n).toBeGreaterThan(0);
  }
});
it("reproduces a full seeded itinerary with distinct store offers", () => {
  let a = fresh(5),
    b = fresh(5);
  for (let level = 0; level < 24; level++) {
    for (let g of [a, b]) {
      g.level = level;
      setup(g);
      offers(g);
    }
    expect(a).toEqual(b);
    expect(new Set(a.offer).size).toBe(5);
  }
});
it("scores a pair of pots, a scratch and a shop bonus once each", () => {
  let g = fresh(11);
  setup(g);
  g.mods = [18, 28];
  g.B[1].n = 1;
  g.B[2].n = 4;
  g.B[0].out = true;
  g.B[1].out = g.B[2].out = true;
  let result = tally(
    g,
    [0, 1, 2].map((i) => ({ kind: "pot", i, j: 0, f: 1 })),
    50,
  );
  expect(result.cash).toBe(4);
  expect(g.money).toBe(10);
  expect(result.mult).toBe(6);
  expect(result.penalty).toBe(100);
  expect(g.B[0].out).toBe(false);
});
it("produces non-overlapping starts across 100 seeds and every boss", () => {
  for (let s = 0; s < 100; s++)
    for (let level = 0; level < 24; level++) {
      let g = fresh(s);
      g.level = level;
      setup(g);
      for (let a of g.B)
        for (let b of g.B)
          if (a !== b && Math.hypot(a.x - b.x, a.y - b.y) < 0.05715)
            throw new Error("Overlap " + s + " " + level);
    }
});
