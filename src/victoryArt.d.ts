import type { Profile } from "./portrait";
export function createVictoryArt(
  canvas: HTMLCanvasElement,
  profile: Profile,
  fur: string,
  accent: string,
  bossLabel: string,
  en: boolean,
): (seconds: number) => void;
