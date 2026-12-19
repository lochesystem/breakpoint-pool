/// <reference types="vite/client" />
// Bonus cosmetics have their own IDs. The 15 earned trophies never depend on beta access.
export const genesis = 7;
export const originBall = 8;
export const betaBuild = import.meta.env.VITE_FOUNDER_BETA === "1";
export function hasFounder(android: boolean, beta: boolean, saved: unknown) {
  return android && (beta || saved === true);
}

export const insignia = `<svg class="founderMark" viewBox="0 0 80 88" aria-hidden="true">
<path fill="#113347" stroke="#ffcd67" stroke-width="3" d="M40 3 75 20v29Q72 67 40 85 8 67 5 49V20Z"/>
<path fill="#061627" stroke="#3aeacf" stroke-width="2" d="M40 10 68 24v23Q65 62 40 76 15 62 12 47V24Z"/>
<path fill="#ffd572" d="M40 14 46 34 64 40 46 46 40 67 34 46 16 40 34 34Z"/>
<circle cx="40" cy="40" r="12" fill="#071827" stroke="#fff4bc" stroke-width="2"/>
<path stroke="#54ffda" stroke-width="3.3" fill="none" d="M36 33h5q7 3 0 7h-5 5q8 4 0 7h-5Zm0 7v7"/>
</svg>`;
