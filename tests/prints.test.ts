import { it, expect } from "vitest";
import { pairs, pairing, printInfo, printFace } from "../src/prints";
import { relics, rarity } from "../src/run";

it("gives each relic one reversible pairing and a tip in both languages", () => {
  expect(pairs.flatMap(([a, b]) => [a, b]).sort((a, b) => a - b)).toEqual(
    relics.map((_, i) => i),
  );
  relics.forEach((r, i) => {
    const { mate, tip } = pairing(i, false);
    expect(pairing(mate, true).mate).toBe(i);
    expect(tip).toBeTruthy();
    expect(pairing(i, true).tip).not.toEqual(tip);
    for (const en of [true, false]) {
      const info = printInfo(i, en);
      expect(info.tier).toBe(rarity(i));
      expect(info.name).toBeTruthy();
      expect(printFace(i, en)).toContain(r[0]);
      expect(Number(info.number)).toBe(i + 1);
    }
  });
});
