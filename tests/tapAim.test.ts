import { expect, test } from "vitest";
import { make, R, rules } from "../src/physics";
import { directAngle, pickBall } from "../src/tapAim";

test("a clear tap faces the ball in any direction and leaves the shot untouched", () => {
  for (const a of [0, Math.PI, -Math.PI / 2, Math.PI / 2, -2.1, 0.4]) {
    const balls = [make(0, 0), make(0.4 * Math.cos(a), 0.4 * Math.sin(a), 3)];
    const copy = structuredClone(balls);
    expect(directAngle(balls, rules(), 1)).toBeCloseTo(a);
    expect(balls).toEqual(copy);
  }
});
test("respect cue ball diameter, already pocketed balls, rails and obstacles", () => {
  const balls = [make(-0.7, 0), make(0.7, 0, 1), make(0.2, 2 * R - 0.001, 6)];
  expect(directAngle(balls, rules(), 1)).toBeNull();
  balls[2].y += 0.002;
  expect(directAngle(balls, rules(), 1)).toBe(0);
  balls[2].out = true;
  expect(directAngle(balls, rules(), 2)).toBeNull();
  expect(directAngle(balls, { ...rules(), bumper: true }, 1)).toBeNull();
  expect(
    directAngle(
      balls,
      {
        ...rules(),
        arena: (b, wall) => {
          if (b.x > 0) wall(-1, 0, 0.01, 5);
          return -1;
        },
      },
      1,
    ),
  ).toBeNull();
});
test("a tight group selects the closest center, never the cue ball", () => {
  const balls = [make(0, 0), make(15, 0, 1), make(30, 0, 2)];
  const pick = (x: number) =>
    pickBall(balls, x, 0, (b) => ({ ...b, radius: 6 }), true);
  expect(pick(5)).toBe(-1);
  expect(pick(17)).toBe(1);
  expect(pick(28)).toBe(2);
  expect(pick(55)).toBe(-1);
});
