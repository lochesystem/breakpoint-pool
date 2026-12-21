// Horizontal thumb displacement controls angular velocity, independent of the ball.
export function turnRate(dx: number, sensitivity: number) {
  const x = Math.min(1, Math.max(0, (Math.abs(dx) - 4) / 64));
  return Math.sign(dx) * sensitivity * (0.11 * x + 3.6 * x * x * x);
}
// Pool uses a wider neutral zone than Orbit. The same normalized travel
// drives the indicator and the rate so the end stops match on every screen.
export function aimTravel(dx: number) {
  if (Math.abs(dx) <= 8) return 0;
  return Math.sign(dx) * Math.min(1, (Math.abs(dx) - 8) / 74);
}
export function cueRate(travel: number, sensitivity: number) {
  return sensitivity * (0.12 * travel + 1.56 * travel ** 3);
}
