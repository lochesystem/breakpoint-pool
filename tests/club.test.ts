import { expect, test } from "vitest";
import { ballColor, cueColors, fabric, feltChoices } from "../src/club";
import { cues, materials, bosses } from "../src/run";

test("solids and their stripes share a hue, distinct from the cue ball", () => {
  const color = (n: number) => ballColor({ n, m: 0 });
  expect(new Set(Array.from({ length: 9 }, (_, n) => color(n))).size).toBe(9);
  for (let n = 1; n < 8; n++) expect(color(n + 8)).toBe(color(n));
});
test("special materials have their own appearance on solids and stripes", () => {
  const colors = materials.map((_, m) => ballColor({ n: 1, m }));
  expect(new Set(colors).size).toBe(materials.length);
  for (let m = 1; m < colors.length; m++)
    expect(ballColor({ n: 15, m })).toBe(colors[m]);
  expect(new Set(cueColors).size).toBe(cues.length + 5);
});
test("felt follows league and boss by default and cycles in endless play", () => {
  expect(fabric(0, -1, 0)).not.toBe(fabric(1, -1, 0));
  expect(fabric(0, -1, 0)).toBe(fabric(8, -1, 0));
  for (const i of bosses.keys()) {
    expect(fabric(i, i, 0)).toBeTruthy();
    expect(fabric(i, i, 0)).not.toBe(fabric(i, -1, 0));
  }
});
test("player-selected felt persists through boss and standard rounds", () => {
  for (let i = 1; i < feltChoices.length; i++) {
    expect(fabric(0, 0, i)).toBe(feltChoices[i]);
    expect(fabric(1, -1, i)).toBe(feltChoices[i]);
  }
});
