import { expect, test } from "vitest";
import { awards, defaults, equip, progress, record } from "../src/career";

const veteran = {
  tables: 24,
  won: 1,
  seen: Array.from({ length: 10 }, (_, i) => i),
  best: 4000,
  pots: 66,
};
const index = (key: string) => awards.findIndex((a) => a[0] === key);
test("old stats unlock historical prizes but do not invent shot records", () => {
  const values = progress(veteran, defaults);
  for (const key of ["won", "boss", "relics", "best", "pots", "tables"]) {
    const i = index(key);
    expect(values[i]).toBe(awards[i][1]);
  }
  for (const key of ["bank", "classic", "cpu", "double", "series"])
    expect(values[index(key)]).toBe(0);
});
test("only a rail by the potted ball counts, and a scratch cancels the shot", () => {
  const p = { ...defaults };
  const rail = { kind: "rail", i: 1 } as const,
    pot = { kind: "pot", i: 1 } as const;
  record(p, [{ ...rail, i: 0 }, pot, rail], true);
  expect(p.bank).toBe(0);
  record(p, [rail, pot, { ...pot, i: 2 }, { ...pot, i: 0 }], true);
  expect(p).toMatchObject({ classic: 1, bank: 0, double: 1 });
  record(p, [rail, pot, { ...pot, i: 2 }], true);
  expect(p).toMatchObject({ classic: 3, bank: 1, double: 2 });
});
test("mastery requires all original trophies, slots equip independently", () => {
  const p = { ...defaults, classic: 3, series: 3, bank: 1, double: 2 };
  const last = index("all");
  expect(progress(veteran, p)[last]).toBe(11);
  equip(p, progress(veteran, p), last);
  expect(p.cue).toBe(0);
  p.cpu = 1;
  const values = progress(veteran, p);
  expect(values[last]).toBe(12);
  for (const i of [last, index("pots"), index("boss")]) equip(p, values, i);
  expect(p).toMatchObject({ cue: 5, stamp: 1, table: 2 });
  equip(p, values, last);
  expect(p).toMatchObject({ cue: 0, stamp: 1, table: 2 });
});
test("Orbit trophies preserve the original Prisma requirement", () => {
  const p = { ...defaults, orbit: 60 };
  const list = progress(veteran, p);
  expect(list[index("all")]).toBe(progress(veteran, defaults)[index("all")]);
  for (const [i, [key]] of awards.entries())
    if (key === "orbit") equip(p, list, i);
  expect(p).toMatchObject({ cue: 6, stamp: 5 });
});
