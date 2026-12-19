import { expect, it } from "vitest";
import { cuePose } from "../src/cuePose";
import { W, H, R } from "../src/physics";
import { cueTravel } from "../src/stroke";

it("clears the cushions and wood through the full stroke, including low spin", () => {
  for (const [x, z, a] of [
    [-1.206, -0.27, -0.43],
    [-0.17, 0.59, -0.96],
    [-W + R, 0, 0],
    [W - R, 0, Math.PI],
    [0.3, H - R, -Math.PI / 2],
    [0.3, -H + R, Math.PI / 2],
    [W - 0.08, H - 0.08, -2.4],
  ]) {
    for (const [side, top] of [
      [0, -1],
      [0, 0],
      [0, 1],
      [0.8, -0.6],
      [-1, 0],
    ]) {
      const hit = cuePose(x, z, a, side, top, 0);
      expect(Math.hypot(hit.x - x, hit.z - z, hit.y - R)).toBeCloseTo(R, 8);
      for (const pull of [0, cueTravel(0), cueTravel(100)]) {
        const p = cuePose(x, z, a, side, top, pull);
        expect(p.pitch).toBe(hit.pitch);
        expect(Math.hypot(p.x - hit.x, p.y - hit.y, p.z - hit.z)).toBeCloseTo(
          pull,
          8,
        );
        let min = Infinity;
        for (let d = 0; d < 1.4; d += 0.001) {
          const r = 0.0094 + (0.011 * d) / 1.4;
          const back = d * Math.cos(p.pitch);
          const gap =
            Math.min(
              W - Math.abs(p.x - back * Math.cos(a)),
              H - Math.abs(p.z - back * Math.sin(a)),
            ) - r;
          const bottom = p.y + d * Math.sin(p.pitch) - r;
          if (gap < 0.005) min = Math.min(min, bottom - 0.039);
          if (gap < -0.025) min = Math.min(min, bottom - 0.059);
        }
        expect(min).toBeGreaterThan(0);
      }
    }
  }
});
it("stays low in open space and rises gradually approaching the rail", () => {
  const angles = [0.8, 0.4, 0.2, 0.1, 0.05, R].map(
    (d) => cuePose(-W + d, 0, 0, 0, 0, 0).pitch,
  );
  expect(angles[0]).toBe(0.075);
  expect(angles).toEqual([...angles].sort((a, b) => a - b));
});
