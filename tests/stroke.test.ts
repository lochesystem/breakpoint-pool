import { it, expect } from "vitest";
import { pullPower, pullDistance, cueTravel } from "../src/stroke";
it("ignores taps, upward travel and dragging back to the start", () => {
  const max = pullDistance(390);
  expect([-120, 0, 6, 10].map((y) => pullPower(y, max))).toEqual([0, 0, 0, 0]);
  expect(pullPower(87, max)).toBe(52);
  expect(pullPower(120, max)).toBeGreaterThan(pullPower(87, max));
  expect(pullPower(0, max)).toBe(0);
});
it("allows a full stroke on short and tall screens and caps the impulse", () => {
  for (let h of [320, 390, 844, 1280]) {
    const max = pullDistance(h);
    expect(max).toBeLessThan(h / 2);
    expect(pullPower(max, max)).toBe(100);
    expect(pullPower(h, max)).toBe(100);
  }
  expect(cueTravel(95)).toBeGreaterThan(cueTravel(30));
});
