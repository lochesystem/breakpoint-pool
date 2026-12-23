export const counters = () => ({
  shots: 0,
  balls: 0,
  hits: 0,
  streak: 0,
  longest: 0,
  multi: 0,
});
export function matchStats() {
  return { seconds: 0, players: [counters(), counters()], partial: false };
}
export type Report = ReturnType<typeof matchStats>;
export type Line = ReturnType<typeof counters>;
export function logShot(line: Line, balls: number) {
  line.shots++;
  line.balls += balls;
  line.streak = balls ? line.streak + 1 : 0;
  line.longest = Math.max(line.longest, line.streak);
  if (balls) line.hits++;
  if (balls >= 2) line.multi++;
}
export const accuracy = (line: Line) =>
  line.shots ? Math.round((line.hits * 100) / line.shots) : 0;
export const clock = (s: number) =>
  Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
export function records(prev: Partial<Line>, line: Line) {
  return {
    balls: Math.max(prev.balls || 0, line.balls),
    longest: Math.max(prev.longest || 0, line.longest),
    multi: Math.max(prev.multi || 0, line.multi),
  };
}
