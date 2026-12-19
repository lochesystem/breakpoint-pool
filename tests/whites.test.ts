import { expect, it } from "vitest";
import { available, whites } from "../src/whites";

it("unlocks cue balls with existing trophy totals", () => {
  for (const [earned, count] of [
    [0, 3],
    [1, 4],
    [2, 4],
    [3, 5],
    [5, 5],
    [6, 6],
    [11, 6],
    [12, 7],
    [13, 7],
  ]) {
    expect(whites.filter((_, id) => available(id, earned))).toHaveLength(count);
  }
});

it("rejects invalid selections", () => {
  for (const id of [-1, 0.5, NaN, whites.length])
    expect(available(id, 13)).toBe(false);
});
it("reserves Supernova for clearing Orbit 30", () => {
  expect(available(7, 15, 29)).toBe(false);
  expect(available(7, 1, 30)).toBe(true);
});
