import { expect, test } from "vitest";
import { World, make, rules, strike, type Event } from "../src/physics";
import { playback, snapshot } from "../src/review";

test("replays reproduce the original contacts without mutating the game or the recording", () => {
  const balls = [make(0, 0.2), make(0, -0.25, 3)];
  const r = rules();
  const angle = -Math.PI / 2;
  strike(balls[0], angle, 3, 0.25, 0);
  const shot = snapshot(balls, r, angle, 60, 0.25, 0);
  const original = structuredClone(shot.balls);
  const events: Event[] = [];
  const live = new World(balls, r, (e) => events.push(e));
  while (live.step()) {}
  expect(events.some((e) => e.kind === "pot")).toBe(true);
  const end = structuredClone(balls);
  r.mods.push(8);
  expect(shot.rules.mods).not.toContain(8);
  for (let i = 0; i < 2; i++) {
    const replay: Event[] = [];
    const copy = playback(shot, (e) => replay.push(e));
    while (copy.step()) {}
    expect(replay).toEqual(events);
    expect(copy.balls).toEqual(end);
    expect(balls).toEqual(end);
    expect(shot.balls).toEqual(original);
  }
});
