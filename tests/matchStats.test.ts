import { it, expect } from "vitest";
import {
  matchStats,
  logShot,
  accuracy,
  clock,
  records,
} from "../src/matchStats";
import { fresh, setup } from "../src/run";
import { freshOrbit } from "../src/orbit";
it("counts successful shots once, even on a triple", () => {
  const [p] = matchStats().players;
  expect(accuracy(p)).toBe(0);
  for (const n of [3, 1, 0, 2, 0]) logShot(p, n);
  expect(p).toEqual({
    balls: 6,
    hits: 3,
    shots: 5,
    longest: 2,
    multi: 2,
    streak: 0,
  });
  expect(accuracy(p)).toBe(60);
});
it("preserves distinct players and independent records", () => {
  const [p, q] = matchStats().players;
  logShot(p, 2);
  logShot(q, 0);
  expect(q.balls).toBe(0);
  expect(records({ longest: 4, balls: 10 }, p)).toEqual({
    balls: 10,
    longest: 4,
    multi: 1,
  });
});
it("preserves a run between tables, undo and save", () => {
  const g = fresh(1);
  setup(g);
  logShot(g.report.players[0], 2);
  const before = structuredClone(g);
  logShot(g.report.players[0], 1);
  expect(before.report.players[0].balls).toBe(2);
  g.level++;
  setup(g);
  expect(JSON.parse(JSON.stringify(g)).report.players[0].balls).toBe(3);
  expect(fresh(1).report.players[0].balls).toBe(0);
});
it("starts each orbit stage clean", () => {
  const f = freshOrbit();
  logShot(f.report.players[0], 1);
  expect(freshOrbit(2).report.players[0].shots).toBe(0);
});
it("displays active time beyond one hour", () =>
  expect(clock(3611.4)).toBe("60:11"));
