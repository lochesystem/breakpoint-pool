import { it, expect } from "vitest";
import {
  fullRack,
  opening,
  match,
  legal,
  resolve,
  plan,
  placeWhite,
} from "../src/pool";
import { fresh, setup, config } from "../src/run";
import { strike, World, R } from "../src/physics";
const hit = (j: number) => ({ kind: "hit" as const, i: 0, j, f: 2 });
const pot = (i: number) => ({ kind: "pot" as const, i, j: 0, f: 2 });
it("places the 8 at the center and different groups at the back corners", () => {
  const B = fullRack();
  expect(B[5].n).toBe(8);
  expect(B[11].n < 8).not.toBe(B[15].n < 8);
  expect(new Set(B.map((b) => b.n)).size).toBe(16);
});
it("assigns stripes and passes a dry turn after a rail", () => {
  const m = match(false),
    B = fullRack();
  resolve(m, B, [hit(1), pot(2)]);
  expect(m.solids).toBe(1);
  expect(m.player).toBe(0);
  B[2].out = true;
  expect(legal(m, B)).toHaveLength(6);
  resolve(m, B, [hit(4), { kind: "rail", i: 4, j: 0, f: 1 }]);
  expect(m.player).toBe(1);
  expect(m.hand).toBe(false);
});
it("requires a legal first contact and ball in hand after a scratch", () => {
  const B = fullRack(),
    m = match(true);
  resolve(m, B, [hit(1)]);
  expect(m.reason).toBe("rail");
  resolve(m, B, [hit(3), pot(0), pot(3)]);
  expect(m.hand).toBe(true);
  expect(m.solids).toBe(-1);
  placeWhite(B);
  expect(B[0].out).toBe(false);
  m.solids = 0;
  resolve(m, B, [hit(2), pot(1)]);
  expect(m.reason).toBe("wrong");
  expect(m.hand).toBe(true);
  expect(Number.isFinite(plan(m, B).angle)).toBe(true);
});
it("the 8 wins only after clearing the group and without scratching", () => {
  const B = fullRack(),
    m = match(false);
  m.solids = 0;
  resolve(m, B, [hit(5), pot(5)]);
  expect(m.winner).toBe(1);
  for (const b of B) if (b.n > 0 && b.n < 8) b.out = true;
  const last = { ...match(false), solids: 0 },
    scratch = { ...last };
  resolve(last, B, [hit(5), pot(5)]);
  resolve(scratch, B, [hit(5), pot(5), pot(0)]);
  expect([last.winner, scratch.winner]).toEqual([0, 1]);
});
it("replays an identical break in all 24 stages without consuming resources or changing materials", () => {
  const g = fresh(234);
  g.deck.forEach((b, i) => {
    b.m = i % 11;
    b.enchant = i % 2;
  });
  for (let i = 0; i < 24; i++) {
    g.level = i;
    setup(g);
    const original = structuredClone(g);
    const br = opening(g, config(g).bumper)!;
    expect(g).toEqual(original);
    const { rack, a, force, r, end } = br;
    strike(rack[0], a, force, 0, 0);
    const w = new World(rack, r);
    while (w.step()) {}
    expect(rack.map((b) => [b.x, b.y])).toEqual(end.map((b) => [b.x, b.y]));
    expect(end.map((b) => [b.n, b.m, b.enchant])).toEqual(
      g.B.map((b) => [b.n, b.m, b.enchant]),
    );
    expect(
      end.every(
        (b, i) =>
          !b.out &&
          !b.vx &&
          !b.vy &&
          end
            .slice(i + 1)
            .every((q) => Math.hypot(q.x - b.x, q.y - b.y) > 2 * R - 0.0001),
      ),
    ).toBe(true);
  }
});
it("reserves a safe fallback break for every allowed rack size", () => {
  const g = fresh(9);
  for (let i = 0; i < 24; i++) {
    g.level = i;
    setup(g);
    g.seed = (1817 - Math.imul(i + 1, 0x9e3779b1)) >>> 0;
    expect(opening(g, config(g).bumper)).not.toBeNull();
  }
});
