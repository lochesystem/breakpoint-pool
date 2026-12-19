// Horizontal thumb displacement controls angular velocity, independent of the ball.
export function turnRate(dx: number, sensitivity: number) {
  const x = Math.min(1, Math.max(0, (Math.abs(dx) - 4) / 64));
  return Math.sign(dx) * sensitivity * (0.11 * x + 3.6 * x * x * x);
}
export function dialAngle(a: number, portrait: boolean) {
  return a + (portrait ? Math.PI / 2 : 0);
}
