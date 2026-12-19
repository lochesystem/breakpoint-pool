import { expect, test } from "vitest";
import { hasFounder, originBall } from "../src/founder";
import { available } from "../src/whites";

test("only the Android beta grants founder status, retained on update", () => {
  expect(hasFounder(true, true, false)).toBe(true);
  expect(hasFounder(true, false, true)).toBe(true);
  expect(hasFounder(true, false, "true")).toBe(false);
  expect(hasFounder(false, true, true)).toBe(false);
  expect(hasFounder(true, false, false)).toBe(false);
});
test("Origin is separate from trophies and Orbit stages", () => {
  expect(available(originBall, 15, 60)).toBe(false);
  expect(available(originBall, 0, 0, true)).toBe(true);
  expect(available(7, 0, 0, true)).toBe(false);
});
