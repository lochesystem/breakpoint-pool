// CSS pixels keep the same travel on screens with different pixel densities.
export function pullDistance(height: number) {
  return Math.max(95, Math.min(220, height * 0.38));
}
export function pullPower(distance: number, max: number) {
  const deadZone = 10;
  if (distance <= deadZone) return 0;
  const ratio = Math.min(1, (distance - deadZone) / (max - deadZone));
  return Math.round(5 + 95 * ratio ** 1.2);
}
export const releaseTime = 0.13;
export function cueTravel(power: number) {
  return 0.014 + power * 0.00255;
}
