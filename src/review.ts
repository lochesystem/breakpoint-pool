import { recordShot } from "./clip";
import { delivery } from "./export";
import { World, dt, type Ball, type Rules, type Event } from "./physics";
import { PocketCamera, type CloseUp } from "./cinema";
import type { Sound } from "./audio";

// Save velocities immediately after strike, before the first physics step.
// Orbit's arena is a function, so copy the data and keep its boundary callback.
export function snapshot(
  balls: Ball[],
  rules: Rules,
  angle: number,
  power: number,
  top: number,
  side: number,
) {
  return {
    balls: balls.map((b) => ({ ...b })),
    rules: { ...rules, mods: [...rules.mods] },
    angle,
    power,
    top,
    side,
  };
}
export type Shot = ReturnType<typeof snapshot>;
export function playback(shot: Shot, emit: (e: Event) => void) {
  const { balls, rules } = snapshot(
    shot.balls,
    shot.rules,
    shot.angle,
    shot.power,
    shot.top,
    shot.side,
  );
  return new World(balls, rules, emit);
}

let advance: ((delta: number) => void) | undefined;
export function reviewing() {
  return !!advance;
}
export function reviewPad(hit: (i: number) => boolean) {
  const control = hit(1)
    ? "exit"
    : hit(0) || hit(9)
      ? "hold"
      : hit(2)
        ? "again"
        : hit(3)
          ? "rate"
          : "";
  if (control) {
    const key = document.querySelector<HTMLButtonElement>(
      "#review ." + control,
    );
    if (key?.offsetWidth) key.click();
  }
}
export function reviewFrame(d: number) {
  advance?.(d);
}
export function review(
  shot: Shot,
  audio: Sound,
  en: boolean,
  cinema: boolean,
  layers: HTMLCanvasElement[],
  draw: (
    balls: Ball[],
    d: number,
    pull: number | null,
    cam: CloseUp | null,
  ) => void,
  restore: () => void,
) {
  if (advance) return;
  const dialog = document.createElement("dialog");
  dialog.id = "review";
  const t = (pt: string, english: string) => (en ? english : pt);
  dialog.setAttribute("aria-label", t("Replay da tacada", "Shot replay"));
  dialog.innerHTML = `<header><b>● REPLAY</b><button class="share">${t("Compartilhar", "Share")}</button><button class="exit">${t("Voltar", "Back")} ×</button></header>
 <div class="delivery" hidden></div><footer><button class="again">↺ ${t("Reiniciar", "Restart")}</button><button class="hold"></button><button class="rate">1×</button></footer>`;
  const button = (name: string) =>
    dialog.querySelector<HTMLButtonElement>("." + name)!;
  let w: World,
    camera: PocketCamera | null,
    wind: number,
    acc: number,
    done: boolean,
    tail: number,
    pots: number,
    paused = false,
    rate = 1;
  const hold = (value: boolean) => {
    paused = value;
    button("hold").textContent = paused
      ? t("Continuar", "Resume")
      : t("Pausar", "Pause");
  };
  const reset = () => {
    pots = acc = 0;
    wind = 0.45;
    tail = 0.7;
    done = false;
    hold(false);
    w = playback(shot, (e) => {
      const b = w.balls[e.i];
      if (e.kind === "pot") audio.pot(++pots, b.x, !b.n);
      else if (e.f > 0.13)
        audio.hit(
          e.f,
          b.x,
          e.kind === "rail",
          e.kind === "hit" ? w.balls[e.j].m : b.m,
        );
    });
    camera = cinema ? new PocketCamera(w.balls, w.r) : null;
    draw(w.balls, 0, 1, null);
  };
  const output = dialog.querySelector<HTMLElement>(".delivery")!;
  let clip: ReturnType<typeof recordShot> | undefined;
  const tools = dialog.querySelector("footer")!;
  function exported(file?: File) {
    if (!dialog.isConnected) return;
    clip = undefined;
    hold(true);
    output.hidden = false;
    tools.hidden = false;
    button("hold").disabled = true;
    button("share").hidden = true;
    output.textContent = file
      ? t("Replay pronto", "Replay ready")
      : t(
          "Gravação indisponível neste aparelho.",
          "Recording unavailable on this device.",
        );
    if (file) delivery(output, file, en);
  }
  button("share").onclick = () => {
    try {
      clip = recordShot(layers, audio, exported);
      rate = 1;
      button("rate").textContent = "1×";
      reset();
      tools.hidden = true;
      button("share").hidden = true;
      output.hidden = false;
      output.textContent = t("Gravando a tacada…", "Recording shot…");
    } catch {
      exported();
    }
  };
  const close = () => {
    clip?.stop(true);
    if (!advance) return;
    advance = undefined;
    dialog.close();
    dialog.remove();
    document.body.classList.remove("reviewing");
    restore();
  };
  button("exit").onclick = close;
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  button("hold").onclick = () => hold(!paused);
  button("again").onclick = () => {
    if (clip) return;
    output.hidden = true;
    button("share").hidden = false;
    button("hold").disabled = false;
    reset();
  };
  button("rate").onclick = () => {
    rate = rate === 1 ? 0.5 : rate === 0.5 ? 2 : 1;
    button("rate").textContent = rate === 0.5 ? "½×" : rate + "×";
  };
  dialog.onkeydown = (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat && output.hidden) hold(!paused);
    }
    e.stopPropagation();
  };
  document.body.append(dialog);
  document.body.classList.add("reviewing");
  dialog.showModal();
  reset();
  advance = (delta) => {
    if (document.hidden || (!output.hidden && !clip)) return;
    if (paused) {
      draw(
        w.balls,
        0,
        wind ? Math.min(1, wind / 0.14) : null,
        camera?.shot ?? null,
      );
      return;
    }
    let d = delta * rate;
    if (wind > 0) {
      wind = Math.max(0, wind - d);
      if (wind) {
        draw(w.balls, 0, Math.min(1, wind / 0.14), null);
        clip?.frame();
        return;
      }
      audio.cueStrike(Math.hypot(w.balls[0].vx, w.balls[0].vy), w.balls[0].x);
    }
    if (camera) d = camera.advance(w.t + acc, d, false);
    acc += d;
    while (!done && acc >= dt) {
      acc -= dt;
      done = !w.step();
    }
    draw(w.balls, d, null, camera?.shot ?? null);
    clip?.frame();
    if (done && !camera?.active && (tail -= delta) <= 0) {
      if (clip) {
        hold(true);
        clip.stop();
      } else close();
    }
  };
}
