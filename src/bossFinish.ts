import { createVictoryArt } from "./victoryArt.js";
import { palette, type Profile } from "./portrait";
import score from "./celebration.mp3?inline";
import type { Sound } from "./audio";
import "./bossFinish.css";

let dismiss: (() => void) | undefined;
export const playingFinish = () => !!dismiss;
export function skipFinish() {
  if (!dismiss) return false;
  dismiss();
  return true;
}
export function showFinish(
  player: Profile,
  label: string,
  accent: string,
  cfg: { en: boolean; music: number; eco: boolean },
  audio: Sound,
  loss = false,
) {
  if (dismiss) return;
  const dialog = document.createElement("dialog");
  dialog.id = "bossFinish";
  dialog.setAttribute("aria-label", label + " · " + player.name);
  const canvas = document.createElement("canvas");
  canvas.width = cfg.eco ? 432 : 720;
  canvas.height = (canvas.width * 16) / 9;
  const skip = document.createElement("button");
  skip.textContent = cfg.en ? "Skip ›" : "Pular ›";
  dialog.append(canvas, skip);
  const song = loss ? null : new Audio(score);
  if (song) song.volume = Math.max(0, Math.min(1, cfg.music / 100));
  let raf = 0,
    start = 0,
    hiddenAt = 0,
    last = -1,
    closed = false;
  const done = () => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", visibility);
    song?.pause();
    dialog.close();
    dialog.remove();
    dismiss = undefined;
    audio.music = cfg.music / 100;
  };
  function play() {
    if (song && song.volume > 0)
      void song.play().catch(() => {
        /* Silent playback still completes on the frame clock. */
      });
  }
  function visibility() {
    if (document.hidden) {
      hiddenAt = performance.now();
      song?.pause();
    } else if (hiddenAt) {
      start += performance.now() - hiddenAt;
      hiddenAt = 0;
      play();
    }
  }
  dismiss = done;
  try {
    const render = createVictoryArt(
      canvas,
      player,
      palette(player)[player.coat],
      accent,
      label,
      cfg.en,
      loss ? "loss" : "win",
    );
    document.body.append(dialog);
    dialog.showModal();
    skip.onclick = done;
    dialog.oncancel = done;
    dialog.onclose = done;
    audio.music = 0;
    document.addEventListener("visibilitychange", visibility);
    start = performance.now();
    play();
    const beats = [
      [1.13, 205, 920, 0.28],
      [1.98, 135, 47, 0.17],
      [2.33, 986, 740, 0.13],
      [2.5, 740, 587, 0.14],
      [2.68, 587, 392, 0.18],
      [3.5, 240, 510, 0.15],
    ];
    let beat = 0;
    function step(now: number) {
      if (closed) return;
      const elapsed = Math.max(0, (now - start) / 1000);
      if (!hiddenAt) {
        if (loss)
          while (beat < beats.length && elapsed >= beats[beat][0]) {
            const [at, hz, to, len] = beats[beat++];
            if (elapsed - at < 0.14)
              audio.tone(hz, 0.13, len, "triangle", 0, 0, to);
          }
        if (elapsed >= (loss ? 4.45 : 7)) {
          done();
          return;
        }
        const frame = Math.floor(elapsed * (cfg.eco ? 30 : 60));
        if (frame !== last) {
          last = frame;
          try {
            render(elapsed);
          } catch (err) {
            console.warn("Victory animation", err);
            done();
            return;
          }
        }
      }
      raf = requestAnimationFrame(step);
    }
    step(start);
  } catch (err) {
    console.warn("Victory animation", err);
    done();
  }
}

export function shotBadge(
  target: HTMLElement,
  player: Profile,
  mood: "miss" | "pot" | "combo" | "scratch",
) {
  const c = document.createElement("canvas");
  c.width = c.height = 144;
  c.className = "shotBadge " + mood;
  c.setAttribute("aria-hidden", "true");
  try {
    createVictoryArt(
      c,
      player,
      palette(player)[player.coat],
      "",
      "",
      false,
      mood,
    )(0);
    target.prepend(c);
  } catch (error) {
    console.warn("Shot reaction", error);
  }
}
