import { expect, test } from "vitest";
import { scores, pulse } from "../src/orbitSound";
import { zones } from "../src/orbit";

test("every sector has a distinct complete score with six sections", () => {
  expect(scores).toHaveLength(zones.length);
  expect(new Set(scores.map((s) => s.title)).size).toBe(zones.length);
  for (const s of scores) {
    const width = s.bass.length;
    for (const line of [...s.phrases, s.arp, s.drums])
      expect(line.length, s.title + " " + line).toBe(width);
    const sections = new Set<string>();
    for (let j = 0; j < 6; j++) {
      const events: number[][] = [];
      let time = 0;
      for (let i = 0; i < width * 8; i++) {
        time += pulse(s, j * width * 8 + i, (pitch, duration, level) =>
          events.push([i, pitch, duration, level]),
        );
      }
      expect(
        events.every(([, p, d, v]) => Number.isFinite(p) && d > 0 && v > 0),
      ).toBe(true);
      expect(time).toBeCloseTo((width * 8 * 15) / s.bpm);
      sections.add(JSON.stringify(events));
    }
    expect(sections.size).toBe(6);
  }
});
