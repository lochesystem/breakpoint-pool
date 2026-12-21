import type { Profile } from "./portrait";
export function createVictoryArt(
  canvas: HTMLCanvasElement,
  profile: Profile,
  fur: string,
  accent: string,
  bossLabel: string,
  en: boolean,
  mode?: "win" | "loss" | "pot" | "combo" | "scratch" | "miss",
  bossIndex?: number,
): (seconds: number) => void;
