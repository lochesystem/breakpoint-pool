import { addReport } from "./report";
import { logShot, matchStats } from "./matchStats";
import { pickBall, ballTap, directAngle } from "./tapAim";
import {
  review,
  reviewFrame,
  reviewPad,
  reviewing,
  snapshot,
  type Shot,
} from "./review";
import {
  freshOrbit,
  finishShot,
  stage,
  zones,
  type Flight,
  type Stage,
} from "./orbit";
import { OrbitView, planet } from "./orbitView";
import { chip, scores } from "./orbitSound";
import { World, strike, dt, rearAim, R } from "./physics";
import { pullPower, pullDistance } from "./stroke";
import { turnRate } from "./controls";
import type { Sound } from "./audio";
import { whiteIcon } from "./whites";
import { ballColor } from "./club";
type Options = {
  cfg: {
    fire: number;
    music: number;
    aim: number;
    trails: boolean;
    eco: boolean;
    floating: boolean;
    vibrate: boolean;
    en: boolean;
  };
  t: (pt: string, en: string) => string;
  audio: Sound;
  get: <T>(key: string, d: T) => T;
  put: (key: string, x: unknown) => void;
  white: number;
  cue: number;
  cleared: number;
  complete: (n: number) => void;
  exit: () => void;
};
export function openOrbit({
  cfg,
  t,
  audio,
  get,
  put,
  white,
  cue,
  cleared,
  complete,
  exit,
}: Options) {
  const root = document.createElement("section");
  root.id = "orbit";
  root.innerHTML =
    '<canvas class="cosmos"></canvas><header></header><div class="arena"></div><footer></footer><section class="panelSpace"></section>';
  document.body.append(root);
  const el = (s: string) => root.querySelector<HTMLElement>(s)!;
  const sky = root.querySelector("canvas")!,
    c = sky.getContext("2d")!,
    box = el(".arena"),
    panel = el(".panelSpace"),
    hud = el("header"),
    controls = el("footer");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let recording: Shot | undefined;
  let view: OrbitView | undefined;
  let f: Flight, s: Stage, world: World | undefined;
  let saved = get<Flight | null>("orbit-run", null),
    record = get("orbit-record", 0),
    crt = get("crt", false);
  let sector = Math.floor(
    ((saved?.level ?? Math.min(60, cleared + 1)) - 1) / 10,
  );
  let screen = "map",
    angle = 0,
    top = 0,
    side = 0,
    power = 0,
    pots = 0,
    rate = 0,
    acc = 0,
    warp = 0,
    held = 0,
    previous = 0;
  let release = 0,
    padHeld = false,
    buttons: boolean[] = [];
  let drag: { kind: string; id: number; x: number; y: number } | undefined;
  const stars = Array.from({ length: 165 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
  ]);
  const stop = chip(audio, cfg.music, () => sector);
  const abort = new AbortController(),
    signal = abort.signal;
  const pad = (n: number) => String(n).padStart(2, "0");
  const label = () => zones[sector][cfg.en ? 1 : 0];
  const button = (id: string, name: string, cls = "") =>
    '<button class="' + cls + '" data-o="' + id + '">' + name + "</button>";
  const toggle = () =>
    button("crt", "CRT " + (crt ? "ON" : "OFF")).replace(
      "<button",
      `<button aria-pressed="${crt}"`,
    );
  const back = () => button("exit", t("Menu", "Menu"));
  const sound = (hz: number, delay = 0, end = hz, len = 0.14) =>
    audio.tone(
      hz,
      0.085,
      len,
      "square",
      0,
      (audio.ctx?.currentTime || 0) + delay,
      end,
    );
  function resize() {
    sky.width = root.clientWidth;
    sky.height = root.clientHeight;
    view?.resize();
  }
  function color() {
    root.style.setProperty("--accent", zones[sector][2]);
    root.style.setProperty("--nebula", zones[sector][4]);
    root.classList.toggle("crt", crt);
  }
  function background(now: number) {
    const w = sky.width,
      h = sky.height;
    c.clearRect(0, 0, w, h);
    for (const [a, b, z] of stars) {
      const x = a * w,
        y = ((b + (reduce ? 0 : now * 0.000017 * z)) % 1) * h;
      c.fillStyle = z > 0.77 ? "#fff7be" : "#aaceff";
      c.globalAlpha = 0.24 + z * 0.65;
      if (warp > 0 && !reduce) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (x - w / 2) * warp, y + (y - h / 2) * warp);
        c.strokeStyle = c.fillStyle;
        c.stroke();
      } else {
        c.fillRect(x, y, 1 + z, 1 + z);
        if (z > 0.95) {
          c.fillRect(x - 2, y, 6, 1);
          c.fillRect(x, y - 2, 1, 6);
        }
      }
    }
    c.globalAlpha = 1;
  }
  let tapping: ReturnType<typeof ballTap> | undefined;
  function reset() {
    tapping = undefined;
    drag = undefined;
    padHeld = false;
    rate = held = release = power = 0;
    elOptional(".dial")?.remove();
  }
  function elOptional(q: string) {
    return root.querySelector<HTMLElement>(q);
  }
  function cover(name: string, html: string) {
    reset();
    screen = name;
    panel.innerHTML = '<div class="spaceCard">' + html + "</div>";
    panel.scrollTop = 0;
    root.classList.toggle("mapping", name === "map");
  }
  function map() {
    color();
    world = undefined;
    const next = Math.min(60, cleared + 1),
      current = saved?.level ?? next;
    const nodes = Array.from({ length: 10 }, (_, i) => {
      const n = sector * 10 + i + 1;
      return (
        '<button data-o="l' +
        n +
        '" class="' +
        (n <= cleared ? "done " : "") +
        (n === current ? "current" : "") +
        '" ' +
        (n > next ? "disabled" : "") +
        ">" +
        pad(n) +
        "</button>"
      );
    });
    const goal =
      sector === 0
        ? t("Estampa Galáxia", "Galaxy crest")
        : sector === 2
          ? t("Bola Supernova", "Supernova ball")
          : sector === 5
            ? t("Taco Cosmos", "Cosmos cue")
            : "";
    cover(
      "map",
      `<div class="spaceRow">${back()}<small>${t("RECORDE", "BEST")} ${record}</small>${toggle()}</div>
 <div class="orbitalTitle"><canvas width="520" height="190"></canvas><h2>${t("ÓRBITA", "ORBIT")}</h2></div>
 <div class="spaceRow sectorNav"><button data-o="prev" aria-label="${t("Anterior", "Previous")}" ${sector === 0 ? "disabled" : ""}>‹</button>
 <b><small>${t("SETOR", "SECTOR")} 0${sector + 1} / 06</small>${label()}${cfg.music ? '<span class="trackName">♫ ' + scores[sector].title + "</span>" : ""}</b>
 <button data-o="next" aria-label="${t("Próximo", "Next")}" ${sector === 5 ? "disabled" : ""}>›</button></div>
 <div class="nodes">${nodes.join("")}<div class="orbitTrack" aria-hidden="true">${zones.map((_, j) => '<i class="' + (j === sector ? "active" : "") + '"></i>').join("")}</div></div>
 ${goal ? '<small class="orbitPrize">✦ ' + pad(sector * 10 + 10) + " · " + goal + "</small>" : ""}
 <p>${t("Encaçape todas as coloridas. Três erros seguidos custam uma vida.", "Sink every color. Three consecutive misses cost one life.")}</p>
 ${button("go", (saved ? t("Continuar", "Continue") : cleared === 60 ? t("Rejogar", "Replay") : t("Jogar", "Play")) + " · " + t("Fase ", "Stage ") + pad(current), "launch")}`,
    );
    const a = panel.querySelector("canvas")!.getContext("2d")!;
    planet(a, 260, 92, 85, sector);
  }
  function save(data: Flight | null) {
    saved = data ? structuredClone(data) : null;
    put("orbit-run", saved);
  }
  function start(data: Flight) {
    recording = undefined;
    f = structuredClone(data);
    f.report ??= { ...matchStats(), partial: true };
    s = stage(f.level);
    sector = s.z;
    color();
    screen = "play";
    panel.replaceChildren();
    root.classList.remove("mapping");
    view ??= new OrbitView(box, white, cue, cfg.trails && !reduce && !cfg.eco);
    view.resize();
    view.load(s, f.balls);
    world = undefined;
    warp = reduce ? 0 : 0.48;
    top = side = acc = 0;
    reset();
    aimAtBall();
    save(f);
    status();
    [330, 494, 660].forEach((hz, i) => sound(hz, i * 0.075));
  }
  function aimAtBall() {
    const b = f.balls.find((o) => o.n && !o.out);
    if (b) angle = Math.atan2(b.y - f.balls[0].y, b.x - f.balls[0].x);
  }
  function status(message = "") {
    const left = f.balls.filter((b) => b.n && !b.out).length;
    hud.innerHTML =
      button(
        "pause",
        '<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><rect x="4" y="2" width="4" height="16" rx="2"/><rect x="12" y="2" width="4" height="16" rx="2"/></svg>',
      ) +
      `<div><small>${label()}</small><strong>${pad(f.level)} / 60</strong></div>
 <div><small>PTS</small><strong>${f.score}</strong></div><div><small>${t("VIDAS", "LIVES")}</small><strong class="hearts">${"♥".repeat(f.lives)}${"♡".repeat(3 - f.lives)}</strong></div>
 <div class="orbitLine ${f.miss === 2 ? "lastTry" : ""}"><span>${left} ${t(left === 1 ? "bola" : "bolas", left === 1 ? "ball" : "balls")}</span><span>${message || (f.miss === 2 ? t("Risco de perder ♥", "Life at risk") : f.shots === 0 && f.level === 1 ? t("Arraste para mirar", "Drag to aim") : "")}</span><span>${t("Erros", "Misses")} ${f.miss}/3</span></div>`;
    el("[data-o=pause]").setAttribute("aria-label", t("Pausa", "Pause"));
    controls.innerHTML = world
      ? "<strong>" + t("Em movimento", "Rolling") + "</strong>"
      : screen === "pull"
        ? '<div class="pullLabel">' +
          (power
            ? power + "%"
            : t("Puxe na mesa ↓ e solte", "Pull down ↓ and release")) +
          "</div>" +
          button("cancel", t("Cancelar", "Cancel"))
        : button("spin", "<i></i>") +
          button("left", "‹") +
          "<span>" +
          t("Mira fina", "Fine aim") +
          "</span>" +
          button("right", "›") +
          button("shoot", t("Bater", "Shoot"), "launch");
    elOptional("[data-o=left]")?.setAttribute(
      "aria-label",
      t("Mirar à esquerda", "Aim left"),
    );
    elOptional("[data-o=right]")?.setAttribute(
      "aria-label",
      t("Mirar à direita", "Aim right"),
    );
    const spin = elOptional("[data-o=spin]");
    if (spin) {
      spin.style.backgroundImage = "url(" + whiteIcon(white, true) + ")";
      spin.setAttribute("aria-label", t("Efeito", "Spin"));
      spinMark();
    }
  }
  function spinMark() {
    const mark = el("[data-o=spin] i");
    mark.style.left = 50 + side * 38 + "%";
    mark.style.top = 50 - top * 38 + "%";
  }
  function pause() {
    cover(
      "pause",
      "<small>" +
        label() +
        " · " +
        pad(f.level) +
        "</small><h3>" +
        t("Pausa", "Paused") +
        "</h3><p>" +
        t(
          "Arraste na mesa para mirar. Toque em Bater, puxe para baixo na mesa e solte. Cada bola vale 100 pontos, cada bola extra vale mais 50. Ao limpar a mesa, ganhe 100 por vida.",
          "Drag to aim. Tap Shoot, pull down on the table and release. Get 100 per ball, 50 extra per additional ball and 100 per life at stage clear.",
        ) +
        "</p>" +
        button("resume", t("Continuar", "Continue"), "launch") +
        '<div class="spaceRow">' +
        toggle() +
        button("map", t("Mapa", "Map")) +
        back() +
        "</div>",
    );
  }
  function shoot() {
    if (!power || release) return;
    drag = undefined;
    held = 0;
    padHeld = false;
    release = 0.11;
  }
  function fire() {
    const strength = power;
    const force = 0.25 + power * 0.043;
    reset();
    screen = "play";
    pots = 0;
    acc = 0;
    world = new World(f.balls, s.rule, (e) => {
      if (e.kind === "pot") {
        const [x, y] = s.holes[e.j];
        view!.sparks.push({ x, y, age: 0, color: ballColor(f.balls[e.i]) });
        if (e.i) {
          pots++;
          sound(660);
          sound(990, 0.07);
          sound(1320, 0.14);
        } else sound(330, 0, 82, 0.3);
      } else if (e.f > 0.19) sound(e.kind === "hit" ? 430 : 205, 0, 105, 0.055);
    });
    strike(f.balls[0], angle, force, top, side);
    recording = snapshot(f.balls, s.rule, angle, strength, top, side);
    top = side = 0;
    if (cfg.vibrate) navigator.vibrate?.(12);
    sound(240, 0, 65, 0.09);
    status();
  }
  function settle() {
    world = undefined;
    const scratched = f.balls[0].out,
      old = f.lives;
    if (scratched) s.respawn(f.balls);
    logShot(f.report.players[0], pots);
    const result = finishShot(f, pots);
    if (f.score > record) {
      record = f.score;
      put("orbit-record", record);
    }
    if (result === "play") {
      save(f);
      aimAtBall();
      if (f.lives < old) sound(230, 0, 58, 0.55);
      status(
        f.lives < old
          ? "−1 ♥"
          : pots
            ? "+" + (pots * 150 - 50) + " pts"
            : scratched
              ? t("Branca reposta", "Cue ball reset")
              : t("Sem ponto", "Miss"),
      );
      return;
    }
    const won = result === "clear",
      final = won && f.level === 60;
    if (won) {
      if (f.level > cleared) {
        cleared = f.level;
        complete(cleared);
      }
      save(
        final
          ? null
          : { ...freshOrbit(f.level + 1), score: f.score, lives: f.lives },
      );
      [392, 494, 587, 784, 988, 1175].forEach((hz, i) => sound(hz, 0.07 * i));
    } else {
      save(null);
      sound(320, 0, 55, 0.7);
    }
    status();
    const prize = won
      ? (
          {
            10: t("Estampa Galáxia", "Galaxy crest"),
            30: t("Bola Supernova", "Supernova ball"),
            60: t("Troféu Cosmos · Taco Cosmos", "Cosmos trophy · Cosmos cue"),
          } as Record<number, string>
        )[f.level]
      : "";
    cover(
      "result",
      "<small>" +
        label() +
        " · " +
        pad(f.level) +
        " / 60</small><h3>" +
        (final
          ? t("Missão cumprida", "Mission complete")
          : won
            ? t("Vitória!", "Victory!")
            : t("Derrota", "Defeat")) +
        "</h3><strong>" +
        f.score +
        " PTS</strong><p>" +
        f.shots +
        (f.shots === 1 ? t(" tacada", " shot") : t(" tacadas", " shots")) +
        (won ? " · +" + 100 * f.lives + t(" pelas vidas", " life bonus") : "") +
        "</p>" +
        (prize ? '<p class="orbitPrize">✦ ' + prize + "</p>" : "") +
        (recording
          ? button("watchShot", t("▶ Rever tacada", "▶ Watch replay"))
          : "") +
        (final
          ? ""
          : button(
              won ? "go" : "retry",
              won
                ? t("Próxima fase", "Next stage")
                : t("Tentar novamente", "Try again"),
              "launch",
            )) +
        '<div class="spaceRow">' +
        button("map", t("Mapa", "Map")) +
        back() +
        "</div>",
    );
    addReport(panel.firstElementChild!, f.report, "orbit", cfg.en);
  }
  function play() {
    screen = "play";
    panel.replaceChildren();
    reset();
    status();
  }
  function arm() {
    reset();
    screen = "pull";
    status();
  }
  function choose(n: number) {
    if (n > cleared + 1 || n > 60) return;
    if (saved && n !== saved.level)
      cover(
        "confirm",
        "<h3>" +
          t("Fase ", "Stage ") +
          pad(n) +
          "</h3><p>" +
          t(
            "Começar aqui substitui a partida de Órbita em andamento. As fases liberadas continuam disponíveis.",
            "Starting here replaces the current Orbit run. Unlocked stages remain available.",
          ) +
          "</p>" +
          button("new" + n, t("Iniciar", "Start"), "launch") +
          button("map", t("Voltar", "Back")),
      );
    else start(saved ?? freshOrbit(n));
  }
  root.onclick = (e) => {
    const id = (e.target as Element).closest("button")?.dataset.o;
    if (!id) return;
    if (id === "watchShot" && recording) {
      const shot = recording;
      review(
        shot,
        audio,
        cfg.en,
        false,
        [view!.canvas, view!.gl.domElement],
        (balls, d, pull) => {
          if (pull === 1 && !d) view!.load(s, balls);
          if (pull === null) view!.roll(balls, d);
          view!.draw(
            s,
            balls,
            shot.angle,
            (pull ?? 0) * shot.power,
            pull !== null,
            d,
            reduce ? 0 : performance.now(),
          );
        },
        () => {
          view!.load(s, f.balls);
          view!.draw(s, f.balls, angle, 0, false, 0, 0);
        },
      );
      return;
    }
    if (id === "exit") {
      abort.abort();
      stop();
      view?.dispose();
      root.remove();
      exit();
      return;
    }
    if (id === "crt") {
      crt = !crt;
      put("crt", crt);
      color();
      el("[data-o=crt]").setAttribute("aria-pressed", String(crt));
      el("[data-o=crt]").textContent = "CRT " + (crt ? "ON" : "OFF");
      return;
    }
    if (id === "prev" || id === "next") {
      sector += id === "next" ? 1 : -1;
      map();
      sound(522);
      return;
    }
    if (id === "map") {
      map();
      return;
    }
    if (id === "go") {
      start(saved ?? freshOrbit(Math.min(60, cleared + 1)));
      return;
    }
    if (/^l\d+$/.test(id)) {
      choose(+id.slice(1));
      return;
    }
    if (id.startsWith("new")) {
      start(freshOrbit(+id.slice(3)));
      return;
    }
    if (id === "retry") start(freshOrbit(f.level));
    if (id === "pause") pause();
    if (id === "resume" || id === "cancel") play();
    if (id === "shoot") arm();
  };
  function move(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    if (tapping?.valid(e)) return;
    tapping = undefined;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (drag.kind === "pull") {
      power = pullPower(dy, pullDistance(innerHeight));
      el(".pullLabel").textContent = power
        ? power + "%"
        : t("Puxe para baixo ↓", "Pull down ↓");
      el(".pullLabel").style.setProperty("--pull", power + "%");
    } else if (drag.kind === "aim") {
      if (cfg.floating) {
        rate = turnRate(dx, cfg.aim);
        elOptional(".dial")?.style.setProperty(
          "--shift",
          Math.max(-42, Math.min(42, dx)) + "px",
        );
      } else {
        const r = box.getBoundingClientRect(),
          x = (e.clientX - r.left - r.width / 2) / view!.scale / 100,
          y = (e.clientY - r.top - r.height / 2) / view!.scale / 100;
        angle = rearAim(
          f.balls[0],
          view!.land ? y : x,
          view!.land ? -x : y,
          angle,
        );
      }
    } else if (drag.kind === "spin") {
      const rect = el("[data-o=spin]").getBoundingClientRect(),
        x = e.clientX - rect.left - rect.width / 2,
        y = e.clientY - rect.top - rect.height / 2;
      const r = Math.max(rect.width * 0.38, Math.hypot(x, y));
      side = x / r;
      top = -y / r;
      spinMark();
    }
  }
  root.onpointerdown = (e) => {
    if (
      world ||
      drag ||
      held ||
      release ||
      e.button !== 0 ||
      !["play", "pull"].includes(screen)
    )
      return;
    const target = e.target as HTMLElement;
    const kind = box.contains(target)
      ? screen === "pull"
        ? "pull"
        : "aim"
      : target.closest("button")?.dataset.o;
    if (!kind || !["left", "right", "aim", "pull", "spin"].includes(kind))
      return;
    e.preventDefault();
    root.setPointerCapture(e.pointerId);
    drag = { kind, id: e.pointerId, x: e.clientX, y: e.clientY };
    if (kind === "aim") {
      const rect = box.getBoundingClientRect(),
        k = view!.scale * 100,
        land = view!.land;
      const index = pickBall(
        f.balls,
        e.clientX,
        e.clientY,
        (b) => ({
          x: rect.left + rect.width / 2 + k * (land ? -b.y : b.x),
          y: rect.top + rect.height / 2 + k * (land ? b.x : b.y),
          radius: k * R,
        }),
        e.pointerType !== "mouse",
      );
      if (index > 0) {
        tapping = ballTap(e, index);
        return;
      }
    }
    if (kind === "aim" && cfg.floating) {
      const dial = document.createElement("div");
      dial.className = "dial";
      dial.style.left = e.clientX + "px";
      dial.style.top = e.clientY + "px";
      root.append(dial);
    }
    if (kind === "left" || kind === "right") {
      rate = (kind === "left" ? -1 : 1) * 0.13 * cfg.aim;
      angle += rate * 0.028;
    }
    move(e);
  };
  root.onpointermove = move;
  root.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return;
    if (tapping?.valid(e)) {
      const target = directAngle(f.balls, s.rule, tapping.index);
      reset();
      if (target !== null) angle = target;
      status(target === null ? t("Caminho bloqueado", "Path blocked") : "");
      return;
    }
    move(e);
    if (drag.kind === "pull" && power) shoot();
    else reset();
  };
  root.onpointercancel = () => reset();
  addEventListener(
    "keydown",
    (e) => {
      if (reviewing()) return;
      if (e.code === "Escape") {
        if (screen === "map") {
          el("[data-o=exit]").click();
          return;
        }
        if (screen === "pause") play();
        else if (screen === "pull") play();
        else if (screen === "play") pause();
        else map();
        return;
      }
      if (screen !== "play" || world || drag) return;
      if (e.code === "ArrowLeft" || e.code === "ArrowRight")
        angle +=
          (e.code === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 0.002 : 0.016);
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) {
          arm();
          held = performance.now();
        }
      }
    },
    { signal },
  );
  addEventListener(
    "keyup",
    (e) => {
      if (e.code === "Space" && held && !padHeld) {
        if (power) shoot();
        else play();
      }
    },
    { signal },
  );
  addEventListener("resize", resize, { signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden && (screen === "play" || screen === "pull")) pause();
    },
    { signal },
  );
  function gamepad(d: number) {
    const p = navigator.getGamepads?.().find(Boolean);
    if (!p) {
      if (padHeld) play();
      buttons = [];
      return;
    }
    const previous = buttons;
    buttons = p.buttons.map((b) => b.pressed);
    const hit = (i: number) => buttons[i] && !previous[i];
    const sheet = document.querySelector<HTMLDialogElement>(
      "dialog.scoreSheet[open]",
    );
    if (sheet) {
      if (hit(0) || hit(1)) sheet.close();
      return;
    }
    if (reviewing()) return reviewPad(hit);
    if (panel.childElementCount) {
      const options = [
        ...panel.querySelectorAll<HTMLButtonElement>("button:enabled"),
      ];
      const i = options.indexOf(document.activeElement as HTMLButtonElement);
      if (hit(12) || hit(13) || hit(14) || hit(15))
        options[
          (i + (hit(12) || hit(14) ? -1 : 1) + options.length) % options.length
        ]?.focus();
      if (hit(0))
        (
          options[i] ??
          panel.querySelector<HTMLButtonElement>(".launch") ??
          options[0]
        )?.click();
      if (hit(1)) {
        if (screen === "pause") play();
        else if (screen === "map") el("[data-o=exit]").click();
        else map();
      }
      return;
    }
    if (hit(9)) {
      pause();
      return;
    }
    if (padHeld && !buttons[cfg.fire]) {
      if (power) shoot();
      else play();
      return;
    }
    if (world || screen !== "play" || drag) return;
    const [x, , sx, sy] = p.axes;
    if (Math.abs(x) > 0.12) angle += d * x ** 3 * cfg.aim * 1.9;
    angle += d * (Number(!!buttons[5]) - Number(!!buttons[4])) * 0.055;
    if (Math.hypot(sx, sy) > 0.16) {
      const length = Math.max(1, Math.hypot(sx, sy));
      side = sx / length;
      top = -sy / length;
      spinMark();
    }
    if (hit(cfg.fire)) {
      arm();
      padHeld = true;
      held = performance.now();
    }
  }
  function frame(now: number) {
    if (signal.aborted) return;
    requestAnimationFrame(frame);
    if (now - previous < (cfg.eco ? 32 : 15)) return;
    if (view && (box.clientWidth !== view.w || box.clientHeight !== view.h))
      view.resize();
    const elapsed = (now - previous) / 1000;
    const d = Math.min(0.06, elapsed);
    previous = now;
    if (reviewing()) {
      gamepad(d);
      reviewFrame(d);
      return;
    }
    gamepad(d);
    if (signal.aborted) return;
    background(now);
    if (screen !== "play" && screen !== "pull") return;
    if (!document.hidden) f.report.seconds += Math.min(1, elapsed);
    angle += rate * d;
    warp = Math.max(0, warp - d);
    if (held) {
      power = pullPower(now - held, 1150);
      el(".pullLabel").textContent = power + "%";
    }
    if (release) {
      release = Math.max(0, release - d);
      if (!release) fire();
    }
    if (world) {
      acc += d;
      while (acc >= dt && world) {
        acc -= dt;
        if (!world.step()) {
          settle();
          break;
        }
      }
      view!.roll(f.balls, d);
    }
    view!.draw(
      s,
      f.balls,
      angle,
      release ? power * (release / 0.11) ** 2 : power,
      !world && !panel.childElementCount,
      d,
      reduce ? 0 : now,
    );
  }
  resize();
  map();
  requestAnimationFrame(frame);
}
