import { createVictoryArt } from "./victoryArt.js";
import { palette, type Profile } from "./portrait";
import lossMusic from "./lossMusic.mp3?inline";
import lossFx from "./lossFx.mp3?inline";
import score from "./celebration.mp3?inline";
import type { Sound } from "./audio";
import "./bossFinish.css";

const readyBuffers = new Map<string, AudioBuffer>();
const decoded = new Map<string, Promise<AudioBuffer>>();
function decode(ctx: AudioContext, url: string) {
  let pending = decoded.get(url);
  if (!pending) {
    const data = Uint8Array.from(atob(url.slice(url.indexOf(",") + 1)), (c) =>
      c.charCodeAt(0),
    );
    pending = ctx.decodeAudioData(data.buffer);
    decoded.set(url, pending);
    pending.then(
      (buffer) => readyBuffers.set(url, buffer),
      () => decoded.delete(url),
    );
  }
  return pending;
}
export function prepareFinish(audio: Sound, bossTable: boolean) {
  const ctx = audio.ctx;
  if (!ctx) return;
  for (const url of bossTable
    ? [score, lossMusic, lossFx]
    : [lossMusic, lossFx]) {
    if (!decoded.has(url)) void decode(ctx, url);
  }
}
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
  bossIndex = 0,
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
  const layers: [string, number][] = loss
    ? [
        [lossMusic, cfg.music / 100],
        [lossFx, audio.fx],
      ]
    : [[score, cfg.music / 100]];
  let generation = 0;
  const voices: AudioBufferSourceNode[] = [];
  function stopSound() {
    generation++;
    for (const voice of voices.splice(0)) voice.stop();
  }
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
    stopSound();
    dialog.close();
    dialog.remove();
    dismiss = undefined;
    audio.music = cfg.music / 100;
  };
  function play() {
    const ctx = audio.ctx;
    if (!ctx) return;
    const token = ++generation;
    for (const [url, level] of layers) {
      if (!level) continue;
      const begin = (buffer: AudioBuffer) => {
        if (token !== generation || closed || hiddenAt) return;
        const offset = Math.max(0, (performance.now() - start) / 1000);
        if (offset >= buffer.duration) return;
        const source = ctx.createBufferSource(),
          gain = ctx.createGain();
        gain.gain.value = level;
        source.buffer = buffer;
        source.connect(gain).connect(ctx.destination);
        if (audio.capture) gain.connect(audio.capture);
        source.start(0, offset);
        voices.push(source);
      };
      const buffer = readyBuffers.get(url);
      if (buffer) begin(buffer);
      else
        void decode(ctx, url)
          .then(begin)
          .catch((error) => console.warn("Scene audio", error));
    }
  }
  function visibility() {
    if (document.hidden) {
      hiddenAt = performance.now();
      stopSound();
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
      bossIndex,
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
    function step(now: number) {
      if (closed) return;
      const elapsed = Math.max(0, (now - start) / 1000);
      if (!hiddenAt) {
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
