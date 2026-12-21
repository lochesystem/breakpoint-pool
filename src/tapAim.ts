import { R, World, strike, type Ball, type Rules } from "./physics";

export type Projection = { x: number; y: number; radius: number };
export function pickBall(
  balls: Ball[],
  x: number,
  y: number,
  project: (b: Ball) => Projection | null,
  touch: boolean,
) {
  let best = Infinity,
    index = -1;
  for (const [i, b] of balls.entries()) {
    if (b.out) continue;
    const p = project(b);
    if (!p) continue;
    const distance = Math.hypot(p.x - x, p.y - y);
    if (
      distance < best &&
      distance <= Math.max(p.radius + 3, touch ? 20 : 10)
    ) {
      best = distance;
      index = i;
    }
  }
  // A tap closer to the white should never select a neighbouring ball.
  return index > 0 ? index : -1;
}

// Check only the approach. This does not choose a pocket or predict a cut.
export function directAngle(balls: Ball[], rules: Rules, index: number) {
  const cue = balls[0],
    target = balls[index];
  if (!cue || cue.out || !target || target.out || !index) return null;
  const dx = target.x - cue.x,
    dy = target.y - cue.y;
  const angle = Math.atan2(dy, dx);
  const distance = Math.hypot(dx, dy);
  if (distance < 1e-6) return null;
  const travel = Math.max(0, distance - 2 * R);
  for (const b of balls) {
    if (b === cue || b === target || b.out) continue;
    const x = b.x - cue.x,
      y = b.y - cue.y;
    const along = (x * dx + y * dy) / distance;
    if (along <= 0) continue;
    const k = Math.min(along, travel) / distance;
    if (Math.hypot(x - k * dx, y - k * dy) < 2 * R - 1e-7) return null;
  }
  // Use the same jaws, arena boundaries, bumpers and pockets as a live shot.
  const white = { ...cue };
  strike(white, angle, 5, 0, 0);
  let blocked = false;
  const sim = new World([white], { ...rules, special: -1 }, () => {
    blocked = true;
  });
  while (white.dist - cue.dist < travel) {
    if (!sim.step() || blocked || white.out) return null;
  }
  return angle;
}

export function ballTap(e: PointerEvent, index: number) {
  const { clientX: x, clientY: y, pointerId: id, timeStamp: start } = e;
  const slop = e.pointerType === "mouse" ? 5 : 10;
  return {
    id,
    index,
    valid: (event: PointerEvent) =>
      event.pointerId === id &&
      event.timeStamp - start < 450 &&
      Math.hypot(event.clientX - x, event.clientY - y) <= slop,
  };
}
