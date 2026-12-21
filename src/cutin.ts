import { paintPortrait, type Profile } from "./portrait";
import "./cutin.css";

const ink = [
  "#ff774a",
  "#73caff",
  "#5af0b4",
  "#b8f56f",
  "#ff684e",
  "#ffc145",
  "#77ebff",
  "#d79aff",
];
// Broken strokes along both edges of the printed strip.
const brush = `<svg class="brush" viewBox="0 0 600 32" preserveAspectRatio="none" aria-hidden="true">
<path fill="var(--ink)" d="M0 19L146 1 72 15 210 7 163 17 315 8 256 19 432 0 391 10 600 5 600 22 0 28Z"/>
<path fill="#ffedb8" d="M0 14L41 9 23 15 133 4 86 12 178 11 154 16 263 8 222 14 351 6 320 13 407 4 384 12 490 7 465 11 600 1V17L552 21 563 16 448 24 491 17 340 23 369 17 164 25 185 20 0 29Z"/>
<path fill="#100d19" d="M0 22L77 16 61 20 229 13 191 19 373 14 322 21 505 12 475 17 600 9V12L475 21 498 16 261 25 289 19 0 26Z"/>
<path fill="#fff7cc" d="M5 10L94 1 26 10ZM238 6L389 0 272 6ZM431 30L556 19 497 27ZM58 31L175 23 99 30Z"/>
</svg>`;

export function specialIntro(
  player: Profile | null,
  id: number,
  title: string,
  reduced: boolean,
) {
  const root = document.createElement("div");
  root.id = "specialIntro";
  root.setAttribute("role", "status");
  root.style.setProperty("--ink", ink[id]);
  root.innerHTML = `<div class="slash"><div class="streaks"></div>${brush}
 <canvas width="512" height="512" aria-hidden="true"></canvas>${brush}
 <div class="callout"><em></em><b></b><strong></strong></div><i></i><i></i></div>`;
  const panel = root.querySelector<HTMLElement>(".slash")!;
  const canvas = root.querySelector("canvas")!;
  const words = title.split(" ");
  const lines =
    words.length === 3
      ? [words.slice(0, 2).join(" "), words[2]]
      : words.length === 1
        ? ["", title]
        : words;
  const nick = root.querySelector("em")!;
  nick.textContent = player?.name ?? "Twin Tails";
  nick.style.fontSize = Math.min(5.4, 51 / nick.textContent.length) + "cqw";
  for (const [i, line] of root
    .querySelectorAll<HTMLElement>("b,strong")
    .entries()) {
    line.textContent = lines[i];
    line.style.fontSize = Math.min(12.7, 81 / lines[i].length) + "cqw";
  }
  if (player) {
    canvas.className =
      (player.dog ? "hound" : "cat") + " gear" + player.accessory;
    if (player.breed) canvas.dataset.breed = String(player.breed);
    void paintPortrait(canvas, player).catch(() => (canvas.hidden = true));
  }
  document.body.append(root);
  const duration = reduced ? 0.72 : 1.18;
  let elapsed = 0;
  function step(dt: number) {
    elapsed += dt;
    const t = Math.min(1, elapsed / duration);
    if (t === 1) {
      root.remove();
      return false;
    }
    const enter = Math.max(0, 1 - t / 0.18),
      exit = Math.max(0, (t - 0.81) / 0.19);
    root.style.opacity = String(Math.min(1, t * 12, (1 - t) * 10));
    if (!reduced) {
      panel.style.transform = `rotate(-7deg) translateX(${-110 * enter ** 3 + 110 * exit ** 3}%)`;
      canvas.style.transform = `translateX(${-20 * enter ** 2 + 3 * t}%) scale(${1 + 0.055 * t})`;
      panel.style.setProperty("--rush", -32 * t + "%");
    }
    return true;
  }
  step(0);
  return { step, remove: () => root.remove() };
}
