import { expect, test } from "vitest";
import { screenTilt } from "../src/mural";
test.each([
  [0, 1, 2],
  [90, -2, 1],
  [180, -1, -2],
  [270, 2, -1],
])("screen axes at %i degrees", (angle, x, y) => {
  const result = screenTilt(1, 2, angle);
  expect(result.x).toBeCloseTo(x);
  expect(result.y).toBeCloseTo(y);
});
