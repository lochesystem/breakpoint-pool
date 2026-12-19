import { World, dt, holes, type Ball, type Rules } from "./physics";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export function ease(x: number) {
  const u = clamp01(x);
  return u * u * u * (10 + u * (-15 + 6 * u));
}
export interface CloseUp {
  index: number;
  pocket: number;
  yaw: number;
  mix: number;
  fall: number;
}

// Keep a short lead on the live world. Never advance a live ball, score or sound
// from the forecast. One continuous tracking move per shot avoids whip pans.
export class PocketCamera {
  private preview: World;
  private done = false;
  private duration = 0;
  private clock = 0;
  private lead = 0;
  private speed = 1;
  shot: CloseUp | null = null;
  constructor(balls: Ball[], rules: Rules) {
    const copy = balls.map((b) => ({ ...b }));
    this.preview = new World(copy, { ...rules, mods: [...rules.mods] }, (e) => {
      if (
        this.shot ||
        e.kind !== "pot" ||
        !e.i ||
        e.j >= holes.length ||
        e.i >= balls.length
      )
        return;
      const b = copy[e.i],
        [x, z] = holes[e.j];
      // Blend the incoming velocity with the pocket approach for glancing cuts.
      const length = Math.hypot(b.vx, b.vy) || 1;
      const dx = b.vx / length + (x - b.x) * 6,
        dz = b.vy / length + (z - b.y) * 6;
      this.shot = {
        index: e.i,
        pocket: e.j,
        yaw: Math.atan2(-dx, -dz),
        mix: 0,
        fall: 0,
      };
    });
  }
  get active() {
    return !!this.shot;
  }
  advance(simTime: number, delta: number, skip: boolean) {
    if (!this.shot && skip) this.done = true;
    if (!this.done && !this.shot) {
      while (this.preview.t < simTime + 0.53 && !this.shot) {
        if (!this.preview.step()) {
          this.done = true;
          break;
        }
      }
      if (this.active) {
        this.lead = Math.max(dt, this.preview.t - simTime);
        this.duration = 0.88 + this.lead * 0.32;
        this.speed = (this.lead / this.duration) * 0.22;
      }
    }
    const shot = this.shot;
    if (!shot) return delta;
    const old = this.clock;
    this.clock += delta;
    // Integral of a smooth deceleration, then ease back to normal time.
    const elapsed = (t: number) => {
      const u = clamp01(t / this.duration);
      const after = Math.max(0, t - this.duration);
      const v = clamp01((after - 0.28) / 0.68);
      return (
        this.lead * (u + 0.78 * (u - 2 * u ** 3 + u ** 4)) +
        after * this.speed +
        (1 - this.speed) *
          (0.68 * (v ** 3 - 0.5 * v ** 4) + Math.max(0, after - 0.96))
      );
    };
    const after = this.clock - this.duration;
    shot.mix =
      ease(this.clock / (this.duration * 0.82)) *
      (1 - ease((after - 0.3) / 0.78));
    shot.fall = clamp01(after / 0.32);
    if (after >= 1.08) {
      this.done = true;
      this.shot = null;
    }
    return elapsed(this.clock) - elapsed(old);
  }
}
