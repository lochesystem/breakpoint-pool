import { addReport } from "./report";
import { logShot, matchStats } from "./matchStats";
import { portraitLock } from "./portraitLock";
import { pickBall, ballTap, directAngle } from "./tapAim";
import { lessonTour, rackLesson, targetAngle } from "./lesson";
import {
  review,
  reviewFrame,
  reviewPad,
  reviewing,
  snapshot,
  type Shot,
} from "./review";
import { watchMenu } from "./mural";
import { specialIntro } from "./cutin";
import { rescues, replenish } from "./outcome";
import {
  betaBuild,
  hasFounder,
  genesis,
  originBall,
  insignia,
} from "./founder";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
const nativeAndroid = Capacitor.getPlatform() === "android";
import { openOrbit } from "./orbitGame";
import "./orbit.css";
let inOrbit = false;
import { whites, available, whiteIcon } from "./whites";
import {
  opening,
  match,
  legal,
  fullRack,
  plan,
  resolve,
  placeWhite,
  type Match,
} from "./pool";
import { PocketCamera } from "./cinema";
import { aimTravel, cueRate } from "./controls";
import {
  house,
  houseDraft,
  chooseRule,
  stacks,
  pendingRule,
  rerollPrice,
  offerPrice,
  powerScale,
  spinScale,
  type RuleKey,
} from "./house";
import { pullDistance, pullPower, releaseTime, cueTravel } from "./stroke";
import type { Rules } from "./physics";
import "@fontsource/barlow-condensed/latin-900-italic.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "./style.css";
import "./ui.css";
import "./hud.css";
import "./salon.css";
import "./career.css";
import "./special.css";
import "./outcome.css";
import "@fontsource/lilita-one/latin-400.css";
import "./parlor.css";
import "./match.css";
import "./classic.css";
import "./lobby.css";
import "./market.css";
import {
  prepareFinish,
  shotBadge,
  showFinish,
  skipFinish,
  playingFinish,
} from "./bossFinish";
import { createPlayer, profileButton } from "./creator";
import { paintPortrait, readProfile } from "./portrait";
import { art, printFace, printInfo, pairing } from "./prints";
import { showStudio, skipStudio } from "./studio";
import { specials, activate, refill, refillPrice } from "./special";
import {
  defaults,
  awards,
  record as recordShot,
  equip,
  progress,
} from "./career";
import { themes, crest, border, trim } from "./inlays";
import { ballColor, cueColors, wrap, feltChoices } from "./club";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
import { icons } from "./icons";
import { Table } from "./view";
import { Sound } from "./audio";
import {
  rearAim,
  make,
  World,
  Event as Impact,
  free,
  dt,
  strike,
} from "./physics";
import {
  boss,
  objective,
  averageNeeded,
  linkFactor,
  leagues,
  armScope,
  spendScope,
  mayAdvance,
  bosses,
  config,
  cues,
  fresh,
  materials,
  offers,
  rarity,
  relics,
  reward,
  Run,
  setup,
  tally,
} from "./run";
const el = (id: string) => document.getElementById(id)!,
  home = el("home"),
  hud = el("hud"),
  controls = el("controls"),
  modal = el("modal"),
  toast = el("toast");
const get = <T>(key: string, def: T): T => {
  try {
    return JSON.parse(localStorage.getItem("bp-" + key) || "null") ?? def;
  } catch {
    return def;
  }
};
const put = (key: string, val: unknown) => {
  try {
    localStorage.setItem("bp-" + key, JSON.stringify(val));
  } catch {
    toast.textContent = "Storage unavailable";
  }
};
let cfg = get("prefs", {
  en: false,
  quality: 0,
  fx: 70,
  music: 34,
  fps: false,
  eco: false,
  vibrate: true,
  aim: 1,
  fire: 0,
  cinema: true,
  celebration: true,
  defeats: true,
  reactions: true,
  trails: true,
  cloth: 0,
  floating: true,
});
cfg.celebration ??= true;
cfg.defeats ??= true;
cfg.reactions ??= true;
cfg.floating ??= true;
cfg.trails ??= true;
cfg.cloth ??= 0;
let stats = get("stats", {
  tables: 0,
  best: 0,
  pots: 0,
  runs: 0,
  won: 0,
  seen: [] as number[],
  history: [] as string[],
});
const t = (pt: string, en: string) => (cfg.en ? en : pt),
  desc = (a: string[]) => a[cfg.en ? 2 : 1],
  audio = new Sound();
const access: Record<string, string> = {
  pause: "Pausa",
  camera: "Câmera",
  full: "Tela cheia",
  bag: "Itens e equipamento",
  left: "Esquerda",
  right: "Direita",
  undo: "Desfazer",
  step: "Um quadro",
  rack: "Reiniciar",
};
const btn = (label: string, act: string, cls = "", off = false) =>
  nativeAndroid && act === "full"
    ? ""
    : act === "noop"
      ? '<div class="' + cls + '">' + icons(label) + "</div>"
      : '<button aria-label="' +
        (access[act] ||
          label
            .replace(/<[^>]*>/g, " ")
            .replace(/"/g, "")
            .trim()) +
        '" data-act="' +
        act +
        '" class="' +
        cls +
        '" ' +
        (off ? "disabled" : "") +
        ">" +
        icons(label) +
        "</button>";
const row = (...s: string[]) => '<div class="row">' + s.join("") + "</div>",
  grid = (s: string[]) => '<div class="grid">' + s.join("") + "</div>";
const back = (act = "close") => btn("‹ " + t("Voltar", "Back"), act, "ghost");
const cash = () => '<b class="gold">$' + g.money + "</b>";
const card = (
  a: string[],
  act: string,
  cost = "",
  active = false,
  icon = "✧",
  off = false,
) =>
  btn(
    "<strong>" +
      icon +
      "</strong><h3>" +
      a[0] +
      "</h3><span>" +
      desc(a) +
      "</span><b>" +
      cost +
      "</b>",
    act,
    "card " + (active ? "active" : ""),
    off,
  );

function relicCard(i: number, act: string, cost = "", on = false, off = false) {
  const { tone, number, name } = printInfo(i, cfg.en);
  const mate = pairing(i, cfg.en).mate;
  const combo = act.startsWith("buy") && g.mods.includes(mate);
  return btn(
    `<div class="printStock" style="--foil:${tone}">
 <div class="illustration">${art(i)}</div>
 <div class="printCopy"><small>№ ${number} · ${name}</small><h3>${relics[i][0]}</h3><span>${desc(relics[i])}</span>
 ${combo ? "<em>" + t("Dupla com ", "Pairs with ") + relics[mate][0] + "</em>" : ""}</div>
 ${cost ? '<div class="tagPrice">' + cost + "</div>" : ""}</div>`,
    act,
    "printOffer" + (on ? " active" : ""),
    off,
  );
}
let timeout = 0;
function say(msg = "", ms = 2200) {
  clearTimeout(timeout);
  toast.innerHTML = msg;
  if (msg) timeout = window.setTimeout(() => (toast.innerHTML = ""), ms);
}
function panel(title: string, content: string, tag = "BREAKPOINT") {
  stopDial();
  fingers.clear();
  fine = 0;
  audio.roll(0);
  modal.innerHTML =
    '<section class="panel"><small class="tag">' +
    tag +
    "</small><h2>" +
    title +
    "</h2>" +
    content +
    "</section>";
}
let view: Table,
  g = fresh(1),
  r = config(g),
  lab = false,
  active = false,
  world: World | null = null,
  events: Impact[] = [],
  before: Run | null = null;
let recording: Shot | undefined;
let replayRules: Rules | null = null;
let lastShot = { power: 52, a: 0, side: 0, top: 0 };
let power = 52,
  a = 0,
  side = 0,
  top = 0,
  wind = 0,
  paused = false,
  slow = false,
  placing = -1,
  orbit = false,
  director: PocketCamera | null = null,
  settled = false,
  acc = 0,
  skip = false;
let vectors = false,
  practice = false;
let loadout = 0,
  seed = 0,
  cue = 0,
  hard = false,
  selected = 0,
  lastResult = "",
  shopIndex = -1,
  returnTo = "",
  fine = 0,
  labId = 1;
function applyPrefs() {
  audio.music = cfg.music / 100;
  audio.fx = cfg.fx / 100;
  if (view) {
    view.quality = cfg.quality;
    view.felt = cfg.cloth;
    applyWhite();
    view.customize(career.table, career.stamp);
    view.resize();
  }
  put("prefs", cfg);
}
applyPrefs();
let classic: Match | null = null;
let bot: { angle: number; power: number; time: number; from: number } | null =
  null;
let intro: {
  data: NonNullable<ReturnType<typeof opening>>;
  display: Run["B"];
  time: number;
  simulation: World | null;
} | null = null;
function beginBreak() {
  const data = opening(g, r.bumper);
  if (!data) return;
  // The save always contains the playable result, even if the user exits mid-break.
  g.B = data.end;
  intro = { data, display: structuredClone(g.B), time: 0, simulation: null };
  a = data.a;
}
function finishBreak() {
  intro = null;
  say(t("Sua vez", "Your turn"), 850);
  view.key = "";
  aimFirst();
  refresh();
}
function animateBreak(d: number) {
  if (!intro) return;
  const s = intro,
    { rack, a, force } = s.data;
  s.time += d;
  if (!s.simulation && s.time >= 0.72) {
    strike(rack[0], a, force, 0, 0);
    audio.cueStrike(force, rack[0].x);
    if (view.fx) view.burst(rack[0].x, rack[0].y, 0xffd677, 10);
    s.simulation = new World(rack, s.data.r, (e) => {
      let b = rack[e.i];
      if (e.f > 0.32) audio.hit(e.f * 0.62, b.x, e.kind === "rail");
      if (view.fx && e.f > 1.8) view.burst(b.x, b.y, 0xffd677, 4);
    });
  }
  if (s.simulation) {
    const elapsed = s.time - 0.72;
    const target = elapsed + Math.max(0, elapsed - 0.52) ** 2 * 1.75;
    while (s.simulation.t < target)
      if (!s.simulation.step()) {
        finishBreak();
        return;
      }
  }
  const p =
    Math.min(1, s.time / 0.52) *
    Math.min(1, Math.max(0, (0.72 - s.time) / 0.14));
  view.charge = p;
  view.fx = cfg.trails && !cfg.eco && !reducedMotion.matches;
  view.cueId = visualCue();
  view.venue = Math.floor(g.level / 3);
  view.contactX = view.contactY = 0;
  view.interpolation = 1;
  view.closeUp = null;
  view.showVectors = false;
  // Show the equipped materials without triggering their powers before turn one.
  rack.forEach((b, i) =>
    Object.assign(s.display[i], b, { m: g.B[i].m, enchant: g.B[i].enchant }),
  );
  view.draw(s.display, r, a, false, d, s.simulation ? null : cueTravel(p * 85));
}
function classicMenu() {
  const saved = get<{ m: Match; g: Run } | null>("classic", null);
  const opponent = t("Contra a CPU", "Play CPU");
  const pair = t("Dois jogadores", "Two players");
  const sign = (path: string) =>
    '<svg class="duelIcon" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    path +
    '"/></svg>';
  const option = (id: string, art: string, title: string, sub: string) =>
    btn(
      art + "<span>" + title + "<small>" + sub + "</small></span>›",
      id,
      "duel",
    );
  const resume = saved
    ? option(
        "continuePool",
        sign("M12 7L32 20 12 33Z"),
        t("Continuar", "Resume"),
        saved.m.cpu
          ? opponent +
              " · " +
              (saved.m.player
                ? t("Vez da CPU", "CPU turn")
                : t("Sua vez", "Your turn"))
          : t("Local · Vez do J", "Local · Turn P") + (saved.m.player + 1),
      )
    : "";
  panel(
    t("Clássico", "Classic"),
    '<div class="duelPoster"><div><b>' +
      t("Bola 8", "8-ball") +
      "</b><strong>" +
      t("Clássico", "Classic") +
      "</strong></div></div>" +
      '<div class="duelBrief"><div aria-hidden="true"><i>1</i><i>8</i><i>11</i></div><span>' +
      t(
        "Encaçape seu grupo de bolas. Deixe a 8 por último.",
        "Clear your solids or stripes. Sink the 8 last.",
      ) +
      "</span></div>" +
      resume +
      option(
        "cpuPool",
        sign(
          "M20 12V6m-2-1h4M9 12H31Q35 12 35 16V29Q35 33 31 33H9Q5 33 5 29V16Q5 12 9 12ZM13 19v3m14-3v3m-11 5h8M2 20v5m36-5v5",
        ),
        opponent,
        t("Um jogador", "Single player"),
      ) +
      option(
        "localPool",
        sign(
          "M15 8a6 6 0 1 0 .01 0M3 33c0-14 24-14 24 0ZM26 9a5 5 0 1 1 0 10m2 4q9 1 9 10h-5",
        ),
        pair,
        t("No mesmo aparelho", "Take turns on this device"),
      ) +
      (saved
        ? '<small class="duelWarning">' +
          t(
            "Novo duelo substitui a partida salva.",
            "A new match replaces your Classic save.",
          ) +
          "</small>"
        : "") +
      '<div class="duelLinks">' +
      back("menu") +
      btn(t("Regras da casa", "House rules"), "duelRules", "ghost") +
      "</div>",
  );
  modal.querySelector(".panel")!.classList.add("eightHall");
}
function playerName(m: Match, p = m.player) {
  return m.cpu
    ? p
      ? "CPU"
      : t("Você", "You")
    : t("Jogador ", "Player ") + (p + 1);
}
function group(m: Match) {
  return m.solids < 0
    ? t("Mesa aberta", "Open table")
    : legal(m, g.B)[0]?.n === 8
      ? t("Bola 8", "8 ball")
      : m.player === m.solids
        ? t("Lisas", "Solids")
        : t("Listradas", "Stripes");
}
function classicRules(fromMenu = false) {
  panel(
    t("Bola 8", "8-ball"),
    "<p>" +
      t(
        "A primeira bola válida define os grupos, inclusive na saída. Encaçapou uma sua sem falta, joga de novo. Encaçape a 8 em outra tacada depois de limpar seu grupo.",
        "The first legal pot assigns groups, including on the break. Pot yours to shoot again. Once your group is clear, pot the 8 in a separate shot.",
      ) +
      "</p><p>" +
      t(
        "Falta se a branca cair, errar o primeiro contato ou se nenhuma bola cair nem tocar a tabela após o contato. O rival posiciona a branca. Encaçapar a 8 antes da hora ou com falta perde o jogo.",
        "Scratch, wrong first contact or no pot or rail after contact gives ball in hand. An early 8 or a foul on the potted 8 loses.",
      ) +
      "</p>" +
      (fromMenu
        ? btn(t("Voltar ao Clássico", "Back to Classic"), "classic", "primary")
        : btn(t("Voltar à mesa", "Back to table"), "close", "primary")),
    t("REGRAS DA CASA", "HOUSE RULES"),
  );
}
function botTurn() {
  return !!classic?.cpu && classic.player === 1;
}
function nextTurn(m: Match) {
  bot = null;
  placing = -1;
  top = side = 0;
  power = 52;
  view.key = "";
  fine = 0;
  if (m.hand) {
    if (botTurn()) {
      placeWhite(g.B);
      m.hand = false;
    } else {
      g.B[0].out = true;
      placing = 0;
    }
  }
  if (botTurn()) bot = { ...plan(m, g.B), time: 0, from: a };
  else if (!m.turn) a = 0;
  else if (placing < 0) aimFirst();
  refresh();
  save();
}
function finishPool(m: Match) {
  const human = !m.cpu || m.player === 0;
  const shooter = m.player;
  const rack = before!.B;
  const targets = legal(m, rack);
  resolve(m, rack, events);
  const valid = events.filter(
    (e) => e.kind === "pot" && targets.includes(rack[e.i]),
  ).length;
  logShot(g.report.players[shooter], m.reason ? 0 : valid);
  if (human && !m.reason) recordShot(career, events, true);
  if (m.cpu && m.winner === 0) career.cpu = 1;
  updateCareer();
  const reason: Record<string, string> = {
    scratch: t("Branca na caçapa", "Scratch"),
    wrong: t("Bola errada", "Wrong ball"),
    miss: t("Sem contato", "No contact"),
    rail: t("Faltou tabela", "No rail"),
    early: t("8 antecipada", "Early 8"),
  };
  if (m.winner !== -1) {
    say();
    put("classic", null);
    const lost = m.cpu && m.winner !== 0;
    resultPanel(
      lost ? "loss" : "win",
      '<div class="eightLogo">8</div><strong>' +
        playerName(m, m.winner) +
        t(" venceu!", " won!") +
        "</strong><p>" +
        (reason[m.reason] || t("Bola 8 encaçapada!", "8 ball pocketed!")) +
        "</p>" +
        btn(
          lost ? t("Tentar novamente", "Try again") : t("Revanche", "Rematch"),
          m.cpu ? "cpuPool" : "localPool",
          "primary",
        ) +
        btn(t("Sair para o menu", "Exit to menu"), "menu", "ghost"),
      t("Clássico", "Classic"),
    );
    if (lost) autoLoss();
    return;
  }
  nextTurn(m);
  say(
    (reason[m.reason] ? reason[m.reason] + " · " : "") +
      playerName(m) +
      " · " +
      group(m),
    1550,
  );
  if (human)
    reactToShot(!!m.reason, events.filter((ev) => ev.kind === "pot").length);
}

let lesson: ReturnType<typeof lessonTour> | undefined;
function startLesson(fromSettings: boolean) {
  if (lesson) return;
  const prior = {
    g,
    r,
    classic,
    lab,
    practice,
    active,
    world,
    wind,
    before,
    intro,
    bot,
    recording,
    replayRules,
    lastShot,
    a,
    top,
    side,
    power,
    director,
    settled,
    acc,
    skip,
    paused,
    slow,
    placing,
    orbit,
    events,
    lastResult,
  };
  const cam = active
    ? {
        mode: view.mode,
        pitch: view.pitch,
        yaw: view.yaw,
        zoom: view.zoom,
        focus: view.focus,
      }
    : null;
  const exit = () => {
    cutin?.remove();
    cutin = null;
    modal.innerHTML = "";
    lesson?.close();
    lesson = undefined;
    endStroke();
    stopDial();
    fingers.clear();
    fine = 0;
    audio.roll(0);
    audio.heat = 0;
    say();
    document.body.classList.remove("cinematic");
    ({
      g,
      r,
      classic,
      lab,
      practice,
      active,
      world,
      wind,
      before,
      intro,
      bot,
      recording,
      replayRules,
      lastShot,
      a,
      top,
      side,
      power,
      director,
      settled,
      acc,
      skip,
      paused,
      slow,
      placing,
      orbit,
      events,
      lastResult,
    } = prior);
    if (active) {
      Object.assign(view, cam);
      view.key = "";
      view.closeUp = null;
      refresh();
    } else menu();
    if (fromSettings) settings();
  };
  let second: Run | undefined;
  function reset() {
    g = second ? structuredClone(second) : fresh(1);
    if (!second) {
      g.shots = 5;
      g.B = rackLesson();
    }
    r = config(g);
    a = targetAngle + Math.PI - 0.52;
    side = top = 0;
    if (view) {
      view.key = "";
      refresh();
    }
  }
  lesson = lessonTour(
    profile,
    cfg.en,
    cfg.floating,
    exit,
    () => {
      stopDial();
      fine = 0;
      fingers.clear();
      a = targetAngle;
    },
    () => {
      reset();
      if (second) {
        activate(g);
        r = config(g);
        refresh();
      }
    },
    () => {
      g.B = rackLesson();
      g.B[1].n = 6;
      second = structuredClone(g);
      reset();
      a = targetAngle - 0.65;
    },
    () => {
      if (recording) watchShot(recording);
    },
  );
  lab = practice = false;
  classic = null;
  reset();
  enter(true);
  if (!active) {
    lesson.close();
    lesson = undefined;
    return;
  }
  a = targetAngle + Math.PI - 0.52;
}
function save() {
  if (lesson) return;
  if (classic) {
    if (active && !world && !wind && classic.winner < 0)
      put("classic", { g, m: classic });
    return;
  }
  if (active && !lab && !world && !wind && placing < 0 && g.phase !== "lost")
    put(
      "game",
      rescues(g, before).includes("undo") ? { ...g, rewind: before } : g,
    );
}
let profile = readProfile(get("player", null));
function editPlayer() {
  const first = !profile;
  createPlayer(
    profile,
    counts,
    cfg.en,
    (player) => {
      profile = player;
      put("player", player);
      menu();
      if (first) inviteToLesson(player);
    },
    stats,
  );
}
function menu() {
  cutin?.remove();
  cutin = null;
  picking = false;
  classic = null;
  intro = null;
  bot = null;
  audio.roll(0);
  stopDial();
  director = null;
  endStroke();
  surface.hidden = true;
  document.body.classList.remove("drawing");
  active = false;
  document.body.append(toast);
  document.body.classList.remove("cinematic");
  modal.innerHTML = hud.innerHTML = controls.innerHTML = "";
  home.style.display = "flex";
  say();
  audio.boss = -1;
  audio.heat = 0;
  navigation();
}
let selectedMode = 0;
let atTitle = true;
function inviteToLesson(player: NonNullable<typeof profile>) {
  // A saved profile is the first-visit marker, even if the app closes here.
  put("tutorialSeen", true);
  const invite = document.createElement("dialog");
  invite.className = "lessonInvite";
  invite.setAttribute("aria-labelledby", "lessonQuestion");
  invite.setAttribute("aria-describedby", "lessonSummary");
  invite.innerHTML = `
    <canvas width="160" height="160" aria-hidden="true"></canvas>
    <strong></strong>
    <h2 id="lessonQuestion">${t("Quer fazer o tutorial?", "Try the tutorial?")}</h2>
    <p id="lessonSummary">${t("Pratique a mira, a força da tacada e o especial do taco em duas jogadas.", "Practice aiming, shot power and your cue’s special in two shots.")}</p>
    ${btn(t("Sim, vamos lá", "Yes, let's play"), "startLesson", "primary")}
    ${btn(t("Agora não", "Not now"), "close", "ghost")}`;
  invite.querySelector("strong")!.textContent =
    t("E aí, ", "Hey, ") + player.name + "!";
  const face = invite.querySelector("canvas")!;
  void paintPortrait(face, player, true).catch(() => (face.hidden = true));
  invite.oncancel = (e) => {
    e.preventDefault();
    dispatch("close");
  };
  modal.append(invite);
  invite.showModal();
}

function modeList() {
  return [
    [
      "new",
      "Roguelike",
      t("24 mesas · 8 chefes", "24 tables · 8 bosses"),
      t(
        "Combine relíquias e supere a meta de cada mesa.",
        "Collect relics and beat each table’s target.",
      ),
      "#ffca55",
    ],
    [
      "classic",
      t("Clássico", "Classic"),
      t("Bola 8 · 1 ou 2 jogadores", "8-ball · 1 or 2 players"),
      t(
        "Enfrente a CPU ou um amigo neste aparelho.",
        "Face the CPU or a friend on this device.",
      ),
      "#7feacc",
    ],
    [
      "orbit",
      t("Órbita", "Orbit"),
      t("60 fases · 6 setores", "60 stages · 6 sectors"),
      t(
        "Domine mesas de outro mundo com três vidas.",
        "Master otherworldly tables with three lives.",
      ),
      "#d1afff",
    ],
    [
      "daily",
      t("Diário", "Daily"),
      t("Desafio do dia", "Daily challenge"),
      t(
        "A mesma sequência para todos, no modo Expert.",
        "The same Expert run for everyone today.",
      ),
      "#ffda79",
    ],
    [
      "practice",
      t("Treino", "Practice"),
      t("Mesa livre", "Free play"),
      t(
        "Pratique a saída e repita tacadas sem pressão.",
        "Practice breaks and shots at your own pace.",
      ),
      "#83d8ff",
    ],
    [
      "lab",
      t("Laboratório", "Laboratory"),
      t("Física da mesa", "Table physics"),
      t(
        "Ajuste o atrito e explore as trajetórias.",
        "Tune friction and explore trajectories.",
      ),
      "#ff93b2",
    ],
  ];
}
function titleScreen() {
  home.className = "coverScreen";
  home.style.display = "flex";
  home.innerHTML = `<div class="mural" aria-hidden="true"></div><div class="menu">
    <div class="brand">${showBadge ? insignia + "<span>BETA TESTER</span>" : "<b>8</b><span>TWIN TAILS</span>"}</div>
    <h1>BREAK<i>POINT</i></h1>
    <div class="subtitle">ROGUE POOL</div>
    <div class="startPrompt">${btn(t("Aperte para começar", "Press to start"), "begin")}</div></div>`;
}
function modePicker() {
  panel(
    t("Modos de jogo", "Game modes"),
    '<div class="modeList">' +
      modeList()
        .map(([, name], i) =>
          btn(
            '<i class="modeArt" style="' + tileStyle(i) + '"></i>' + name,
            "selectMode" + i,
            selectedMode === i ? "currentMode" : "",
          ),
        )
        .join("") +
      "</div>" +
      back(),
  );
  paintModes(modal);
}
// Share one decoded sheet without parsing its data URL in each card's HTML.
function paintModes(root: HTMLElement) {
  root.querySelectorAll(".modeArt").forEach((frame) => {
    const img = new Image();
    img.alt = "";
    img.draggable = false;
    img.src = "./modes.webp";
    frame.append(img);
  });
}
function tileStyle(i: number) {
  return "--mx:" + (i % 3) * 50 + "%;--my:" + Math.floor(i / 3) * 100 + "%";
}
function selectMode(index: number) {
  const modes = modeList();
  selectedMode = (index + modes.length) % modes.length;
  const [id, name, tag, desc, color] = modes[selectedMode];
  const saved = get<Run | null>("game", null);
  const resume = id === "new" && saved && Number.isInteger(saved.level);
  const stage = el("modeStage");
  stage.style.setProperty("--accent", color);
  stage.innerHTML = `<div class="modeArt" style="${tileStyle(selectedMode)}" aria-hidden="true"></div>
 <div class="modeSpace"></div><div class="modeCopy" aria-live="polite">
 <span>${tag}</span><h2>${name}</h2><p>${resume ? league(saved.level) + " · " + t("Mesa ", "Table ") + (saved.level + 1) : desc}</p></div>
 <div class="launchLine">${btn((resume ? t("Continuar", "Continue") : t("Jogar", "Play")) + " ▶", resume ? "resume" : id, "launchMode")}</div>
 ${id === "new" ? '<div class="runLinks">' + (resume ? btn(t("Nova campanha", "New run"), "new", "newLink") : "") + btn(t("Aprender a jogar", "Learn to play"), "learn", "newLink") + "</div>" : ""}
 ${btn("‹", "prevMode", "stepMode")}${btn("›", "nextMode", "stepMode")}
 <div class="modeDots" aria-hidden="true">${modes.map((_, i) => '<i class="' + (i === selectedMode ? "lit" : "") + '"></i>').join("")}</div>`;
  paintModes(stage);
  stage
    .querySelector(".launchMode")!
    .setAttribute(
      "aria-label",
      name + " · " + (resume ? t("Continuar", "Continue") : t("Jogar", "Play")),
    );
  for (const [act, label] of [
    ["prevMode", t("Modo anterior", "Previous mode")],
    ["nextMode", t("Próximo modo", "Next mode")],
  ])
    stage
      .querySelector('[data-act="' + act + '"]')!
      .setAttribute("aria-label", label);
}
function navigation() {
  home.className = "modeScreen";
  home.innerHTML = `<div class="modeShell">
 <div class="modeBar">${btn(t("Modos", "Modes") + ' <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M2 5l6 6 6-6"/></svg>', "modes")}${btn("⚙", "settings")}</div>
 <section id="modeStage" aria-label="${t("Escolher modo", "Choose mode")}"></section>
 <div class="modeFoot">${btn(cup + t("Troféus", "Trophies"), "collection")}${btn("◆ " + t("Relíquias", "Relics"), "album")}</div>
 </div>`;
  home
    .querySelector("[data-act=settings]")!
    .setAttribute("aria-label", t("Ajustes", "Settings"));
  if (profile)
    profileButton(home.querySelector(".modeBar")!, profile, cfg.en, editPlayer);
  selectMode(selectedMode);
  const stage = el("modeStage");
  let start: PointerEvent | undefined;
  stage.onpointerdown = (e) => {
    start = e.isPrimary && !e.button ? e : undefined;
    if (start && !(e.target as HTMLElement).closest("button"))
      stage.setPointerCapture(e.pointerId);
  };
  stage.onpointercancel = () => (start = undefined);
  stage.onpointerup = (e) => {
    const down = start;
    start = undefined;
    if (!down || down.pointerId !== e.pointerId) return;
    const dx = e.clientX - down.clientX;
    if (
      Math.abs(dx) < 38 ||
      Math.abs(dx) < 1.25 * Math.abs(e.clientY - down.clientY)
    )
      return;
    dispatch(dx < 0 ? "nextMode" : "prevMode");
  };
}
function starterKit(g: Run) {
  if (g.loadout === 1) for (let i of [0, 3, 6]) g.deck[i].m = 1;
  if (g.loadout === 2) for (let i of [2, 7]) g.deck[i].m = 3;
  if (g.loadout === 3) [5, 10, 4].forEach((m, i) => (g.deck[i].m = m));
}
let optionsOpen = false;
const finishes = [
  "#d99e55",
  "#ff6633",
  "#75ffff",
  "#f66eff",
  "#ababbb",
  "#ffca29",
  "#6afa96",
  "#84df36",
];
const specialty = () => [
  t("Controle", "Control"),
  t("Potência", "Power"),
  t("Precisão", "Aim"),
  t("Efeito", "Spin"),
  t("Impacto", "Impact"),
  t("Dinheiro", "Cash"),
  t("Fôlego", "Stamina"),
  t("Combo", "Combo"),
];
const advice = () => [
  t(
    "Comece aqui para aprender a dosar a força. Uma puxada de 50% entrega 50% de força.",
    "Learn the basics. A 50% pull delivers 50% power.",
  ),
  t(
    "Abra o grupo de bolas com força. Uma puxada de 50% bate como 65% no Classic.",
    "Break clusters apart. A 50% pull hits like 65% with Classic.",
  ),
  t(
    "Planeje rebotes. A linha mostra onde a branca vai depois de tocar a borda.",
    "Plan banks. Follow the cue ball guide past the cushion.",
  ),
  t(
    "Arraste o ponto vermelho para baixo para puxar a branca de volta após o contato.",
    "Drag the red dot down for stronger draw after contact.",
  ),
  t(
    "Atravesse grupos de bolas. A branca perde menos velocidade ao bater de frente.",
    "Drive through clusters. The cue ball retains speed on head-on hits.",
  ),
  t(
    "Com duas bolas no bolso, você ganha $4 para investir na próxima loja.",
    "Sink two balls to earn $4 for the next shop.",
  ),
  t(
    "Use a tacada extra para preparar a próxima jogada. Puxe mais nas longas.",
    "Use your extra shot to set up the next. Pull farther on long shots.",
  ),
  t(
    "Encaçape duas de uma vez para somar +1 ao multiplicador antes de triplicar o combo.",
    "Sink two to add 1 to the multiplier before the combo triples it.",
  ),
];
const swatches = new Map<number, string>();
function stick(i: number) {
  if (!swatches.has(i)) swatches.set(i, wrap(i).toDataURL("image/webp", 0.94));
  return `<div class="stick" style="--tone:${finishes[i] ?? cueColors[i]};--wrap:url('${swatches.get(i)}')"><i></i></div>`;
}
function newRun() {
  let locked = cue > stats.tables + 1;
  let sets = [
    t("Resina", "Resin"),
    t("Metal", "Metal"),
    t("Fortuna", "Fortune"),
    t("Caos", "Chaos"),
  ];
  let content = optionsOpen
    ? `<div class="settingsGrid"><div><h3>${t("Dificuldade", "Difficulty")}</h3>${btn(hard ? "Expert" : "Normal", "hard", hard ? "hot" : "")} <p>${t("Toque para alternar. Expert aumenta as metas em 40%.", "Tap to switch. Expert raises targets by 40%.")}</p><label>${t("Código da partida", "Run seed")} <input type="number" min="0" id="seed" value="${seed}"></label><p>${t("Repita o código para jogar a mesma sequência.", "Reuse this code for the same sequence.")}</p></div><div><h3>${t("Conjunto de bolas", "Ball set")}</h3>${sets.map((s, i) => btn(s + " · " + [t("15 bolas padrão", "15 standard balls"), t("1, 4 e 7 com +80% de massa", "1, 4, 7 gain 80% mass"), t("3 e 8 valem +$4 cada", "3 and 8 pay $4 each"), t("Plasma, cristal e ímã", "Plasma, crystal and magnet")][i] + (stats.tables < i * 3 ? " · " + t("Vença ", "Clear ") + i * 3 + t(" mesas", " tables") : ""), "loadout" + i, loadout === i ? "primary" : "", stats.tables < i * 3)).join("")}</div></div>`
    : `<div class="rack"><article style="--tone:${finishes[cue]}"><small>0${cue + 1} / 08 &nbsp; · &nbsp; ${specialty()[cue]}</small><h2>${cues[cue][0]}</h2>${stick(cue)}<strong>${desc(cues[cue])}</strong><p><b style="color:var(--gold)">${t("Especial", "Special")} · ${titleOf(cue)}</b><br>${desc(specials[cue])}</p></article>
<div class="choices">${cues.map((a, i) => btn(`<em style="background:${finishes[i]}"></em><span>${a[0]}<small>${specialty()[i]}</small></span>${i > stats.tables + 1 ? '<i class="lock"></i>' : cue === i ? '<i class="check"></i>' : ""}`, "starter" + i, cue === i ? "picked" : "")).join("")}</div></div>`;
  panel(
    "",
    `<header>${btn(t("Tacos", "Cues"), "config0", optionsOpen ? "" : "tabOn")}${btn(t("Opções", "Options"), "config1", optionsOpen ? "tabOn" : "")}<span>${hard ? "Expert" : "Normal"} · ${sets[loadout]}</span></header>${content}
<footer>${back()}<span>${locked ? t("Desbloqueie com ", "Unlock with ") + (cue - 1) + t(" vitória(s)", " win(s)") : get("game", null) ? t("Substitui o jogo salvo", "Replaces saved run") : ""}</span>${btn(t("Começar", "Start") + " →", "start", "primary", locked)}</footer>`,
    "",
  );
  modal.firstElementChild!.classList.add("studio");
}
function enter(load = false) {
  recording = undefined;
  picking = false;
  if (!view) {
    try {
      view = new Table();
      view.gl.domElement.classList.add("bed");
      // Measure only on layout changes, never in the animation loop.
      let priorSize = "";
      const reserve = () => {
        const size = innerWidth + "/" + innerHeight;
        if ((world || wind || stroke) && priorSize === size) return;
        priorSize = size;
        if (!active) return;
        const top = hud.getBoundingClientRect().bottom;
        const dock = controls.getBoundingClientRect();
        const bottom = innerHeight - dock.top;
        const sides =
          getComputedStyle(controls).getPropertyValue("--sideDock").trim() ===
          "1";
        const edge = sides ? innerHeight - dock.bottom : bottom;
        // Mask the off-table handle behind the scoreboard and thumb controls.
        const canvas = view.gl.domElement;
        canvas.style.setProperty("--railTop", Math.max(0, top - 6) + "px");
        canvas.style.setProperty("--railBase", Math.max(0, edge - 4) + "px");
        canvas.style.setProperty(
          "--railSide",
          sides ? Math.max(0, dock.left + 93) + "px" : "0px",
        );
        view.centerShift = (top - edge) / 2;
        view.inset = (top + edge) / 2 + 9;
        view.sideSpace = sides
          ? Math.max(dock.left, innerWidth - dock.right) + 107
          : 0;
      };
      const bounds = new ResizeObserver(reserve);
      bounds.observe(hud);
      bounds.observe(controls);
      window.addEventListener("resize", reserve);
      window.addEventListener("bp-insets", reserve);
      applyPrefs();
    } catch {
      panel(
        "WebGL 2",
        "<p>" +
          t(
            "Ative a aceleração gráfica ou abra em outro navegador.",
            "Enable graphics acceleration or try another browser.",
          ) +
          "</p>" +
          back(),
      );
      return;
    }
  }
  director = null;
  settled = false;
  stopDial();
  if (!g.report) g.report = { ...matchStats(), partial: true };
  if (!load) setup(g);
  if (practice || (classic && !load)) g.B = fullRack();
  intro = null;
  bot = null;
  active = true;
  world = null;
  wind = 0;

  labId = 1;
  fine = 0;
  fingers.clear();
  const savedRun = g as Run & { rewind?: Run };
  before = load && !classic ? (savedRun.rewind ?? null) : null;
  delete savedRun.rewind;
  lastResult = "";
  orbit = slow = paused = false;
  placing = -1;
  home.style.display = "none";
  modal.innerHTML = "";
  say();
  resetCam();
  r = config(g);
  audio.boss = r.boss;
  side = top = 0;
  power = 52;
  view.key = "";
  if (lab) aimFirst();
  else a = g.B[0].x < 0 ? 0 : Math.PI;
  if (practice) power = 97;
  if (classic) {
    nextTurn(classic);
    return;
  }
  if (!load && !lab) beginBreak();
  refresh();
  save();
  if (pendingRule(g)) rulePanel();
  else if (g.phase === "shop") shop();
  else if (g.phase === "route") route();
  else if (g.phase === "won") victory();
  else if (!load && !lab) {
    if (r.boss >= 0) {
      let b = bosses[r.boss];
      panel(
        b[0],
        '<div class="bossbar">' +
          art([23, 13, 0, 19, 28, 35, 3, 39][r.boss]) +
          "<p>" +
          desc(b) +
          "</p></div><small>" +
          t("Meta ", "Goal ") +
          g.goal +
          " • " +
          g.shots +
          t(" tacadas", " shots") +
          " • +$6</small>" +
          btn(t("Enfrentar", "Challenge"), "close", "hot"),
        league(g.level) + " / " + roundName(g.level) + " " + (r.boss + 1),
      );
    } else if (!g.level && !stats.tables && !get("tutorialSeen", false)) help();
    else if (!g.level) championship();
    else
      say(
        league(g.level) +
          " · " +
          roundName(g.level) +
          " · " +
          t("Meta ", "Target ") +
          g.goal,
      );
  }
  if (lab && !practice)
    say(t("Use LAB para editar a mesa.", "Open LAB to edit the table."));
}
function aimFirst() {
  const b = classic ? legal(classic, g.B)[0] : g.B.find((x, i) => i && !x.out);
  if (b) a = Math.atan2(b.y - g.B[0].y, b.x - g.B[0].x);
}
function resetCam() {
  view.mode = 0;
  view.pitch = 1.405;
  view.yaw = 0;
  view.zoom = 1;
  view.focus = false;
  orbit = false;
}
const league = (level: number) =>
  leagues[Math.floor(level / 3)]?.[cfg.en ? 1 : 0] ?? t("Infinito", "Endless");
const roundName = (level: number) =>
  [t("Abertura", "Opening"), t("Desafio", "Challenge"), t("Chefe", "Boss")][
    level % 3
  ];
const fmt = (value: number) =>
  value.toLocaleString(cfg.en ? "en-US" : "pt-BR", {
    maximumFractionDigits: 5,
  });
function bracket(level: number) {
  const start = level - (level % 3);
  return `<div class="circuit">${[0, 1, 2]
    .map((offset) => {
      const i = start + offset;
      const normal = objective({ ...g, level: i, risk: false }).goal;
      return `<div class="${i === level ? "here" : i < level ? "passed" : ""}"><small>${roundName(i)}</small><strong>${fmt(normal)}</strong></div>`;
    })
    .join("")}</div>`;
}
function scoreGuide(level: number) {
  const next = Math.max(level, 3);
  const bonuses = [2, 3, 4]
    .map(
      (n) => `<b>${n}${n === 4 ? "+" : ""}</b> → ×${fmt(linkFactor(next, n))}`,
    )
    .join(" &nbsp; · &nbsp; ");
  return `<details class="scoring"><summary>${t("Como pontuar", "Scoring")} · ${t("Sintonia", "Synergy")} ${level < 3 ? t("no Clube", "at Club") : t("até ×", "up to ×") + fmt(linkFactor(level, 4))}</summary>
 <p>${t("Cada bola vale 100 + 10 vezes o número. A partir da segunda tacada seguida com encaçapada, some +0,5 ao multiplicador por acerto. Errar ou perder a branca zera a série. O botão Bater mostra o próximo bônus.", "Each pot scores 100 plus ten times its number. Each clean scoring shot after the first adds 0.5 to the multiplier. A miss or scratch resets the streak. Shoot shows your next bonus.")}</p>
 <p>${t("De tabela ×1,5 · Longa ×1,5 (bola a pelo menos 1 m da caçapa) · Dupla ×3 · Tripla ×6 · Quatro ou mais ×10 · Bola 8 por último sem falta ×4.", "Bank ×1.5 · Long pot ×1.5 (target at least 1 m from pocket) · Double ×3 · Triple ×6 · Four or more ×10 · Clean final 8 ×4.")}</p>
 <p>${t("A partir do Clube, Sintonia multiplica o total quando duas ou mais relíquias dão pontos, multiplicador ou dinheiro na mesma tacada. Cada uma conta uma vez.", "From Club onward, Synergy multiplies the shot when two or more relics award points, multipliers or cash together. Each counts once.")}</p>
 <p>${league(next)} · ${bonuses}</p></details>`;
}
function standings() {
  return `<details class="scoring"><summary>${t("Campeonatos · metas normais", "Leagues · standard targets")}</summary>
  <table><thead><tr><th></th>${[0, 1, 2].map((i) => "<th>" + roundName(i) + "</th>").join("")}</tr></thead><tbody>
  ${leagues.map((_, i) => `<tr class="${Math.floor(g.level / 3) === i ? "mint" : ""}"><th>${league(i * 3)}</th>${[0, 1, 2].map((j) => `<td>${fmt(objective({ ...g, level: i * 3 + j, risk: false }).goal)}</td>`).join("")}</tr>`).join("")}
  </tbody></table></details>`;
}
function championship() {
  panel(
    league(g.level) + " · " + roundName(g.level),
    bracket(g.level) +
      `<div class="matchGoal"><strong>${fmt(g.goal)} pts</strong><span>${g.shots} ${t("tacadas", "shots")} · ${fmt(averageNeeded(g.goal, 0, g.shots))} ${t("por tacada", "per shot")}</span></div><p>${t("Some os pontos antes de acabar suas tacadas. A média é uma referência. Uma jogada melhor compensa a próxima.", "Reach the total before you run out of shots. The average is a guide, not a minimum per shot.")}</p>` +
      scoreGuide(g.level) +
      btn(t("Jogar", "Play"), "close", "primary"),
    t("Campeonato ", "League ") +
      (1 + Math.floor(g.level / 3)) +
      " / 8 · " +
      t("Metas normais", "Standard targets"),
  );
}

function lessonIcon(index: number) {
  const diagram = [
    '<path d="M5 45 31 28" stroke="#e6a04f" stroke-width="5"/><circle cx="36" cy="25" r="6" fill="#fff"/><path d="m42 22 18-12"/><circle cx="64" cy="7" r="5"/><circle cx="74" cy="6" r="5" fill="#ffe163"/>',
    '<circle cx="40" cy="24" r="19" fill="#e8f3ff"/><circle cx="40" cy="24" r="15" stroke="#9cabc0"/><circle cx="46" cy="16" r="5" fill="#fd3439" stroke="none"/>',
    '<path d="M32 6v24m-8-8 8 8 8-8" stroke="#ffda78" stroke-width="3"/><path d="M55 41V25a4 4 0 0 0-8 0v7l-3-2q-5-1-3 4l6 9h8" fill="#b0e6ff"/>',
    '<circle cx="40" cy="24" r="20" stroke="#ffd069"/><circle cx="40" cy="24" r="16" fill="#06172d"/><circle cx="40" cy="24" r="10" fill="#fff"/><text x="40" y="29" text-anchor="middle" fill="#081831" stroke="none" font-size="14" font-weight="bold">8</text>',
  ];
  return (
    '<svg class="lesson" viewBox="0 0 80 48" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">' +
    diagram[index] +
    "</svg>"
  );
}
function help() {
  const steps = [
    [
      t("Mire", "Aim"),
      cfg.floating
        ? t(
            "Toque numa bola com caminho livre para mirar. Arraste no pano para girar e use as setas para ajustar o corte.",
            "Tap a ball with a clear path to aim. Drag on the felt to turn and use the arrows to fine-tune.",
          )
        : t(
            "Toque numa bola livre ou arraste atrás da branca, do lado do cabo. Ajuste nas setas de Mira fina.",
            "Tap a clear ball or drag behind the cue ball. Fine tune with the arrows.",
          ),
    ],
    [
      t("Dê efeito", "Spin"),
      t(
        "Arraste o ponto vermelho para cima para avançar com a branca ou para baixo para recuar.",
        "Drag the red dot up to follow, down to draw or back to center for no spin.",
      ),
    ],
    [
      t("Puxe e solte", "Shoot"),
      t(
        "Toque em Bater, puxe para baixo e solte. Volte ao início do gesto para cancelar.",
        "Tap Shoot to lock your aim, pull down on the table and release. Drag back up to cancel.",
      ),
    ],
    [
      t("Bata a meta", "Score"),
      t(
        "Cada bola vale 100 + 10 vezes o número. Duas na mesma tacada dão ×3.",
        "Each ball scores 100 plus ten times its number. Bank pots score ×1.5. Two pots in one shot score ×3. Keep potting for a streak.",
      ),
    ],
  ];
  panel(
    active && !lab
      ? league(g.level) +
          " · " +
          fmt(g.goal) +
          " pts · " +
          g.shots +
          t(" tacadas", " shots")
      : t("A primeira tacada", "First shot"),
    '<div class="steps">' +
      steps
        .map(
          ([title, body], i) =>
            `<section>${lessonIcon(i)}<h3>${title}</h3><p>${body}</p></section>`,
        )
        .join("") +
      "</div><p>" +
      t(
        "A saída é automática e não gasta tacadas. Bateu a meta? Toque em Concluir para visitar a loja.",
        "The automatic break costs no shots. Reach the goal and tap Finish to shop.",
      ) +
      "</p>" +
      scoreGuide(active ? g.level : 0) +
      btn(t("Entendi", "Got it"), "close", "primary"),
  );
}
function ballStrip() {
  const list = g.B.slice(1);
  return (
    '<div class="ballStrip" aria-hidden="true">' +
    list
      .map(
        (ball, i) =>
          `<i data-slot="${i + 1}" class="${ball.n > 8 ? "striped " : ""}${ball.out ? "sunk" : ""}" style="--pigment:${ballColor(ball)}"></i>`,
      )
      .join("") +
    "</div>"
  );
}
function refresh() {
  if (!active) return;
  document.body.style.setProperty(
    "--ambient",
    [
      "#0a7569",
      "#3854ac",
      "#7e3999",
      "#98244e",
      "#138d9b",
      "#752975",
      "#512cee",
      "#9d1e63",
      "#244aa6",
    ][r.boss + 1],
  );
  let progress = Math.min(100, (g.score / g.goal) * 100);
  const remaining = g.goal - g.score;
  const pace =
    !lab && remaining > 0 && g.shots
      ? fmt(averageNeeded(g.goal, g.score, g.shots)) + t("/tacada", "/shot")
      : "";
  const status = lab
    ? t("Treino livre", "Free play")
    : remaining <= 0
      ? t("Meta batida", "Goal met")
      : t("Faltam ", "Need ") + fmt(remaining) + " pts";
  const label = lab ? t("Editar", "Edit") : t("Itens", "Gear");
  const place = lab
    ? "LAB"
    : t("Mesa ", "Table ") + (g.level + 1) + "/" + Math.max(24, g.level + 1);
  const icon = (path: string) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    path +
    '"/></svg>';
  const kit = lab
    ? "M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4"
    : "M8 8V6a4 4 0 0 1 8 0v2M4 8h16l1 13H3zM9 12a3 3 0 0 0 6 0";
  const cameraIcon =
    "M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0";
  document.body.style.setProperty("--cue", cueColors[visualCue()]);
  hud.classList.toggle("lastShot", !lab && !classic && g.shots === 1);
  hud.classList.toggle("cleared", !lab && !classic && remaining <= 0);
  hud.innerHTML =
    btn("Ⅱ" + t("Pausa", "Pause"), "pause") +
    `<div class="points" role="group" aria-label="${t("Pontos", "Score")} ${fmt(g.score)} ${lab ? "" : t("de", "of") + " " + fmt(g.goal)}" style="--p:${progress}%">
      <div><strong>${fmt(g.score)}</strong>${lab ? " pts" : " <span>/ " + fmt(g.goal) + "</span>"}</div>
      <div class="meter"></div>${ballStrip()}</div>
    <div class="context">
      <span class="stage">${place} ${lab ? "" : cash()}</span>
      <span class="need">${status} <em>${pace}</em></span>
      <small id="fps"></small>
    </div>
    <div class="turns"><strong>${lab ? "∞" : g.shots}</strong>${t("Tacadas", "Shots")}</div>` +
    btn(
      icon(kit) + label,
      lab ? "edit" : "bag",
      "",
      !!(world || wind || placing >= 0 || picking),
    ) +
    btn(icon(cameraIcon) + t("Câmera", "Camera"), "camera");
  if (classic) {
    const m = classic;
    const left = legal(m, g.B);
    const pts = hud.querySelector(".points")!;
    pts.innerHTML =
      "<div><strong>" +
      playerName(m) +
      '</strong></div><div class="ballStrip">' +
      g.B.slice(1)
        .map((b, i) =>
          left.includes(b)
            ? '<i data-slot="' +
              (i + 1) +
              '" class="' +
              (b.n > 8 ? "striped" : "") +
              '" style="--pigment:' +
              ballColor(b) +
              '"></i>'
            : "",
        )
        .join("") +
      "</div>";
    pts.removeAttribute("aria-label");
    hud.querySelector(".turns")!.innerHTML =
      "<strong>" + left.length + "</strong>" + t("Alvos", "Targets");
    hud.querySelector(".context")!.innerHTML =
      '<span class="stage">' +
      group(m) +
      '</span><span class="need">' +
      (m.hand
        ? t("Branca na mão", "Ball in hand")
        : !m.turn
          ? t("Saída", "Break")
          : t("Tacada ", "Shot ") + (m.turn + 1)) +
      '</span><small id="fps"></small>';
    hud.querySelector('[data-act="bag"]')!.outerHTML = btn(
      "❔" + t("Regras", "Rules"),
      "poolRules",
    );
  }
  hud.querySelector(".context")!.append(toast);
  toast.setAttribute("role", "status");
  if (intro) {
    hud.querySelector<HTMLButtonElement>('[data-act="bag"]')!.disabled = true;
    controls.innerHTML = row(
      '<span class="modeHint">' +
        t("Saída automática", "Auto break") +
        "</span>",
      btn(t("Pular", "Skip"), "skipBreak"),
    );
    return;
  }
  if (!lab && !classic && g.special !== "spent" && !world && !wind) {
    hud
      .querySelector('[data-act="bag"]')
      ?.classList.add(g.special === "armed" ? "armedBolt" : "hasBolt");
  }
  if (picking) {
    controls.innerHTML = row(
      btn(t("Bolas", "Balls"), "targets"),
      btn(t("Cancelar", "Cancel"), "cancelTarget"),
    );
    return;
  }
  if (bot) {
    controls.innerHTML = row(
      '<span class="modeHint">' + t("CPU mirando…", "CPU aiming…") + "</span>",
    );
    return;
  }
  if (classic && placing === 0) {
    controls.innerHTML = row(
      '<span class="modeHint">' +
        t(
          "Toque no pano para posicionar a branca",
          "Tap the felt to place the cue ball",
        ) +
        "</span>",
    );
    return;
  }
  if (world || wind) {
    controls.innerHTML = row(
      '<span class="live">' +
        (classic
          ? playerName(classic)
          : r.special >= 0
            ? titleOf(r.special)
            : cues[g.cue][0] + " · " + desc(cues[g.cue])) +
        "</span>",
      btn(t("Devagar", "Slow") + " ½×", "slow", slow ? "primary" : ""),
      lab ? btn(paused ? "▶" : "Ⅱ", "freeze") + btn("▷|", "step") : "",
      btn(t("Acelerar", "Speed up") + " 4×", "skip", skip ? "primary" : ""),
    );
    return;
  }
  if (placing >= 0) {
    controls.innerHTML = btn(
      t("Toque em um ponto livre • Cancelar", "Tap free space • Cancel"),
      "cancel",
    );
    return;
  }
  controls.innerHTML =
    '<button id="spin" aria-label="' +
    t("Efeito", "Spin") +
    '"><i style="left:' +
    (50 + side * 40) +
    "%;top:" +
    (50 - top * 40) +
    '%"></i></button>' +
    row(
      btn("‹", "left"),
      "<span>" + t("Mira fina", "Aim") + "</span>",
      btn("›", "right"),
    ) +
    btn(
      (g.special === "armed" ? "✧ " : "") +
        (g.boost ? "2× " : "") +
        t("Bater", "Shoot") +
        (g.streak && !lab
          ? '<small class="streak">' +
            t("Série ", "Streak ") +
            g.streak +
            " → +" +
            fmt(g.streak * 0.5) +
            "×</small>"
          : ""),
      "shoot",
      "primary shot",
      !lab && g.shots <= 0,
    ) +
    (lab
      ? btn(t("Desfazer", "Undo"), "undo", "", !before)
      : g.mods.includes(15)
        ? btn(
            t("Prever ", "Preview ") + g.scope,
            "scope",
            g.scoped ? "scope activeScope" : "scope",
            !g.scope || g.scoped || !g.shots,
          )
        : "") +
    (g.score >= g.goal && !lab && !lesson
      ? btn(t("Concluir +$", "Finish +$") + reward(g), "clear", "hot")
      : "");
}
function pause() {
  if (lesson) return;
  cutin?.remove();
  cutin = null;
  if (classic) {
    panel(
      t("Clássico", "Classic"),
      "<p>" +
        playerName(classic) +
        " · " +
        group(classic) +
        "</p>" +
        row(
          btn(t("Continuar", "Resume"), "close", "primary"),
          trophyButton(),
          btn(t("Regras", "Rules"), "poolRules"),
          btn(t("Ajustes", "Settings"), "settings"),
          btn(t("Câmera inicial", "Reset view"), "reset"),
          btn(t("Tela cheia", "Fullscreen"), "full"),
          btn("Menu", "menu"),
        ),
      t("BOLA 8", "8-BALL"),
    );
    return;
  }
  panel(
    lab ? "LAB" : league(g.level) + " · " + roundName(g.level),
    (!lab ? standings() : "") +
      (r.boss >= 0
        ? "<p>" + bosses[r.boss][0] + " • " + desc(bosses[r.boss]) + "</p>"
        : "") +
      "<p>" +
      cues[g.cue][0] +
      " · Seed " +
      g.seed +
      " · " +
      g.total +
      " pts</p>" +
      lastResult +
      (!lab ? scoreGuide(g.level) : "") +
      ruleList() +
      row(
        btn(t("Continuar", "Resume"), "close", "primary"),
        trophyButton(),
        btn(t("Tela cheia", "Fullscreen"), "full"),
        btn(t("Câmera inicial", "Reset view"), "reset"),
        btn(t("Seguir branca", "Follow cue"), "focus"),
        btn(t("Ajustes", "Settings"), "settings"),
        btn(t("Ajuda", "Help"), "help"),
        btn("Menu", "menu", "ghost"),
      ),
  );
  modal.firstElementChild!.classList.add("pausedMenu");
}
function settings() {
  let slider = (name: string, id: string, v: number, max = 100) =>
    "<label>" +
    name +
    '<input type="range" id="' +
    id +
    '" value="' +
    v +
    '" min="0" max="' +
    max +
    '"></label>';
  const slot = modal.querySelector(".preferences")?.scrollTop || 0;
  const colors = cfg.en
    ? ["Circuit", "Blue", "Green", "Wine", "Caramel"]
    : ["Circuito", "Azul", "Verde", "Vinho", "Caramelo"];
  const option = (title: string, value: string, key: string) =>
    btn("<span>" + title + "</span><b>" + value + "</b>", key, "setting");
  const toggle = (title: string, on: boolean, key: string) =>
    btn(
      "<span>" + title + "</span><i aria-hidden='true'></i>",
      key,
      "setting switch" + (on ? " enabled" : ""),
    );
  panel(
    t("Ajustes", "Settings"),
    '<div class="options"><section><h3>' +
      t("Som e controle", "Sound and input") +
      "</h3>" +
      (profile
        ? option(
            t("Cena de vitória", "Victory scene"),
            t("Assistir", "Watch"),
            "previewFinish",
          ) +
          option(
            t("Cena de derrota", "Defeat scene"),
            t("Assistir", "Watch"),
            "previewLoss",
          )
        : "") +
      option("Tutorial", t("Rever", "Replay"), "tutorial") +
      (!active
        ? option(t("Ajuda", "Help"), "›", "help") +
          (nativeAndroid
            ? ""
            : option(t("Tela cheia", "Fullscreen"), "⛶", "full"))
        : "") +
      slider(t("Música", "Music"), "music", cfg.music) +
      slider(t("Efeitos", "Sounds"), "fx", cfg.fx) +
      slider(t("Sensibilidade", "Sensitivity"), "sens", cfg.aim * 50) +
      option(
        t("Idioma", "Language"),
        cfg.en ? "English" : "Português",
        "lang",
      ) +
      option(
        t("Mira", "Aim"),
        cfg.floating ? t("Flutuante", "Floating") : t("Pelo taco", "Rear"),
        "floating",
      ) +
      toggle(t("Vibração", "Vibration"), cfg.vibrate, "vibrate") +
      option(
        t("Tacada no controle", "Controller shot"),
        t("Botão ", "Button ") + cfg.fire,
        "bind",
      ) +
      "</section><section><h3>" +
      t("Mesa e imagem", "Table and display") +
      "</h3>" +
      option(
        t("Pano", "Felt"),
        '<i class="sample" style="--felt:#' +
          feltChoices[cfg.cloth].toString(16).padStart(6, "0") +
          '"></i>' +
          colors[cfg.cloth],
        "cloth",
      ) +
      toggle(
        t("Celebrar chefes", "Boss celebrations"),
        cfg.celebration,
        "celebration",
      ) +
      toggle(t("Animar derrotas", "Animate defeats"), cfg.defeats, "defeats") +
      toggle(
        t("Reações às tacadas", "Shot reactions"),
        cfg.reactions,
        "reactions",
      ) +
      toggle(t("Câmera da caçapa", "Pocket camera"), cfg.cinema, "cinema") +
      toggle(t("Rastros e luz", "Trails and light"), cfg.trails, "trails") +
      (cfg.eco || reducedMotion.matches
        ? "<p>" +
          t(
            "Rastros desativados em 30 FPS ou com movimento reduzido.",
            "Trails are off at 30 FPS or with reduced motion.",
          ) +
          "</p>"
        : "") +
      option(
        t("Gráficos", "Graphics"),
        (cfg.en
          ? ["Auto", "Low", "Medium", "High"]
          : ["Auto", "Baixo", "Médio", "Alto"])[cfg.quality],
        "quality",
      ) +
      option(
        t("Quadros", "Frame rate"),
        cfg.eco ? "30 FPS" : "60+ FPS",
        "eco",
      ) +
      toggle(t("Mostrar FPS", "Show FPS"), cfg.fps, "fps") +
      "</section></div><footer>" +
      back() +
      "</footer>",
  );
  const box = modal.firstElementChild!;
  box.classList.add("preferences");
  box
    .querySelectorAll(".switch")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.classList.contains("enabled"))),
    );
  box.scrollTop = slot;
}
const founder = hasFounder(nativeAndroid, betaBuild, get("founder", false));
if (founder && betaBuild) put("founder", true);
let showBadge = founder && get("showBadge", true);
const career = { ...defaults, ...get("career", {}) };
let counts = progress(stats, career);
const earnedCount = () =>
  awards.filter(([, goal], i) => counts[i] === goal).length;
let white = get("white", 0);
if (!available(white, earnedCount(), career.orbit, founder)) white = 0;
function applyWhite() {
  if (view) {
    view.whiteId = white;
    view.key = "";
  }
  controls.style.setProperty(
    "--whiteSkin",
    white ? `url("${whiteIcon(white, true)}")` : "none",
  );
  controls.classList.toggle("customWhite", !!white);
}
function whiteCards(earned: number) {
  return whites
    .map(({ name, en, goal }, id) => {
      const on = id === white,
        ok = available(id, earned, career.orbit, founder);
      if (whites[id].founder && !founder) return "";
      return `<button class="whiteChoice ${on ? "selected" : ""}" data-act="white${id}" aria-pressed="${on}" ${!ok || on ? "disabled" : ""}>
 <img alt="" src="${whiteIcon(id)}"><b>${t(name, en)}</b>
 <small>${on ? t("Em uso", "In use") : ok ? t("Equipar", "Equip") : whites[id].orbit ? t("Fase 30 · Órbita", "Orbit · Stage 30") : earned + " / " + goal + " " + t(goal === 1 ? "troféu" : "troféus", goal === 1 ? "trophy" : "trophies")}</small></button>`;
    })
    .join("");
}
for (const slot of ["cue", "table", "stamp"] as const) {
  if (slot === "cue" && founder && career.cue === genesis) continue;
  if (
    !awards.some(
      ([, goal, s, id], i) =>
        slot === s && id === career[slot] && counts[i] === goal,
    )
  )
    career[slot] = 0;
}
const visualCue = () => (career.cue ? 7 + career.cue : g.cue);
const cup =
  '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" width="20" height="20"><path fill-rule="evenodd" d="M7 3H25V6H31Q31 17 23 17Q21 21 18 21V25H23L25 29H7L9 25H14V21Q11 21 9 17Q1 17 1 6H7ZM7 9H4Q5 13 8 14ZM25 9L24 14Q27 13 28 9ZM16 6L14.4 10L10 10L13.6 13L12 17L16 14.5L20 17L18.4 13L22 10L17.6 10Z"/></svg>';
const trophyButton = () =>
  btn(cup + t("Troféus", "Trophies"), "collection", "ghost");
const notice = document.createElement("div");
notice.className = "unlocked";
notice.setAttribute("role", "status");
document.body.append(notice);
let hideAward = 0;
function updateCareer() {
  put("career", career);
  const next = progress(stats, career);
  const fresh = awards.filter(
    ([, goal], i) => next[i] === goal && counts[i] < goal,
  );
  const previous = earnedCount();
  counts = next;
  if (!fresh.length) return;
  clearTimeout(hideAward);
  notice.innerHTML =
    cup +
    "<div><small>" +
    t("Troféu conquistado", "Trophy earned") +
    "</small><b>" +
    [
      ...fresh.map((a) => a[4]),
      ...whites
        .filter((w) => !w.orbit && w.goal > previous && w.goal <= earnedCount())
        .map((w) => t("Branca ", "Cue ball ") + t(w.name, w.en)),
    ].join(" · ") +
    "</b></div>";
  hideAward = window.setTimeout(() => notice.replaceChildren(), 3100);
}
const previews = new Map<number, string>();
function preview(i: number) {
  const [, , slot, id] = awards[i];
  if (slot === "cue") return stick(7 + id);
  if (!previews.has(i)) {
    const canvas = document.createElement("canvas");
    canvas.width = 420;
    canvas.height = 220;
    const c = canvas.getContext("2d")!;
    if (slot === "stamp") crest(c, id, "#ffe5ac");
    else {
      const [felt, wood, metal] = themes[id];
      c.fillStyle = wood;
      c.beginPath();
      c.roundRect(0, 0, 420, 220, 25);
      c.fill();
      c.fillStyle = felt;
      c.fillRect(20, 20, 380, 180);
      for (const y of [0, 200]) {
        c.save();
        c.translate(20, y);
        c.scale(380 / 1024, 20 / 128);
        trim(c, id);
        c.restore();
      }
      c.lineWidth = 6;
      c.strokeStyle = metal;
      c.strokeRect(13, 13, 394, 194);
      c.save();
      c.translate(20, 20);
      c.scale(380 / 2048, 180 / 1024);
      border(c, id);
      c.restore();
      for (const x of [23, 210, 397])
        for (const y of [21, 199]) {
          c.beginPath();
          c.arc(x, y, 14, 0, Math.PI * 2);
          c.stroke();
          c.fillStyle = "#050b19";
          c.fill();
        }
    }
    previews.set(i, canvas.toDataURL());
  }
  return '<img alt="" src="' + previews.get(i) + '">';
}
function founderCard(preview = false) {
  const equipped = career.cue === genesis;
  const ballOn = white === originBall;
  const choice = (on: boolean, action: string) =>
    preview
      ? ""
      : btn(
          on ? t("Tirar", "Remove") : t("Equipar", "Equip"),
          action,
          on ? "ghost" : "selected",
        );
  return `<article class="founderPack">
    <header>${insignia}<div><small>${preview ? t("Prévia · Beta fechado", "Preview · Closed beta") : t("Troféu bônus · Beta fechado", "Bonus trophy · Closed beta")}</small>
    <strong>${t("Fundador", "Founder")}</strong>
    <span>${t("Você esteve aqui antes da primeira tacada oficial.", "Here before the first official break.")}</span></div></header>
    <div class="relicArt">${stick(7 + genesis)}<img alt="Origin" src="${whiteIcon(originBall)}"></div>
    <div><section><b>Genesis</b><span>${t("Taco lendário · Rastro de estrelas", "Legendary cue · Star trail")}</span></section>${choice(equipped, "genesis")}</div>
    <div><section><b>Origin</b><span>${t("Bola branca · Marfim e ouro", "Cue ball · Ivory and gold")}</span></section>${choice(ballOn, "origin")}</div>
    <div><section><b>Beta Tester</b><span>${t("Emblema no menu inicial", "Main menu badge")}</span></section>${choice(showBadge, "insignia")}</div>
  </article>`;
}
function founderPreview() {
  panel(
    t("Coleção Fundador", "Founder collection"),
    founderCard(true) +
      btn(t("Voltar ao jogo", "Back to game"), "close", "primary"),
    "BREAKPOINT",
  );
  modal.querySelector(".panel")!.classList.add("founderPreview");
}

let category = 0;
function hall(filter = 0, scroll = 0) {
  category = filter;
  const earned = earnedCount();
  const tabs = [
    t("Todos", "All"),
    t("Tacos", "Cues"),
    t("Mesas", "Tables"),
    t("Estampas", "Crests"),
    t("Branca", "Cue ball"),
  ];
  const cards =
    filter === 4
      ? whiteCards(earned)
      : awards
          .map(([, goal, slot, id, name, pt, en], i) => {
            const tab = ["", "cue", "table", "stamp"].indexOf(slot);
            if (filter && filter !== tab) return "";
            const done = counts[i] === goal,
              on = career[slot] === id;
            const type = [
              "",
              t("Taco", "Cue"),
              t("Mesa", "Table"),
              t("Estampa", "Crest"),
            ][tab];
            const rarity =
              id === 5
                ? t("Lendário", "Legendary")
                : id >= 3
                  ? t("Épico", "Epic")
                  : t("Raro", "Rare");
            return `<article class="medal ${done ? "earned" : ""} ${on ? "worn" : ""}" style="--metal:${id === 5 ? "#ffcf68" : id >= 3 ? "#d8a6ff" : "#76e4ff"}">
 <div class="prize">${preview(i)}</div>
 <div class="mission"><small>${type} · ${slot === "stamp" ? t("Centro", "Center") : slot === "table" && !cfg.en ? rarity.replace(/o$/, "a") : rarity}</small>
 <b>${name}</b><span>${t(pt, en)}</span></div>
 ${done ? btn(on ? t("Em uso · Tirar", "In use · Remove") : t("Equipar", "Equip"), "wear" + i, on ? "ghost" : "") : `<div class="awardMeter"><progress max="${goal}" value="${counts[i]}"></progress>${fmt(counts[i])} / ${fmt(goal)}</div>`}
 <div class="badge">${cup}</div></article>`;
          })
          .join("");
  panel(
    t("Troféus", "Trophies"),
    `<div class="hallTop">${cup}<strong>${earned} / ${awards.length}</strong>${btn(t("Carreira", "Career"), "archive", "ghost")}${back(active ? "pause" : "close")}</div>
 <nav>${tabs.map((x, i) => btn(x, "category" + i, i === category ? "selected" : "ghost")).join("")}</nav>
 <div class="missions ${filter === 4 ? "whiteRack" : ""}">${founder && filter <= 1 ? founderCard() : ""}<div class="guide">${filter === 4 ? t("Escolha a bola branca para todos os modos.", "Choose your cue ball for all modes.") : t("Libere visuais nos três modos. Tacos mudam o rastro da branca e preservam os atributos.", "Unlock looks in all three modes. Cues change the trail and keep your stats.")}</div>${cards}</div>`,
    t("DESAFIOS", "CHALLENGES"),
  );
  const node = modal.querySelector(".panel")!;
  node.classList.add("hall");
  node.querySelector(".missions")!.scrollTop = scroll;
}

let fromHall = false,
  albumY = 0;
function collection(scroll = 0) {
  panel(
    t("Relíquias", "Relics"),
    `
  <div class="albumHead"><strong>${t("Relíquias", "Relics")} · ${stats.seen.length}/40</strong>${back(fromHall ? "archive" : "close")}</div>
  <div class="albumBody">
  <p>${t("Toque numa carta para ver o efeito e a dupla sugerida. Compre na loja para marcar a descoberta.", "Tap a card for its effect and a suggested pair. Buy it in the shop to mark it discovered.")}</p>
  <div class="printGrid">${relics.map((_, i) => btn(printFace(i, cfg.en) + "<small>" + (stats.seen.includes(i) ? t("✓ Descoberta", "✓ Found") : t("A descobrir", "Unseen")) + "</small>", "inspect" + i, "printTile" + (stats.seen.includes(i) ? " found" : ""))).join("")}</div>
  </div>`,
    "",
  );
  modal.firstElementChild!.classList.add("album");
  modal.querySelector(".albumBody")!.scrollTop = scroll;
}
function inspectPrint(i: number) {
  const { mate, tip } = pairing(i, cfg.en);
  panel(
    relics[i][0],
    `<div class="spotlight">${printFace(i, cfg.en)}<section><h3>${relics[i][0]}</h3><p>${desc(relics[i])}</p><small>${t("Dupla sugerida", "Suggested pair")}</small>${btn(art(mate) + relics[mate][0] + " ›", "inspect" + mate, "pairLink")}<p>${tip}</p></section></div>
 <footer>${btn("‹", "inspect" + ((i + 39) % 40))}${back("allPrints")}${btn("›", "inspect" + ((i + 1) % 40))}</footer>`,
    t("Relíquia", "Relic") + " · " + (i + 1) + " / 40",
  );
  modal.firstElementChild!.classList.add("printDetail");
  modal
    .querySelector("footer button:first-child")!
    .setAttribute("aria-label", t("Carta anterior", "Previous card"));
  modal
    .querySelector("footer button:last-child")!
    .setAttribute("aria-label", t("Próxima carta", "Next card"));
}
function records() {
  panel(
    t("Carreira", "Career"),
    '<div class="stats">' +
      [
        [t("Mesas", "Tables"), stats.tables],
        [t("Bolas", "Pots"), stats.pots],
        [t("Recorde", "Best"), stats.best],
        [t("Vitórias", "Wins"), stats.won],
        [t("Partidas", "Runs"), stats.runs],
      ]
        .map(
          ([k, v]) =>
            "<div><b>" + fmt(Number(v)) + "</b><small>" + k + "</small></div>",
        )
        .join("") +
      "</div>" +
      (stats.history.length
        ? '<details class="scoring"><summary>' +
          t("Histórico", "History") +
          "</summary><p>" +
          stats.history.join("<br>") +
          "</p></details>"
        : "") +
      btn(
        t("Ver relíquias", "View relics") + " · " + stats.seen.length + "/40",
        "careerAlbum",
      ) +
      "<footer>" +
      back("collection") +
      "</footer>",
  );
}
function consumables() {
  return [
    t("Dobrar", "Double"),
    t("Tacada", "Extra shot"),
    t("Reposicionar", "Move cue"),
    t("Deslizar", "Slide"),
    t("Portal", "Portal"),
    t("Troca", "Swap"),
  ];
}
function enchants() {
  return ["—", "+$2", "+0.65×", "+120 pts"];
}
let picking = false;
const titleOf = (id: number) => specials[id][0];
function specialCard() {
  const spent = g.special === "spent",
    armed = g.special === "armed";
  const status = spent
    ? g.refilled
      ? t("Esgotado nesta campanha", "Spent for this run")
      : t("Refil disponível na loja", "Refill available in shop")
    : armed
      ? t("Próxima tacada", "Next shot")
      : g.refilled
        ? t("Última carga", "Last charge")
        : t("1 carga por campanha", "1 charge per run");
  return `<section class="ability"><small>${t("ESPECIAL", "SPECIAL")} · ${status}</small><h3>${titleOf(g.cue)}</h3><p>${desc(specials[g.cue])}</p>${spent ? "" : btn(armed ? t("Desarmar", "Disarm") : g.cue === 2 ? t("Escolher bola", "Pick a ball") : g.cue === 6 ? t("Receber +2 tacadas", "Gain +2 shots") : t("Ativar na próxima tacada", "Arm for next shot"), "special", armed ? "ghost" : "primary", !g.shots && g.cue !== 6)}</section>`;
}
function refillCard() {
  if (g.special !== "spent" && !g.refilled) return "";
  const price = refillPrice(g);
  return `<section class="ability refill"><div><small>${t("ESPECIAL", "SPECIAL")} · ${g.refilled ? t("Refil comprado", "Refill purchased") : t("Refil único", "One refill")}</small><p>${g.refilled ? (g.special === "spent" ? t("Cargas esgotadas.", "No charges left.") : t("Última carga disponível.", "Last charge ready.")) : t("Mais um uso nesta campanha, mesmo trocando de taco.", "One more use this run, even if you switch cues.")}</p></div>${g.refilled ? "" : btn(t("Refil $", "Refill $") + price, "refill", "primary", g.money < price)}</section>`;
}
function chooseBall(i: number) {
  if (
    !picking ||
    !active ||
    classic ||
    lab ||
    g.cue !== 2 ||
    !g.B[i]?.n ||
    g.B[i].out
  )
    return;
  const b = g.B[i];
  panel(
    titleOf(2),
    `<div class="oracleBall">${marble(b.n, b.m)}</div><p>${t("O disparo automático usa uma tacada e uma carga. O contato é garantido, a caçapa depende do ângulo.", "Auto fire uses one shot and one charge. Contact is guaranteed. The pot depends on the angle.")}</p>` +
      row(
        btn(t("Trocar alvo", "Change target"), "close"),
        btn(t("Acertar bola ", "Hit ball ") + b.n, "lockOn" + i, "primary"),
      ),
    "ORACLE",
  );
}
function pickAt(e: PointerEvent) {
  const p = view.point(e.clientX, e.clientY);
  if (!p) return;
  let id = -1,
    best = 0.082;
  g.B.forEach((b, i) => {
    if (!i || b.out) return;
    const d = Math.hypot(b.x - p.x, b.y - p.z);
    if (d < best) {
      best = d;
      id = i;
    }
  });
  if (id > 0) chooseBall(id);
  else say(t("Toque em uma bola colorida", "Tap an object ball"));
}

function bag() {
  panel(
    t("Equipamento", "Gear") + " " + cash(),
    `<div class="equipped"><div><small>${league(g.level)} · ${roundName(g.level)}</small><h3>${cues[g.cue][0]}</h3><p>${desc(cues[g.cue])}</p></div>${stick(g.cue)}</div>
    ${!lab && !classic ? specialCard() : ""}
    <details class="scoring"><summary>${t("Como usar o taco", "Cue tip")}</summary><p>${advice()[g.cue]}</p></details>` +
      lastResult +
      (!lab ? scoreGuide(g.level) : "") +
      ruleList() +
      row(
        g.mods.includes(8)
          ? btn(t("Desfazer", "Undo"), "undo", "", !before || g.used)
          : "",
        g.mods.includes(9)
          ? btn(t("Tacada extra $4", "Extra shot $4"), "extra", "", g.money < 4)
          : "",
        ...g.items.map((n, i) =>
          !n
            ? ""
            : btn(
                consumables()[i] + " (" + n + ") · " + itemTips()[i],
                "use" + i,
                "",
                !n ||
                  (i === 0 && g.boost) ||
                  (i === 3 && g.slick) ||
                  (i === 4 && g.portal) ||
                  (i === 5 && g.B.filter((b) => b.n && !b.out).length < 2),
              ),
        ),
      ) +
      "<h3>" +
      t("Relíquias", "Relics") +
      " " +
      g.mods.length +
      "/" +
      g.slots +
      "</h3>" +
      (g.mods.length
        ? grid(g.mods.map((i) => relicCard(i, "noop")))
        : "<p>" +
          t(
            "Compre relíquias na loja ao vencer uma mesa.",
            "Win a table to buy relics at the shop.",
          ) +
          "</p>") +
      "<p>" +
      (g.deck
        .filter((b) => b.m || b.enchant)
        .map(
          (b) =>
            b.n +
            " · " +
            materials[b.m][0] +
            " · " +
            desc(materials[b.m]) +
            (b.enchant ? " " + enchants()[b.enchant] : ""),
        )
        .join("<br>") ||
        t("Todas as bolas são padrão.", "All balls are standard.")) +
      "</p><footer>" +
      back() +
      "</footer>",
  );
}
function marble(n: number, m: number) {
  return `<i class="marble${n > 8 ? " striped" : ""}" style="--pigment:${ballColor({ n: n || 1, m })}">${n ? "<em>" + n + "</em>" : ""}</i>`;
}
function price(id: number) {
  return offerPrice(g, id < 40 ? 4 + rarity(id) : id < 48 ? 6 : 4);
}
// One layout for every kind of merchandise, including mixed offers.
const itemBadges = [
  ["#ffbe51", "×2"],
  ["#5ceac1", "+1"],
  [
    "#89caff",
    "M12 2v5m0 10v5M2 12h5m10 0h5M12 4a8 8 0 1 0 .01 0M12 10a2 2 0 1 0 .01 0",
  ],
  ["#ff8864", "M2 8h5m-6 4h4m-3 4h5m8-10a6 6 0 1 0 .01 0m-3 5 2-2"],
  [
    "#caa2ff",
    "M15 2C7 2 1 22 9 22S23 2 15 2Zm-2 5-2 5h4l-2 5M3 4h4M5 2v4m12 13h4m-2-2v4",
  ],
  ["#ff87a7", "M3 7h17l-4-4m4 4-4 4m5 6H4l4 4m-4-4 4-4"],
];
function stockCard(
  artwork: string,
  tone: string,
  kind: string,
  name: string,
  detail: string,
  action: string,
  label: string,
  off: boolean,
) {
  return btn(
    `<div class="printStock" style="--foil:${tone}">
    <div class="illustration">${artwork}</div>
    <div class="printCopy"><small>${kind}</small><h3>${name}</h3><span>${detail}</span></div>
    <div class="tagPrice">${label}</div></div>`,
    action,
    "printOffer",
    off,
  );
}
function itemStock(name: string, i: number) {
  const [tone, mark] = itemBadges[i];
  const art = mark.startsWith("M")
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="${mark}"/></svg>`
    : mark;
  return stockCard(
    `<i class="itemSeal" aria-hidden="true">${art}</i>`,
    tone,
    t("Em mãos · ", "Owned · ") + g.items[i],
    name,
    itemTips()[i],
    "item" + i,
    t("Comprar $3", "Buy $3"),
    g.money < 3,
  );
}
let storeTab = 0;
function shop() {
  const previous = modal.querySelector(".market .shelf");
  const scroll =
    previous?.getAttribute("data-tab") === String(storeTab)
      ? previous.scrollTop
      : 0;
  if (!mayAdvance(g)) return;
  g.phase = "shop";
  save();
  const full = g.mods.length >= g.slots;
  let off = g.offer
    .map((id, i) => {
      if (id < 0) return "";
      let p = price(id),
        relic = id < 40,
        isCue = !relic && id < 48,
        owned = isCue && g.cue === id - 40;
      let caption = isCue
        ? t("Substitui ", "Replaces ") + cues[g.cue][0]
        : t("Aplicar a uma bola", "Apply to one ball");
      let priceText = owned
        ? t("Equipado", "Equipped")
        : relic && full
          ? t("Sem espaço", "Full")
          : g.money < p
            ? t("Faltam $", "Need $") + (p - g.money)
            : t("Comprar $", "Buy $") + p;
      if (relic)
        return relicCard(id, "buy" + i, priceText, false, full || g.money < p);
      const product = isCue ? cues[id - 40] : materials[id - 48];
      return stockCard(
        isCue ? stick(id - 40) : marble(0, id - 48),
        isCue ? "#ff9968" : "#72e5de",
        caption,
        product[0],
        desc(product) +
          (isCue
            ? " · " + titleOf(id - 40) + " — " + desc(specials[id - 40])
            : ""),
        "buy" + i,
        priceText,
        owned || g.money < p,
      );
    })
    .filter(Boolean);
  let shopBody =
    storeTab === 0
      ? grid(off) +
        (off.length ? "" : t("Ofertas esgotadas.", "Sold out.")) +
        row(
          btn(
            t("Renovar ofertas", "Refresh offers") + " · $" + rerollPrice(g),
            "reroll",
            "",
            g.money < rerollPrice(g),
          ),
          btn(t("Editar bolas", "Edit balls"), "deck"),
          btn(
            t("+1 espaço", "Add slot") + " · $9",
            "slot",
            "",
            g.money < 9 || g.slots >= 8,
          ),
        )
      : storeTab === 1
        ? '<p class="stockHint">' +
          t(
            "Uso único. Ative em Itens antes de bater.",
            "Single use. Activate in Gear before shooting.",
          ) +
          "</p>" +
          grid(consumables().map(itemStock))
        : g.mods.length
          ? grid(
              g.mods.map((i) =>
                relicCard(i, "sell" + i, t("Vender +$2", "Sell +$2")),
              ),
            )
          : '<p class="emptyStock">◆ ' +
            t(
              "Você ainda não tem relíquias para vender.",
              "No relics to sell yet.",
            ) +
            "</p>";
  panel(
    `<span>${t("Loja", "Shop")}</span>${cash()}`,
    `<header>${[t("Ofertas", "Offers"), t("Itens", "Items"), t("Vender", "Sell")].map((a, i) => btn(a, "market" + i, i === storeTab ? "tabOn" : "")).join("")}</header>
    <div class="shelf" data-tab="${storeTab}">${storeTab === 2 ? "" : refillCard()}${shopBody}${scoreGuide(g.level + 1)}${ruleList()}</div>
    <footer>${btn(t("Escolher mesa", "Pick table") + " →", "route", "primary")}</footer>`,
    `${t("Mesa ", "Table ")}${g.level + 1} · ${g.score} pts <span>◆ ${t("Relíquias", "Relics")} ${g.mods.length}/${g.slots}</span>`,
  );
  modal.firstElementChild!.classList.add("market");
  modal.querySelector(".shelf")!.scrollTop = scroll;
}
function itemTips() {
  return [
    t("Dobra os pontos da próxima tacada.", "Double next shot score."),
    t("Ganhe uma tacada agora.", "Add one shot now."),
    t(
      "Coloque a branca em um ponto livre.",
      "Place the cue ball anywhere free.",
    ),
    t("Menos atrito na próxima tacada.", "Less friction for one shot."),
    t("Abre uma caçapa extra por uma tacada.", "Extra pocket for one shot."),
    t(
      "Troque de lugar as duas primeiras bolas restantes.",
      "Swap the first two remaining balls.",
    ),
  ];
}

function tray(applying = false) {
  return (
    '<div class="tray">' +
    g.deck
      .map((b, i) =>
        btn(
          marble(b.n, b.m) +
            "<span>" +
            materials[b.m][0] +
            (b.enchant ? " ✧" : "") +
            "</span>",
          (applying ? "apply" : "ball") + i,
          !applying && selected === i ? "chosen" : "",
        ),
      )
      .join("") +
    "</div>"
  );
}
function deck() {
  const b = g.deck[selected];
  panel(
    t("Conjunto", "Ball set") + " " + cash(),
    '<div class="bench">' +
      tray() +
      '<div class="tools"><div class="specimen"><div>' +
      marble(b.n, b.m) +
      "</div><div><h3>" +
      materials[b.m][0] +
      "</h3><p>" +
      desc(materials[b.m]) +
      (b.enchant ? " · " + enchants()[b.enchant] : "") +
      "</p></div></div>" +
      row(
        btn(
          t("Duplicar", "Clone") + " $2",
          "dup",
          "",
          g.money < 2 || g.deck.length >= 25,
        ),
        btn(
          t("Remover", "Remove") + " $1",
          "remove",
          "",
          !g.money || g.deck.length <= 6,
        ),
        btn(
          t("Número ", "Number ") + ((b.n % 15) + 1) + " · $1",
          "number",
          "",
          !g.money,
        ),
        btn(
          t("Encantar", "Enchant") +
            " " +
            enchants()[((g.deck[selected].enchant || 0) % 3) + 1] +
            " · $3",
          "enchant",
          "",
          g.money < 3,
        ),
      ) +
      "</div></div><footer>" +
      back("shop") +
      "</footer>",
    t("Selecione uma bola", "Select a ball"),
  );
  modal.firstElementChild!.classList.add("workbench");
}

function route() {
  if (!mayAdvance(g)) return;
  const info = (risk: boolean) => {
    let next = { ...g, level: g.level + 1, risk },
      m = objective(next);
    return [
      risk ? t("Alto risco", "High Stakes") : t("Normal", "Standard"),
      "Meta " +
        fmt(m.goal) +
        " pts • " +
        m.shots +
        " tacadas · " +
        fmt(averageNeeded(m.goal, 0, m.shots)) +
        "/tacada",
      "Goal " +
        fmt(m.goal) +
        " pts • " +
        m.shots +
        " shots · " +
        fmt(averageNeeded(m.goal, 0, m.shots)) +
        "/shot",
    ];
  };
  g.phase = "route";
  save();
  const nextBoss = boss({ ...g, level: g.level + 1 });
  let gift = (g.seed + g.level * 7) % 5 === 0;
  panel(
    league(g.level + 1) + " · " + roundName(g.level + 1),
    bracket(g.level + 1) +
      (nextBoss >= 0
        ? '<p><strong class="gold">' +
          bosses[nextBoss][0] +
          "</strong> · " +
          desc(bosses[nextBoss]) +
          "</p>"
        : "") +
      "<p>" +
      (gift
        ? t(
            "Evento • A casa oferece uma bola de ouro.",
            "Event • The house offers a gold ball.",
          )
        : t("Escolha o risco antes de jogar.", "Choose your stakes.")) +
      "</p>" +
      ruleList() +
      grid([
        card(info(false), "normal", "", false, "◎"),
        card(info(true), "risk", t("Prêmio +$7", "Reward +$7"), false, "★"),
      ]) +
      back("shop"),
    t("Mesa ", "Table ") +
      (g.level + 2) +
      t(" / Metas normais", " / Standard targets"),
  );
}
function edit() {
  let b = g.B[labId] || g.B[0];
  panel(
    "LAB",
    row(
      back(),
      btn("↺", "rack"),
      btn("+ ◉", "addball", "", g.B.length >= 22),
      btn("− ◉", "dropball", "", !labId),
      btn(t("Mover", "Move"), "move"),
      btn(materials[b.m][0], "material", "", !labId),
      btn(cues[g.cue][0], "cue"),
    ) +
      row(
        ...g.B.map((x, i) =>
          btn(
            x.n ? String(x.n) : "○",
            "pick" + i,
            labId === i ? "primary" : "",
            x.out,
          ),
        ),
      ) +
      row(
        ...(["mass", "friction", "bounce"] as const).map(
          (k, i) =>
            "<label>" +
            [
              t("Massa", "Mass"),
              t("Atrito", "Friction"),
              t("Restituição", "Bounce"),
            ][i] +
            " " +
            r[k].toFixed(2) +
            '<input type="range" id="' +
            k +
            '" min="20" max="' +
            (i === 2 ? 100 : 220) +
            '" value="' +
            100 * r[k] +
            '"></label>',
        ),
      ) +
      row(
        btn(t("Vetores", "Vectors"), "vectors", vectors ? "primary" : ""),
        btn(t("Salvar", "Save"), "savelab"),
        btn(t("Carregar", "Load"), "loadlab", "", !get("lab", null)),
        btn(t("Repetir", "Replay"), "replay", "", !before),
        btn(t("Limpar poderes", "Clear powers"), "unmod"),
      ) +
      grid(
        relics.map((_, i) => relicCard(i, "mod" + i, "", g.mods.includes(i))),
      ) +
      back(),
  );
}
function forceForPreview() {
  return force(practice ? 97 : 52);
}
function force(p = power) {
  return (
    p *
    0.058 *
    powerScale(g) *
    (g.cue === 1 ? 1.3 : g.cue === 6 ? 0.8 : 1) *
    (g.mods.includes(12) ? 1.3 : 1)
  );
}
function spin() {
  return spinScale(g) * (g.cue === 3 ? 1.6 : 1);
}
type Source = "touch" | "keyboard" | "pad";
let stroke: {
  source: Source;
  pointer: number | null;
  origin: number;
  travel: number;
  started: number;
  previous: number;
} | null = null;
const surface = document.createElement("div");
surface.id = "stroke";
surface.hidden = true;
document.body.append(surface);

function startStroke(source: Source) {
  if (lesson && lesson.step !== "ready") return;
  if (stroke || !ready() || placing >= 0 || (!lab && !g.shots)) return;
  stopDial();
  fine = 0;
  spinId = -1;
  fingers.clear();
  say();
  stroke = {
    source,
    pointer: null,
    origin: 0,
    travel: pullDistance(innerHeight),
    started: performance.now(),
    previous: power,
  };
  power = 0;
  surface.hidden = false;
  document.body.classList.add("drawing");
  surface.innerHTML =
    '<div class="forceTrack" aria-hidden="true"><i></i></div><div class="pullCue"><i></i></div><div class="strokePrompt"><div><small>' +
    cues[g.cue][0] +
    " · " +
    (g.special === "armed" ? titleOf(g.cue) : desc(cues[g.cue])) +
    '</small><strong id="strokeHint"></strong></div>' +
    btn(t("Cancelar", "Cancel"), "cancelStroke", "ghost") +
    "</div>";
  paintStroke();
}
function paintStroke() {
  if (!stroke) return;
  surface.style.setProperty("--power", power + "%");
  const hint = el("strokeHint");
  const label =
    power === 100
      ? t("Máxima", "Max")
      : power > 72
        ? t("Forte", "Hard")
        : power > 38
          ? t("Média", "Medium")
          : t("Leve", "Soft");
  const msg = power
    ? t("Solte • ", "Release • ") + label
    : stroke.source === "touch"
      ? t("Puxe para baixo e solte", "Pull down and release")
      : t("Segure e solte", "Hold and release");
  if (hint.textContent !== msg) hint.textContent = msg;
}
function endStroke(commit = false) {
  if (!stroke) return;
  const previous = stroke.previous;
  stroke = null;
  document.body.classList.remove("drawing");
  surface.hidden = true;
  surface.replaceChildren();
  if (commit && power > 0) shoot();
  else power = previous;
}
function trackStroke(e: PointerEvent) {
  if (stroke?.pointer !== e.pointerId) return;
  const distance = Math.max(0, e.clientY - stroke.origin);
  surface.style.setProperty("--length", Math.max(12, distance - 14) + "px");
  power = pullPower(distance, stroke.travel);
  paintStroke();
}
surface.addEventListener("pointerdown", (e) => {
  if (
    !stroke ||
    stroke.source !== "touch" ||
    e.button !== 0 ||
    (e.target as HTMLElement).closest("button")
  )
    return;
  if (stroke.pointer !== null) {
    endStroke();
    return;
  }
  e.preventDefault();
  surface.setPointerCapture(e.pointerId);
  stroke.pointer = e.pointerId;
  stroke.origin = e.clientY;
  const mark = surface.querySelector<HTMLElement>(".pullCue")!;
  mark.style.cssText =
    "display:block;left:" + e.clientX + "px;top:" + e.clientY + "px";
  trackStroke(e);
});
surface.addEventListener("pointermove", trackStroke);
surface.addEventListener("pointerup", (e) => {
  if (stroke?.pointer !== e.pointerId) return;
  trackStroke(e);
  endStroke(true);
});
for (const name of ["lostpointercapture", "pointercancel"])
  surface.addEventListener(name, (e) => {
    if (stroke?.pointer === (e as PointerEvent).pointerId) endStroke();
  });
for (const name of ["blur", "resize", "pagehide"])
  window.addEventListener(name, () => endStroke());
function charge() {
  if (!stroke || stroke.source === "touch") return;
  power = pullPower(performance.now() - stroke.started, 1150);
  paintStroke();
}
addEventListener("keyup", (e) => {
  if (e.code === "Space" && stroke?.source === "keyboard") {
    e.preventDefault();
    charge();
    endStroke(true);
  }
});

let cutin: ReturnType<typeof specialIntro> | null = null;
function showSpecial() {
  cutin = specialIntro(profile, g.cue, titleOf(g.cue), reducedMotion.matches);
  audio.tone(185, 0.12, 0.22, "triangle", -0.3, 0, 740);
}
function reactToShot(foul: boolean, count: number, streak = 0) {
  if (
    profile &&
    cfg.reactions &&
    !lesson &&
    (!lab || practice || classic) &&
    !reducedMotion.matches
  ) {
    shotBadge(
      toast,
      profile,
      foul
        ? "scratch"
        : !count
          ? "miss"
          : count > 1 || streak > 1
            ? "combo"
            : "pot",
    );
  }
}
function shoot() {
  if (
    !active ||
    world ||
    wind ||
    modal.innerHTML ||
    placing >= 0 ||
    (!lab && !g.shots)
  )
    return;
  if (
    profile &&
    !lab &&
    !lesson &&
    !reducedMotion.matches &&
    (cfg.defeats || cfg.celebration)
  )
    prepareFinish(audio, !classic && boss(g) >= 0);
  // Commit before the undo snapshot and the wind-up. Only released shots spend a charge.
  if (!classic && !lab && g.special === "armed") {
    g.special = "spent";
    save();
    showSpecial();
  }
  lastShot = { power, a, side, top };
  before = structuredClone(g);
  replayRules = structuredClone(r);
  say();
  lesson?.launch();
  wind = releaseTime;
  refresh();
}
function impact() {
  if (!lab && !classic) {
    g.shots--;
    spendScope(g);
  }
  events = [];
  paused = skip = false;
  acc = 0;
  settled = false;
  if (view.fx)
    view.burst(
      g.B[0].x,
      g.B[0].y,
      parseInt(cueColors[visualCue()].slice(1), 16),
      Math.ceil(power / 12),
    );
  if (r.special >= 0) {
    audio.tone(540, 0.19, 0.11, "sine", 0, 0, 1080);
    if (view.fx) view.burst(g.B[0].x, g.B[0].y, 0xffdd77, 22);
  }
  audio.cueStrike(force(), g.B[0].x);
  if (cfg.vibrate) navigator.vibrate?.(14);
  strike(g.B[0], a, force(), top * spin(), side * spin());
  if (!lab) recording = snapshot(g.B, r, a, power, top, side);
  director = cfg.cinema && (!lab || practice) ? new PocketCamera(g.B, r) : null;
  world = new World(g.B, r, (e) => {
    events.push(e);
    let b = g.B[e.i];
    if (e.kind === "pot") {
      let n = events.filter((x) => x.kind === "pot").length;
      hud.querySelector('[data-slot="' + e.i + '"]')?.classList.add("sunk");
      audio.pot(n, b.x, !b.n);
      audio.heat = b.n ? n : 0;
      if (director?.shot?.index !== e.i)
        view.burst(b.x, b.y, b.n ? 0x63ffda : 0xff2266, 20);
      say(
        "<b>" +
          (b.n ? "◉ " + b.n + " &nbsp; ×" + n : t("Falta!", "Scratch!")) +
          "</b>",
        900,
      );
      if (!botTurn()) reactToShot(g.B[0].out || !b.n, n);
    } else if (e.kind === "burst") {
      if (e.j === -1) view.shockwave(b.x, b.y);
      view.burst(b.x, b.y, e.j === -1 ? 0xff924a : 0xff4477, 32);
    } else if (e.f > 0.13) {
      audio.hit(
        e.f,
        b.x,
        e.kind === "rail",
        e.kind === "hit" ? g.B[e.j].m : b.m,
      );
      if (e.f > 1.5) view.burst(b.x, b.y, 0xffcd88, 4);
    }
  });
  for (const id of [3, 12]) if (g.mods.includes(id)) world.activated.add(id);
  refresh();
}
function finish() {
  director = null;
  settled = false;
  const triggered = [...(world?.activated || [])].map((i) => relics[i][0]);
  audio.roll(0);
  world = null;
  skip = false;
  audio.heat = 0;
  if (classic) {
    finishPool(classic);
    return;
  }
  if (lesson) {
    const scratch = g.B[0].out;
    const { points } = tally(g, events, power, cfg.en, r.special);
    refresh();
    say();
    lesson.result(points, scratch, power, g.score);
    return;
  }
  const scratched = g.B[0].out;
  const lastPoints = g.score;
  let result = tally(g, events, power, cfg.en, r.special);
  const { n, points, base, mult, penalty, cash: income, labels } = result;
  if (!lab) logShot(g.report.players[0], scratched ? 0 : n);
  const highlights = [
    ...labels.filter((l) => r.special >= 0 && l.startsWith(titleOf(r.special))),
    ...labels.filter(
      (l) =>
        l.startsWith(t("Sintonia", "Synergy")) ||
        l.startsWith("Combo") ||
        l.startsWith(t("Oito final", "Last eight")),
    ),
    ...labels.filter((l) =>
      [
        t("Sintonia", "Synergy"),
        t("Série", "Streak"),
        t("Tabela", "Bank"),
        t("Longa", "Long shot"),
        "Combo",
        t("Oito final", "Last eight"),
        cues[g.cue][0],
        ...g.house.map(ruleName),
        ...g.mods.map((i) => relics[i][0]),
      ].some((name) => l.startsWith(name + " ")),
    ),
    ...triggered,
    ...labels,
  ];
  const localize = (label: string) =>
    cfg.en ? label : label.replace(/(\d)\.(\d)/g, "$1,$2");
  const shownLabels = labels.map(localize);
  lastResult =
    '<p class="breakdown"><small>' +
    t("Última tacada", "Last shot") +
    "</small>" +
    base +
    " × " +
    fmt(mult) +
    (penalty ? " − " + penalty : "") +
    ' = <b class="mint">' +
    fmt(points) +
    " pts</b>" +
    (income ? " • +$" + income : "") +
    "<br>" +
    shownLabels.join(" · ") +
    (triggered.length
      ? "<br>" + t("Efeitos ativos · ", "Effects · ") + triggered.join(" · ")
      : "") +
    "</p>";
  say(
    n || penalty || highlights.length
      ? `<b>${fmt(points)} pts</b> ${income ? " +$" + income : ""}<br>${[...new Set(highlights)].slice(0, 3).map(localize).join(" · ")}`
      : t("Sem encaçapadas", "No pots"),
    2400,
  );
  reactToShot(scratched, n, g.streak);
  if (n && points > 0) {
    let target = toast.querySelector("b"),
      start = performance.now();
    function count(now: number) {
      if (!target || !target.isConnected) return;
      let p = Math.min(1, (now - start) / 520);
      target.textContent =
        fmt(Math.round(points * (1 - (1 - p) ** 3))) + " pts";
      if (p < 1) requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  }
  if (!lab) {
    stats.best = Math.max(stats.best, points);
    stats.pots += n;
    recordShot(career, events, false);
    career.series = Math.max(career.series, g.streak);
    updateCareer();
    put("stats", stats);
  }
  let empty = g.B.slice(1).every((b) => b.out);
  if (lab) {
    if (empty) {
      let score = g.score;
      setup(g);
      g.score = score;
    }
    labId = g.B.findIndex((b, i) => i > 0 && !b.out);
  } else if (empty) replenish(g);
  if (!lab) {
    g.portal = g.slick = false;
    r = config(g);
  }
  r.turn = g.turn;
  r.locked = config(g).locked;
  view.key = "";
  refresh();
  if (!lab && lastPoints !== g.score && !reducedMotion.matches) {
    const meter = hud.querySelector<HTMLElement>(".meter")!;
    meter.style.setProperty(
      "--from",
      Math.min(100, (100 * lastPoints) / g.goal) + "%",
    );
    meter.classList.add("earned");
    if (g.score >= g.goal && lastPoints < g.goal)
      hud.querySelector("[data-act=clear]")?.classList.add("reward");
  }
  save();
  if (
    !lab &&
    (!g.shots || (g.score >= g.goal && (empty || lastPoints < g.goal)))
  ) {
    endCheck();
    autoLoss();
    // Only a real winning stroke triggers autoplay, never loading or re-opening a result.
    if (
      lastPoints < g.goal &&
      g.score >= g.goal &&
      boss(g) >= 0 &&
      cfg.celebration &&
      !reducedMotion.matches
    )
      celebrate();
  }
}
function defeatScene(preview = false) {
  if (!profile) return;
  const label = preview
    ? t("DERROTA", "DEFEAT")
    : classic
      ? t("CLÁSSICO", "CLASSIC")
      : t("MESA ", "TABLE ") +
        String(g.level + 1).padStart(2, "0") +
        " / " +
        t("DERROTA", "DEFEAT");
  showFinish(profile, label, cueColors[0], cfg, audio, true);
}
function autoLoss() {
  if (
    cfg.defeats &&
    !reducedMotion.matches &&
    modal.querySelector(".outcome.loss")
  )
    defeatScene();
}
function celebrate(preview = false) {
  if (!profile) return;
  const index = preview ? 0 : boss(g);
  if (index < 0) return;
  const table = preview ? 3 : g.level + 1;
  const label =
    bosses[index][0].toUpperCase() +
    " / " +
    t("MESA ", "TABLE ") +
    String(table).padStart(2, "0");
  showFinish(profile, label, cueColors[preview ? 0 : visualCue()], cfg, audio);
}
function addReview() {
  if (!recording) return;
  const panel = modal.firstElementChild!;
  const html = btn(
    t("▶ Rever tacada", "▶ Watch replay"),
    "watchShot",
    "watchShot",
  );
  const details = panel.querySelector("details");
  if (details) details.insertAdjacentHTML("beforebegin", html);
  else panel.insertAdjacentHTML("beforeend", html);
}
function watchShot(shot: Shot) {
  const initial = {
    charge: view.charge,
    contactX: view.contactX,
    contactY: view.contactY,
    interpolation: view.interpolation,
    closeUp: view.closeUp,
  };
  review(
    shot,
    audio,
    cfg.en,
    cfg.cinema && !reducedMotion.matches,
    [view.gl.domElement],
    (balls, d, pull, cam) => {
      view.interpolation = 1;
      view.contactX = shot.side;
      view.contactY = shot.top;
      view.charge = pull === null ? 0 : shot.power / 100;
      view.closeUp = cam;
      view.draw(
        balls,
        shot.rules,
        shot.angle,
        false,
        d,
        pull === null ? null : cueTravel(shot.power) * pull,
      );
    },
    () => {
      Object.assign(view, initial);
      view.key = "";
      view.draw(g.B, r, a, false, 0, null);
    },
  );
}
function resultPanel(
  kind: "win" | "loss" | "rescue",
  body: string,
  tag: string,
) {
  say();
  const win = kind === "win",
    loss = kind === "loss";
  panel(
    win
      ? t("Vitória!", "Victory!")
      : loss
        ? t("Derrota", "Defeat")
        : t("Última chance", "Last chance"),
    body,
    tag,
  );
  modal.firstElementChild!.classList.add("outcome", kind);
  if ((win || loss) && profile) {
    const result = modal.firstElementChild!;
    const portrait = document.createElement("canvas");
    portrait.className = "resultPlayer";
    portrait.setAttribute("aria-label", profile.name);
    const laurel = result.querySelector(".laurel");
    if (laurel) laurel.replaceWith(portrait);
    else result.querySelector("h2")?.after(portrait);
    void paintPortrait(portrait, profile, true).catch(() => {
      if (laurel) portrait.replaceWith(laurel);
      else portrait.remove();
    });
    if (loss)
      result
        .querySelector(".primary")
        ?.insertAdjacentHTML(
          "afterend",
          btn(t("▶ Rever derrota", "▶ Replay defeat"), "replayLoss", "ghost"),
        );
    if (win && boss(g) >= 0)
      result
        .querySelector(".primary")
        ?.insertAdjacentHTML(
          "afterend",
          btn(
            t("▶ Rever comemoração", "▶ Replay celebration"),
            "replayFinish",
            "ghost",
          ),
        );
  }
  if (win || loss) {
    addReview();
    addReport(
      modal.firstElementChild!,
      g.report,
      classic ? (classic.cpu ? "cpu" : "local") : "run",
      cfg.en,
    );
  }
  if (audio.ctx && (win || loss)) {
    const now = audio.ctx.currentTime;
    (win ? [392, 494, 587, 784] : [330, 294, 220]).forEach((hz, i) =>
      audio.tone(hz, 0.09, 0.31, "triangle", 0, now + i * 0.095),
    );
  }
}
function endCheck(giveUp = false) {
  if (lab || classic || g.phase !== "play") return;
  const tag =
    t("Mesa ", "Table ") +
    (g.level + 1) +
    " · " +
    (boss(g) >= 0 ? bosses[boss(g)][0] : league(g.level));
  const score = `<div class="tableScore"><b>${fmt(g.score)} pts</b><span>${t("Meta", "Goal")} ${fmt(g.goal)}</span></div>`;
  const details = lastResult
    ? `<details class="shotReport"><summary>${t("Detalhes dos pontos", "Score breakdown")}</summary>${lastResult}</details>`
    : "";
  if (g.score >= g.goal) {
    // Keep only one collect action in the focus order.
    controls.querySelector('[data-act="clear"]')?.remove();
    const more = g.shots > 0 && g.B.some((b) => b.n && !b.out);
    resultPanel(
      "win",
      '<div class="laurel"><b>8</b></div>' +
        score +
        "<strong>" +
        (boss(g) >= 0
          ? t("Chefe derrotado!", "Boss defeated!")
          : g.score === g.goal
            ? t("Meta atingida!", "Goal reached!")
            : t("Acima da meta · ", "Over goal · ") +
              fmt(g.score - g.goal) +
              " pts") +
        "</strong>" +
        btn(
          t("Receber +$", "Collect +$") + reward(g) + " →",
          "clear",
          "primary",
        ) +
        (more
          ? btn(
              t("Arriscar mais", "Keep playing") +
                " · " +
                g.shots +
                " " +
                (g.shots === 1 ? t("tacada", "shot") : t("tacadas", "shots")),
              "close",
              "ghost",
            )
          : "") +
        details,
      tag,
    );
    return;
  }
  if (g.shots > 0) return;
  const actions = rescues(g, before);
  const gap = fmt(g.goal - g.score) + " pts";
  if (!giveUp && actions.length) {
    const labels = {
      use1: [
        g.items[1] === 1
          ? t("Usar item", "Use item")
          : t("Usar 1 de ", "Use 1 of ") + g.items[1],
        t("+1 tacada", "+1 shot"),
      ],
      special: [
        t("Segundo fôlego", "Second wind"),
        t("+2 tacadas", "+2 shots"),
      ],
      undo: [t("Rebobinar", "Rewind"), t("Refazer a tacada", "Retake shot")],
      extra: [
        t("Pagar $4", "Pay $4") + " · " + t("Saldo $", "Balance $") + g.money,
        t("+1 tacada", "+1 shot"),
      ],
    };
    resultPanel(
      "rescue",
      score +
        "<strong>" +
        t("Faltam ", "Still needed · ") +
        gap +
        "</strong>" +
        '<div class="lifelines">' +
        actions
          .map((action) => {
            const [label, effect] = labels[action];
            return btn(`<span>${label}</span><b>${effect}</b>`, action);
          })
          .join("") +
        "</div>" +
        btn(t("Encerrar partida", "End run"), "lose", "ghost") +
        details,
      tag,
    );
    return;
  }
  record();
  g.phase = "lost";
  resultPanel(
    "loss",
    score +
      "<strong>" +
      t("Faltaram ", "Short by ") +
      gap +
      "</strong><p>" +
      t("Total da partida · ", "Run total · ") +
      fmt(g.total + g.score) +
      " pts</p>" +
      btn(t("Tentar novamente", "Try again"), "retry", "primary") +
      btn(t("Sair para o menu", "Exit to menu"), "menu", "ghost") +
      details,
    tag,
  );
}
let ruleIndex = -1;
function ruleName(key: RuleKey) {
  return house[key][cfg.en ? 2 : 1];
}
function ruleText(key: RuleKey) {
  return house[key][cfg.en ? 4 : 3];
}
function ruleList() {
  if (!g.house.length) return "";
  return `<details class="ledger"><summary>${t("Regras da Casa", "House rules")} · ${g.house.length}</summary>${[...new Set(g.house)].map((key) => `<p><strong>${ruleName(key)}${stacks(g, key) > 1 ? " ×" + stacks(g, key) : ""}</strong> · ${ruleText(key)}</p>`).join("")}</details>`;
}
function rulePanel(selected = -1) {
  if (!pendingRule(g)) return;
  ruleIndex = selected;
  const wasOpen = !!modal.querySelector(".draft details[open]");
  const draft = houseDraft(g);
  const groups = {
    table: [
      t("Mesa", "Table"),
      "M4 28 28 4M7 8h7M10.5 4.5v7M18 24a5 5 0 1 0 10 0 5 5 0 1 0-10 0",
    ],
    money: [
      t("Loja e prêmio", "Economy"),
      "M16 3a13 13 0 1 0 0 26 13 13 0 1 0 0-26M20 10h-5a3 3 0 0 0 0 6h2a3 3 0 0 1 0 6h-5M16 7v18",
    ],
    score: [
      t("Pontos", "Score"),
      "M16 4a12 12 0 1 0 12 12M16 10a6 6 0 1 0 6 6M16 16 28 4M22 4v6h6",
    ],
  };
  const cards = draft
    .map((key, i) => {
      const category = house[key][0],
        [name, path] = groups[category];
      return btn(
        `<div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="${path}"/></svg><small>${name}</small></div><h3>${ruleName(key)}</h3><span>${ruleText(key)}</span>`,
        "rule" + i,
        "ruleCard " + category + (i === selected ? " chosen" : ""),
      );
    })
    .join("");
  panel(
    t("Escolha uma penalidade", "Choose a penalty"),
    `<p>${t("Vale até o fim da partida e se soma às anteriores.", "Stays for the rest of this run and stacks with previous rules.")}</p><div class="debuffs">${cards}</div>${ruleList()}<footer>${btn("Menu", "menu", "ghost")}${btn(selected < 0 ? t("Selecione uma carta", "Select a card") : t("Aceitar e ir à loja", "Accept and shop") + " →", "acceptRule", "primary", selected < 0)}</footer>`,
    t("Chefe vencido", "Boss cleared") +
      " · " +
      bosses[boss(g)][0] +
      " / " +
      t("Regra ", "Rule ") +
      (g.house.length + 1),
  );
  modal.firstElementChild!.classList.add("draft");
  if (wasOpen) modal.querySelector("details")?.setAttribute("open", "");
  modal
    .querySelectorAll(".ruleCard")
    .forEach((el, i) =>
      el.setAttribute("aria-pressed", String(i === selected)),
    );
  if (selected >= 0)
    modal
      .querySelector<HTMLButtonElement>('[data-act="rule' + selected + '"]')
      ?.focus({ preventScroll: true });
}
function beginRule() {
  g.phase = "house";
  save();
  rulePanel();
}

function clear() {
  if (lab || classic || g.score < g.goal || g.phase !== "play" || world || wind)
    return;
  if (g.special === "armed") g.special = "ready";
  g.total += g.score;
  g.money += reward(g);
  stats.tables++;
  if (boss(g) >= 0) career.boss = 1;
  if (g.level === 23) stats.won++;
  updateCareer();
  put("stats", stats);
  g.roll = 0;
  storeTab = 0;
  offers(g);
  say();
  if (g.level === 23) {
    g.phase = "won";
    save();
    victory();
  } else if (boss(g) >= 0) {
    beginRule();
  } else {
    g.phase = "shop";
    shop();
  }
}
function victory() {
  panel(
    t("Vitória final!", "Final victory!"),
    '<div class="laurel"><b>8</b></div><strong>' +
      fmt(g.total) +
      " pts</strong><p>" +
      t("24 mesas vencidas!", "24 tables cleared!") +
      "</p>" +
      row(
        btn(t("Continuar no infinito", "Play endless"), "endless", "primary"),
        btn("Menu", "end"),
      ),
  );
  modal.firstElementChild!.classList.add("champion");
  addReview();
}
function record() {
  stats.runs++;
  stats.history.unshift(
    "#" +
      g.seed +
      " / " +
      (g.level + 1) +
      " / " +
      (g.total + (g.phase === "play" ? g.score : 0)) +
      " pts",
  );
  stats.history.length = Math.min(8, stats.history.length);
  put("stats", stats);
  put("game", null);
}
function close() {
  modal.innerHTML = "";
  if (!active) return;
  if (!lab && !classic && g.phase === "play" && replenish(g)) {
    r = config(g);
    aimFirst();
  }
  view.key = "";
  refresh();
  save();
  if (!lab && !world && !wind && !g.shots && g.phase === "play") endCheck();
}
function undo() {
  if (!before || (!lab && (!g.mods.includes(8) || g.used))) return;
  recording = undefined;
  g = before;
  g.report ??= { ...matchStats(), partial: true };
  before = null;
  g.used = true;
  if (!lab) r = config(g);
  else labId = 0;
  r.mods = g.mods;
  r.turn = g.turn;
  r.locked = config(g).locked;
  lastResult = "";
  say();
  close();
}
function camera() {
  stopDial();
  fingers.clear();
  let m = (view.mode + 1) % 4;
  resetCam();
  view.mode = m;
  view.pitch = [1.405, 0.79, 0.31, 1][m];
  orbit = m === 3;
  refresh();
  say(
    [
      t("Aérea", "Overhead"),
      t("Perspectiva", "Perspective"),
      t("Taco • deslize para girar", "Cue • slide to rotate"),
      t("Órbita • arraste", "Orbit • drag"),
    ][m],
    1200,
  );
}
function full() {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (document.documentElement.requestFullscreen)
    document.documentElement
      .requestFullscreen()
      .catch(() => say(t("Abra como aplicativo", "Open as app")));
  else say(t("Adicione à tela de início", "Add to home screen"));
}
// Start the lobby as the ident fades. Browsers that block autoplay can
// unlock on the first gesture, including the creator's own controls.
function startLobbyMusic() {
  if (document.hidden) {
    document.addEventListener("visibilitychange", startLobbyMusic, {
      once: true,
    });
    return;
  }
  try {
    audio.start();
  } catch {
    return;
  }
  if (audio.ctx?.state === "running") return;
  const events = ["pointerdown", "pointerup", "keydown", "click"];
  const unlock = () => {
    if (document.hidden) return;
    if (audio.ctx?.state === "running") {
      for (const event of events)
        document.removeEventListener(event, unlock, true);
    } else audio.start();
  };
  for (const event of events) document.addEventListener(event, unlock, true);
}
function dispatch(id: string) {
  if (playingFinish() || cutin || reviewing()) return;
  if (lesson?.step === "gear" && id === "bag") {
    panel(
      t("Poder do taco", "Cue power"),
      specialCard() + btn(t("Voltar", "Back"), "close"),
      t("Treino", "Practice"),
    );
    return;
  }
  if (lesson && id === "close") {
    modal.innerHTML = "";
    return;
  }
  if (lesson?.step === "gear" && id === "special" && activate(g)) {
    modal.innerHTML = "";
    r = config(g);
    refresh();
    lesson.armed();
    return;
  }
  if (
    lesson &&
    !["shoot", "left", "right", "cancelStroke", "skip", "slow"].includes(id)
  )
    return;
  const invite = modal.querySelector<HTMLDialogElement>(".lessonInvite");
  if (invite) {
    if (id !== "startLesson" && id !== "close") return;
    invite.close();
    invite.remove();
  }
  if (active && pendingRule(g) && !/^(rule[012]|acceptRule|menu)$/.test(id))
    return;
  let i = Number(id.match(/\d+$/)?.[0] || 0);

  try {
    audio.start();
    audio.tone(480, 0.038, 0.07, "sine", 0, 0, 780);
  } catch {
    audio.ctx = undefined;
  }
  switch (id.replace(/\d+$/, "")) {
    case "begin":
      if (!atTitle) return;
      atTitle = false;
      if (!profile) editPlayer();
      else menu();
      break;
    case "startLesson":
    case "learn":
      put("tutorialSeen", true);
      startLesson(false);
      break;
    case "modes":
      modePicker();
      break;
    case "selectMode":
      close();
      selectMode(i);
      break;
    case "prevMode":
      selectMode(selectedMode - 1);
      break;
    case "nextMode":
      selectMode(selectedMode + 1);
      break;
    case "endless":
      if (g.phase === "won" && mayAdvance(g)) beginRule();
      break;
    case "rule":
      rulePanel(i);
      break;
    case "acceptRule":
      if (chooseRule(g, ruleIndex)) {
        ruleIndex = -1;
        shop();
      }
      break;
    case "close":
      close();
      break;
    case "loadout":
      loadout = i;
      newRun();
      break;
    case "orbit":
      inOrbit = true;
      home.style.display = "none";
      audio.music = 0;
      openOrbit({
        cfg,
        t,
        audio,
        get,
        put,
        white,
        cue: career.cue ? 7 + career.cue : 0,
        cleared: career.orbit,
        complete(level) {
          career.orbit = Math.max(level, career.orbit);
          updateCareer();
        },
        exit() {
          inOrbit = false;
          audio.music = cfg.music / 100;
          menu();
        },
      });
      break;
    case "classic":
      classicMenu();
      break;
    case "duelRules":
      classicRules(true);
      break;
    case "poolRules":
      classicRules();
      break;
    case "skipBreak":
      if (intro) finishBreak();
      break;
    case "continuePool": {
      const saved = get<{ g: Run; m: Match } | null>("classic", null);
      if (saved) {
        practice = lab = false;
        classic = saved.m;
        g = saved.g;
        enter(true);
      }
      break;
    }
    case "cpuPool":
    case "localPool":
      practice = lab = false;
      classic = match(id === "cpuPool");
      g = fresh(1);
      enter();
      break;
    case "practice":
      practice = lab = true;
      g = fresh(8);
      enter();
      break;
    case "daily":
      loadout = 0;
      seed = Number(new Date().toISOString().slice(0, 10).replaceAll("-", ""));
      hard = true;
      cue = 0;
      panel(
        t("Desafio diário", "Daily challenge"),
        "<p>Expert • Classic • Seed " +
          seed +
          "</p><p>" +
          t(
            "Mesma sequência para todos hoje (UTC). Começar substitui a partida salva.",
            "Same layout for everyone today (UTC). Starting replaces your save.",
          ) +
          "</p>" +
          row(back(), btn(t("Começar", "Start"), "start", "primary")),
      );
      break;
    case "market":
      storeTab = i;
      shop();
      break;
    case "config":
      optionsOpen = !!i;
      newRun();
      break;
    case "new":
      optionsOpen = false;
      loadout = 0;
      seed = Math.floor(Math.random() * 999999);
      cue = 0;
      hard = false;
      newRun();
      break;
    case "starter":
      cue = i;
      newRun();
      break;
    case "hard":
      hard = !hard;
      newRun();
      break;
    case "start":
      practice = lab = false;
      g = fresh(seed, cue, hard);
      g.loadout = loadout;
      starterKit(g);
      enter();
      break;
    case "lab":
      practice = false;
      lab = true;
      g = fresh(123);
      enter();
      break;
    case "resume":
      practice = false;
      g = get("game", g);
      g.house ??= [];
      g.streak ??= 0;
      g.scope ??= 2;
      g.scoped ??= false;
      g.special ??= "ready";
      g.refilled ??= false;
      if (g.phase !== "play" && !pendingRule(g) && !mayAdvance(g))
        g.phase = "play";
      while (g.items.length < 6) g.items.push(0);
      lab = false;
      enter(true);
      if (g.phase === "play" && !g.shots) endCheck();
      break;
    case "refill":
      if (active && !lab && !classic && refill(g)) shop();
      break;
    case "special":
      if (
        !active ||
        lab ||
        classic ||
        world ||
        wind ||
        intro ||
        stroke ||
        placing >= 0 ||
        g.phase !== "play" ||
        g.special === "spent"
      )
        break;
      if (g.special === "armed") {
        g.special = "ready";
        r = config(g);
        close();
        say(t("Carga preservada", "Charge saved"));
      } else if (g.cue === 2 && g.shots) {
        picking = true;
        resetCam();
        close();
        say(t("Toque na bola desejada", "Tap your target"));
      } else if (activate(g)) {
        if (g.cue === 6) {
          before = null;
          showSpecial();
        }
        r = config(g);
        close();
        say(
          titleOf(g.cue) +
            (g.cue === 6
              ? t(" · +2 tacadas", " · +2 shots")
              : t(" · Próxima tacada", " · Next shot")),
        );
      }
      break;
    case "cancelTarget":
      picking = false;
      say();
      close();
      break;
    case "targets":
      if (picking)
        panel(
          titleOf(2),
          '<div class="targetList">' +
            g.B.map((b, j) =>
              !j || b.out ? "" : btn(marble(b.n, b.m), "target" + j),
            ).join("") +
            "</div>" +
            back(),
          t("ESCOLHA A BOLA", "PICK A BALL"),
        );
      break;
    case "target":
      chooseBall(i);
      break;
    case "lockOn":
      if (picking && g.cue === 2 && !classic && !lab && activate(g, i)) {
        picking = false;
        modal.innerHTML = "";
        r = config(g);
        r.target = i;
        a = Math.atan2(g.B[i].y - g.B[0].y, g.B[i].x - g.B[0].x);
        power = 66;
        side = top = 0;
        shoot();
      }
      break;
    case "scope":
      if (ready() && !lab && armScope(g)) {
        view.key = "";
        refresh();
        save();
        say(t("Telescópio • próxima tacada", "Telescope • next shot"), 950);
      }
      break;
    case "cancelStroke":
      endStroke();
      break;
    case "shoot":
      startStroke("touch");
      break;
    case "pause":
      pause();
      break;
    case "menu":
      world = null;
      wind = 0;
      menu();
      break;
    case "reset":
      resetCam();
      close();
      break;
    case "focus":
      view.focus = !view.focus;
      close();
      break;
    case "help":
      help();
      break;
    case "collection":
    case "category":
      hall(i);
      break;
    case "genesis":
    case "origin":
    case "insignia": {
      if (!founder || !modal.querySelector(".hall .founderPack")) break;
      if (id === "genesis") {
        career.cue = career.cue === genesis ? 0 : genesis;
        put("career", career);
      } else if (id === "origin") {
        white = white === originBall ? 0 : originBall;
        put("white", white);
        applyWhite();
      } else {
        showBadge = !showBadge;
        put("showBadge", showBadge);
        if (!active) {
          const scroll = modal.querySelector(".missions")!.scrollTop;
          menu();
          hall(category, scroll);
          break;
        }
      }
      hall(category, modal.querySelector(".missions")!.scrollTop);
      break;
    }
    case "white":
      if (
        available(i, earnedCount(), career.orbit, founder) &&
        modal.querySelector(".whiteRack")
      ) {
        white = i;
        put("white", white);
        applyWhite();
        hall(4, modal.querySelector(".missions")!.scrollTop);
      }
      break;
    case "wear":
      equip(career, counts, i);
      put("career", career);
      view?.customize(career.table, career.stamp);
      hall(category, modal.querySelector(".missions")!.scrollTop);
      break;
    case "archive":
      records();
      break;
    case "inspect":
      albumY = modal.querySelector(".albumBody")?.scrollTop ?? albumY;
      inspectPrint(i);
      break;
    case "allPrints":
      collection(albumY);
      break;
    case "album":
    case "careerAlbum":
      fromHall = id === "careerAlbum";
      collection();
      break;
    case "tutorial":
      put("tutorialSeen", true);
      startLesson(true);
      break;
    case "previewLoss":
      if (modal.querySelector(".preferences")) defeatScene(true);
      break;
    case "replayLoss":
      if (modal.querySelector(".outcome.loss")) defeatScene();
      break;
    case "previewFinish":
      if (modal.querySelector(".preferences")) celebrate(true);
      break;
    case "replayFinish":
      if (modal.querySelector(".outcome.win")) celebrate();
      break;
    case "settings":
      settings();
      break;
    case "cloth":
      cfg.cloth = (cfg.cloth + 1) % feltChoices.length;
      applyPrefs();
      settings();
      break;
    case "quality":
      cfg.quality = (cfg.quality + 1) % 4;
      applyPrefs();
      settings();
      break;
    case "lang":
    case "eco":
    case "fps":
    case "vibrate":
    case "floating":
    case "trails":
    case "reactions":
    case "defeats":
    case "celebration":
    case "cinema": {
      let key = id as
        | "en"
        | "eco"
        | "fps"
        | "vibrate"
        | "defeats"
        | "reactions"
        | "celebration"
        | "cinema"
        | "floating"
        | "trails";
      if (id === "lang") key = "en";
      cfg[key] = !cfg[key];
      applyPrefs();
      if (!active) menu();
      settings();
      break;
    }
    case "bind":
      returnTo = "bind";
      panel(
        "Gamepad",
        t("Aperte o botão de tacada", "Press shoot button") +
          btn("×", "cancelbind"),
      );
      break;
    case "cancelbind":
      returnTo = "";
      settings();
      break;
    case "camera":
      camera();
      break;
    case "full":
      full();
      break;
    case "freeze":
      paused = !paused;
      refresh();
      break;
    case "slow":
      slow = !slow;
      skip = false;
      refresh();
      break;
    case "skip":
      skip = !skip;
      slow = paused = false;
      refresh();
      break;
    case "step":
      if (world) {
        paused = true;
        for (let j = 0; j < 8; j++)
          if (!world.step()) {
            finish();
            break;
          }
        refresh();
      }
      break;
    case "bag":
      if (!picking && !world && !wind && placing < 0) bag();
      break;
    case "edit":
      if (labId < 0 || labId >= g.B.length) labId = 0;
      if (!world && !wind && placing < 0) edit();
      break;
    case "undo":
      undo();
      break;
    case "extra":
      if (g.money >= 4 && g.mods.includes(9)) {
        g.money -= 4;
        g.shots++;
        before = null;
        close();
      }
      break;
    case "use":
      if (g.items[i]) {
        g.items[i]--;
        before = null;
        if (!i) g.boost = true;
        if (i === 1) g.shots++;
        if (i === 2) placing = 0;
        if (i === 3) {
          g.slick = true;
          r.friction = config(g).friction;
        }
        if (i === 4) g.portal = r.portal = true;
        if (i === 5) {
          let b = g.B.filter((b) => !b.out && b.n);
          let x = b[0].x,
            y = b[0].y;
          b[0].x = b[1].x;
          b[0].y = b[1].y;
          b[1].x = x;
          b[1].y = y;
        }
        close();
      }
      break;
    case "cancel":
      if (!lab && placing === 0) g.items[2]++;
      placing = -1;
      close();
      break;
    case "clear":
      clear();
      break;
    case "lose":
      endCheck(true);
      autoLoss();
      break;
    case "retry": {
      let prev = g;
      g = fresh(prev.seed, prev.starter || 0, prev.hard);
      g.loadout = prev.loadout || 0;
      starterKit(g);
      enter();
      break;
    }
    case "end":
      record();
      menu();
      break;
    case "shop":
      shop();
      break;
    case "buy": {
      let id = g.offer[i],
        p = price(id);
      if (id < 0 || p > g.money) return;
      if (id < 40) {
        if (g.mods.length >= g.slots) return;
        g.mods.push(id);
        if (!stats.seen.includes(id)) stats.seen.push(id);
        updateCareer();
        put("stats", stats);
      } else if (id < 48) g.cue = id - 40;
      else {
        shopIndex = i;
        panel(
          materials[id - 48][0] + " $" + p,
          "<p>" +
            desc(materials[id - 48]) +
            "</p>" +
            tray(true) +
            "<footer>" +
            back("shop") +
            "</footer>",
          t("Toque na bola para aplicar", "Tap a ball to apply"),
        );
        modal.firstElementChild!.classList.add("workbench");
        return;
      }
      g.money -= p;
      g.offer[i] = -1;
      shop();
      break;
    }
    case "apply": {
      let id = g.offer[shopIndex];
      if (id >= 49 && price(id) <= g.money) {
        g.deck[i].m = id - 48;
        g.money -= price(id);
        g.offer[shopIndex] = -1;
      }
      shop();
      break;
    }
    case "sell":
      if (!g.mods.includes(i)) return;
      g.mods = g.mods.filter((x) => x !== i);
      g.money += 2;
      shop();
      break;
    case "slot":
      g.money -= 9;
      g.slots++;
      shop();
      break;
    case "item":
      if (g.money < 3) return;
      g.money -= 3;
      g.items[i]++;
      shop();
      break;
    case "reroll":
      if (g.money < rerollPrice(g)) return;
      g.money -= rerollPrice(g);
      g.roll++;
      offers(g);
      shop();
      break;
    case "deck":
      selected = 0;
      deck();
      break;
    case "ball":
      selected = i;
      deck();
      break;
    case "dup":
      g.deck.push({ ...g.deck[selected] });
      g.money -= 2;
      shop();
      break;
    case "remove":
      g.deck.splice(selected, 1);
      g.money--;
      shop();
      break;
    case "enchant":
      g.deck[selected].enchant = ((g.deck[selected].enchant || 0) % 3) + 1;
      g.money -= 3;
      shop();
      break;
    case "number":
      g.deck[selected].n = (g.deck[selected].n % 15) + 1;
      g.money--;
      shop();
      break;
    case "route":
      route();
      break;
    case "normal":
    case "risk":
      if (g.phase !== "route" || !mayAdvance(g)) return;
      if ((g.seed + g.level * 7) % 5 === 0) {
        let basic = g.deck.find((b) => !b.m);
        if (basic) basic.m = 3;
        else g.money += 4;
      }
      g.risk = id === "risk";
      g.level++;
      enter();
      break;
    case "rack":
      enter();
      break;
    case "pick":
      labId = i;
      edit();
      break;
    case "move":
      placing = labId;
      close();
      break;
    case "material":
      if (!labId || !g.B[labId]) return;
      g.B[labId].m = (g.B[labId].m + 1) % materials.length;
      edit();
      break;
    case "cue":
      g.cue = (g.cue + 1) % 8;
      r.mass = config(g).mass;
      edit();
      break;
    case "addball":
      for (let x = -1; x < 1.1; x += 0.07)
        if (free(g.B, x, 0)) {
          labId = g.B.push(make(x, 0, ((g.B.length - 1) % 15) + 1)) - 1;
          break;
        }
      edit();
      break;
    case "dropball":
      if (!labId || labId >= g.B.length) return;
      g.B.splice(labId, 1);
      labId = 0;
      edit();
      break;
    case "vectors":
      vectors = !vectors;
      edit();
      break;
    case "savelab":
      put("lab", { g, r, power, a, top, side });
      edit();
      break;
    case "loadlab": {
      let data = get("lab", { g, r, power, a, top, side });
      ({ g, r, power, a, top, side } = data);
      g.streak ??= 0;
      g.house ??= [];
      practice = false;
      labId = 0;
      before = null;
      r.mods = g.mods;
      close();
      break;
    }
    case "watchShot":
      if (recording && modal.querySelector(".watchShot")) watchShot(recording);
      break;
    case "replay":
      ({ power, a, side, top } = lastShot);
      if (replayRules) r = structuredClone(replayRules);
      undo();
      shoot();
      break;
    case "unmod":
      g.mods = [];
      r.mods = g.mods;
      edit();
      break;
    case "mod":
      g.mods = g.mods.includes(i)
        ? g.mods.filter((x) => x !== i)
        : [...g.mods, i];
      r.mods = g.mods;
      edit();
      break;
  }
}
document.addEventListener("click", (e) => {
  let id = (e.target as HTMLElement).closest("button")?.dataset.act;
  if (atTitle && !modal.innerHTML && home.contains(e.target as Node))
    dispatch("begin");
  else if (id) dispatch(id);
});
document.addEventListener("input", (e) => {
  let o = e.target as HTMLInputElement,
    v = +o.value;
  switch (o.id) {
    case "seed":
      seed = Math.max(0, Math.floor(v)) >>> 0;
      break;
    case "music":
    case "fx":
      cfg[o.id] = v;
      applyPrefs();
      break;
    case "sens":
      cfg.aim = Math.max(0.1, v / 50);
      applyPrefs();
      break;
    case "friction":
    case "mass":
    case "bounce":
      r[o.id] = v / 100;
      o.previousSibling!.textContent =
        o.previousSibling!.textContent!.split(" ")[0] +
        " " +
        (v / 100).toFixed(2);
      break;
  }
});
const dial = document.createElement("div");
dial.id = "aimDial";
dial.hidden = true;
dial.setAttribute("aria-hidden", "true");
document.body.append(dial);
let thumb: { id: number; x: number; travel: number } | null = null;
function stopDial() {
  thumb = null;
  dial.hidden = true;
}
function openDial(e: PointerEvent) {
  thumb = { id: e.pointerId, x: e.clientX, travel: 0 };
  dial.style.setProperty("--shift", "0px");
  dial.style.left = Math.max(64, Math.min(innerWidth - 64, e.clientX)) + "px";
  const y = e.clientY + (e.clientY < 130 ? 60 : -60);
  dial.style.top = Math.max(25, Math.min(innerHeight - 25, y)) + "px";
  dial.hidden = false;
}
let tapping: ReturnType<typeof ballTap> | undefined;
function pointAt(index: number) {
  const angle = directAngle(g.B, r, index);
  if (angle === null) {
    say(t("Caminho bloqueado", "Path blocked"), 1050);
    return;
  }
  stopDial();
  fine = 0;
  a = angle;
  lesson?.tapped(angle);
}
let pinching = false,
  priorAim = 0;
let fingers = new Map<number, [number, number]>(),
  spinId = -1,
  dist = 0;
function spinMove(e: PointerEvent) {
  let b = el("spin").getBoundingClientRect(),
    x = ((e.clientX - b.left) / b.width - 0.5) * 2.5,
    y = (0.5 - (e.clientY - b.top) / b.height) * 2.5,
    d = Math.max(1, Math.hypot(x, y));
  side = x / d;
  top = y / d;
  if (Math.hypot(side, top) < 0.13) side = top = 0;
  el("spin").style.setProperty("--sx", 50 + side * 40 + "%");
  el("spin").style.setProperty("--sy", 50 - top * 40 + "%");
  el("spin").firstElementChild!.setAttribute(
    "style",
    "left:" + (50 + side * 40) + "%;top:" + (50 - top * 40) + "%",
  );
}
function aim(e: PointerEvent) {
  let p = view.point(e.clientX, e.clientY);
  if (!p) return;
  if (placing >= 0) {
    if (free(g.B, p.x, p.z) && (!r.bumper || Math.hypot(p.x, p.z) > 0.085)) {
      let b = g.B[placing];
      b.x = b.prevX = p.x;
      b.y = b.prevY = p.z;
      if (classic) {
        classic.hand = false;
        g.B[0] = make(p.x, p.z);
        aimFirst();
      }
      placing = -1;
      fingers.clear();
      close();
    } else say(t("Posição ocupada", "Blocked spot"));
    return;
  }
  let b = g.B[0];
  a = rearAim(b, p.x, p.z, a);
}
const ready = () =>
  (!lesson || ["tap", "aim", "ready", "goal", "gear"].includes(lesson.step)) &&
  !cutin &&
  !picking &&
  !intro &&
  !bot &&
  !stroke &&
  active &&
  !modal.innerHTML &&
  !world &&
  !wind;
document.addEventListener("pointerdown", (e) => {
  if (
    picking &&
    !modal.innerHTML &&
    (e.target as HTMLElement).tagName === "CANVAS"
  ) {
    pickAt(e);
    return;
  }
  if (!ready() || (lesson && !["tap", "aim"].includes(lesson.step))) return;
  let o = e.target as HTMLElement;
  if (lesson && lesson.step === "tap" && o.tagName !== "CANVAS") return;
  if (o.closest("#spin")) {
    if (lesson) return;
    el("spin").classList.add("adjusting");
    el("spin").setPointerCapture(e.pointerId);
    spinId = e.pointerId;
    spinMove(e);
    return;
  }
  if (["left", "right"].includes(o.dataset.act || "")) {
    fine = o.dataset.act === "left" ? -1 : 1;
    a += fine * 0.0017;
    return;
  }
  if (o !== view.gl.domElement) return;
  tapping = undefined;
  if (!fingers.size) {
    priorAim = a;
    pinching = false;
  } else {
    stopDial();
    pinching = true;
    a = priorAim;
  }
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  dist = 0;
  if (fingers.size === 1) {
    if (placing >= 0) aim(e);
    else if (!orbit && !e.button) {
      const index = pickBall(
        g.B,
        e.clientX,
        e.clientY,
        (b) => view.ballScreen(b),
        e.pointerType !== "mouse",
      );
      if (index > 0) tapping = ballTap(e, index);
      else if (lesson?.step === "tap") return;
      else if (cfg.floating) openDial(e);
      else if (view.mode !== 2) aim(e);
    }
  }
  if (fingers.has(e.pointerId)) o.setPointerCapture(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  if (!ready()) return;
  if (e.pointerId === spinId) {
    spinMove(e);
    return;
  }
  let old = fingers.get(e.pointerId);
  if (!old) return;
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size > 1) {
    let [p, q] = [...fingers.values()],
      d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (dist) zoom(d / dist);
    dist = d;
    return;
  }
  if (pinching || lesson?.step === "tap") return;
  if (tapping?.id === e.pointerId) {
    if (tapping.valid(e)) return;
    if (cfg.floating) {
      openDial(e);
      if (thumb) thumb.x = old[0];
    }
    tapping = undefined;
  }
  if (thumb?.id === e.pointerId) {
    thumb.travel = aimTravel(e.clientX - thumb.x);
    dial.style.setProperty("--shift", 42 * thumb.travel + "px");
    return;
  }
  if (orbit || e.buttons === 2) {
    view.yaw -= (e.clientX - old[0]) * 0.008;
    view.pitch = Math.min(
      1.568,
      Math.max(0.25, view.pitch + (e.clientY - old[1]) * 0.006),
    );
  } else if (view.mode === 2) a += (e.clientX - old[0]) * 0.002 * cfg.aim;
  else aim(e);
});
for (let type of ["pointercancel", "pointerup"])
  document.addEventListener(type, (e) => {
    const up = e as PointerEvent;
    if (tapping?.id === up.pointerId) {
      if (
        type === "pointerup" &&
        tapping.valid(up) &&
        ready() &&
        fingers.has(up.pointerId) &&
        !pinching
      )
        pointAt(tapping.index);
      tapping = undefined;
    }
    if (thumb?.id === up.pointerId) stopDial();
    fingers.delete((e as PointerEvent).pointerId);
    fine = 0;
    el("spin")?.classList.remove("adjusting");
    spinId = -1;
  });
for (const event of ["blur", "resize", "pagehide"])
  addEventListener(event, () => {
    stopDial();
    fingers.clear();
    fine = 0;
    el("spin")?.classList.remove("adjusting");
    spinId = -1;
  });
function zoom(k: number) {
  view.zoom = Math.min(3, Math.max(0.72, view.zoom * k));
}
addEventListener("wheel", (e) => {
  if (!stroke && active && !modal.innerHTML) zoom(Math.exp(-e.deltaY * 0.001));
});
addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("resize", () => view?.resize());
addEventListener("keydown", (e) => {
  if (playingFinish()) return;
  if (
    !active &&
    !modal.innerHTML &&
    !inOrbit &&
    !document.querySelector("dialog[open]") &&
    !e.repeat
  ) {
    if (!atTitle && ["ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
      dispatch(e.code === "ArrowLeft" ? "prevMode" : "nextMode");
      return;
    }
    if (
      ["Enter", "Space"].includes(e.code) &&
      !document.activeElement?.closest("button")
    ) {
      e.preventDefault();
      if (atTitle) dispatch("begin");
      else home.querySelector<HTMLButtonElement>(".launchMode")?.click();
      return;
    }
  }
  if (!active || modal.innerHTML) return;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code))
    e.preventDefault();
  if (lesson && e.code === "Escape") {
    document.querySelector<HTMLButtonElement>("#lessonTour .skip")?.click();
    return;
  }
  if (lesson?.step === "tap" && e.code === "Enter") {
    pointAt(1);
    return;
  }
  if (
    lesson &&
    (lesson.step !== "aim" || !e.code.startsWith("Arrow")) &&
    e.code !== "Space"
  )
    return;
  if (e.code === "Escape") {
    if (picking) dispatch("cancelTarget");
    else if (stroke) endStroke();
    else pause();
    return;
  }
  if (e.code === "Space") e.preventDefault();
  if (!ready() || placing >= 0) return;
  if (e.code === "Space") {
    if (!e.repeat) startStroke("keyboard");
  }
  if (e.code === "KeyC") camera();
  if (e.code === "KeyT" && !e.repeat) dispatch("scope");
  if (e.code === "KeyE" && !e.repeat && !lab && !classic) dispatch("bag");
  if (e.code === "ArrowLeft" || e.code === "ArrowRight")
    a +=
      (e.code === "ArrowLeft" ? -1 : 1) *
      (e.shiftKey ? 0.0008 : 0.005) *
      cfg.aim;
});
let lastPad: boolean[] = [];
function pad(d: number) {
  let p = navigator.getGamepads?.().find(Boolean);
  if (!p) {
    if (stroke?.source === "pad") endStroke();
    return;
  }
  let buttons = p.buttons.map((b) => b.pressed),
    hit = (i: number) => buttons[i] && !lastPad[i];
  const sheet = document.querySelector<HTMLDialogElement>(
    "dialog.scoreSheet[open]",
  );
  if (sheet) {
    if (hit(0) || hit(1)) sheet.close();
  } else if (playingFinish()) {
    if (hit(0) || hit(1) || hit(9)) skipFinish();
  } else if (reviewing()) reviewPad(hit);
  else if (document.getElementById("studioIntro")) {
    if (hit(0) || hit(9) || hit(1)) skipStudio();
  } else if (lesson) {
    const press = (q: string) =>
      document.querySelector<HTMLButtonElement>("#lessonTour ." + q)?.click();
    if (hit(1) || hit(9)) press("skip");
    else if (lesson.step === "tap" && hit(0)) pointAt(1);
    else if (lesson.step === "gear" && hit(0))
      dispatch(modal.innerHTML ? "special" : "bag");
    else if (lesson.step === "ready") {
      if (hit(0)) startStroke("pad");
      else if (stroke?.source === "pad" && !buttons[0]) endStroke(true);
    } else if (lesson.step === "aim") {
      if (Math.abs(p.axes[0]) > 0.15) a += d * p.axes[0];
      if (hit(14) || hit(15)) a += hit(14) ? -0.0017 : 0.0017;
    } else if (hit(0) || hit(15)) press("next");
  } else if (document.getElementById("creator")) {
    const scope =
      document.querySelector("#creator dialog[open]") ?? el("creator");
    const options = Array.from(
      scope.querySelectorAll<HTMLButtonElement>("button:enabled"),
    ).filter((b) => b.offsetWidth);
    const i = options.findIndex((b) => b === document.activeElement);
    if (hit(12) || hit(13) || hit(14) || hit(15))
      options[
        (i + (hit(12) || hit(14) ? -1 : 1) + options.length) % options.length
      ]?.focus();
    if (hit(0)) options[Math.max(i, 0)]?.click();
    if (hit(9) && scope.id === "creator")
      el("creator").querySelector<HTMLButtonElement>(".join")?.click();
  } else if (stroke) {
    if (stroke.source === "pad") {
      if (hit(9)) endStroke();
      else if (!buttons[cfg.fire]) {
        charge();
        endStroke(true);
      }
    }
  } else if (returnTo) {
    let j = buttons.findIndex((_, i) => hit(i));
    if (j >= 0) {
      cfg.fire = j;
      applyPrefs();
      returnTo = "";
      settings();
    }
  } else if (
    !active &&
    !modal.innerHTML &&
    (hit(14) ||
      hit(15) ||
      hit(9) ||
      (hit(0) && !home.contains(document.activeElement)))
  ) {
    if (atTitle) {
      if (hit(0) || hit(9)) dispatch("begin");
    } else if (hit(14) || hit(15)) dispatch(hit(14) ? "prevMode" : "nextMode");
    else home.querySelector<HTMLButtonElement>(".launchMode")?.click();
  } else if (modal.innerHTML || !active) {
    let opts = [
        ...(modal.innerHTML ? modal : home).querySelectorAll(
          "button:not(:disabled)",
        ),
      ] as HTMLButtonElement[],
      i = opts.indexOf(document.activeElement as HTMLButtonElement);
    if (hit(12) || hit(13) || hit(14) || hit(15))
      opts[
        (i + (hit(12) || hit(14) ? -1 : 1) + opts.length) % opts.length
      ]?.focus();
    if (hit(0)) opts[Math.max(i, 0)]?.click();
  } else if (picking) {
    if (hit(0)) dispatch("targets");
    if (hit(1)) dispatch("cancelTarget");
  } else if (ready()) {
    let x = p.axes[0];
    if (Math.abs(x) > 0.12) a += d * x ** 3 * cfg.aim * 1.9;
    if (Math.hypot(p.axes[2], p.axes[3]) > 0.16 && el("spin")) {
      let length = Math.max(1, Math.hypot(p.axes[2], p.axes[3]));
      side = p.axes[2] / length;
      top = -p.axes[3] / length;
      el("spin").style.setProperty("--sx", 50 + side * 40 + "%");
      el("spin").style.setProperty("--sy", 50 - top * 40 + "%");
      el("spin").firstElementChild!.setAttribute(
        "style",
        "left:" + (50 + side * 40) + "%;top:" + (50 - top * 40) + "%",
      );
    }
    if (hit(10)) {
      side = top = 0;
      refresh();
    }
    a += d * (Number(!!buttons[5]) - Number(!!buttons[4])) * 0.055;
    if (hit(cfg.fire)) startStroke("pad");
    else if (hit(1)) dispatch("scope");
    else if (hit(8) && !classic && !lab) dispatch("bag");
    else if (hit(3)) camera();
    else if (hit(9)) pause();
    else if (hit(2) && g.score >= g.goal && !lab) clear();
  }
  lastPad = buttons;
}
let last = 0,
  frames = 0,
  fpsTime = 0,
  lastScene = "",
  lastDraw = 0,
  physicsMs = 0,
  slowFrames = 0;
function loop(now: number) {
  requestAnimationFrame(loop);
  if (inOrbit || document.hidden || (cfg.eco && now - last < 32)) return;
  const elapsed = (now - last) / 1000;
  let d = Math.min(0.08, elapsed);
  last = now;
  if (!active) audio.room = "lobby";
  else if (lab) audio.room = "table";
  else if (g.phase !== "play") audio.room = "break";
  else audio.room = r.boss >= 0 ? "boss" : "table";
  if (!world) audio.heat = active && !lab ? g.streak : 0;
  if (reviewing()) {
    pad(d);
    reviewFrame(d);
    return;
  }
  if (
    active &&
    !lab &&
    !lesson &&
    !paused &&
    !modal.firstChild &&
    g.phase === "play" &&
    !intro
  )
    g.report.seconds += Math.min(1, elapsed);
  if (!cutin) {
    pad(d);
    charge();
  }
  // Hold the stroke until the strip clears, but keep drawing the table
  // after a resize or a newly loaded position.
  if (cutin) {
    if (!cutin.step(d)) {
      cutin = null;
      view.key = "";
    }
    d = 0;
  }
  if (!active || modal.innerHTML) return;
  if (intro) {
    animateBreak(d);
    return;
  }
  if (bot) {
    bot.time += d;
    const f = Math.min(1, bot.time / 0.82);
    a =
      bot.from +
      Math.atan2(
        Math.sin(bot.angle - bot.from),
        Math.cos(bot.angle - bot.from),
      ) *
        f *
        f *
        (3 - 2 * f);
    if (bot.time >= 1.4) {
      power = bot.power;
      bot = null;
      shoot();
    }
  }
  if (thumb && ready()) {
    a += cueRate(thumb.travel, cfg.aim) * d;
  }
  if (fine) a += fine * 0.042 * d * cfg.aim;
  if (lesson) lesson.update(a, view.ballScreen(g.B[1]));
  if (wind) {
    wind = Math.max(0, wind - d);
    if (!wind) impact();
  }
  let time = d * (paused ? 0 : skip ? 4 : slow ? 0.5 : 1);
  let begin = performance.now();
  if (world) {
    if (director) time = director.advance(world.t + acc, time, skip);
    acc += time;
    while (!settled && acc >= dt) {
      acc -= dt;
      if (!world.step()) {
        settled = true;
        break;
      }
    }
    if (settled && !director?.active) finish();
  }
  if (world?.activated.size) {
    const activeEffect = [...world.activated][world.activated.size - 1];
    const live = controls.querySelector<HTMLElement>(".live");
    if (live && live.dataset.effect !== String(activeEffect)) {
      live.dataset.effect = String(activeEffect);
      live.innerHTML =
        art(activeEffect) +
        relics[activeEffect][0] +
        '<span class="triggerTip"> · ' +
        desc(relics[activeEffect]) +
        "</span>";
      const slot = hud.querySelector<HTMLElement>(".context")!;
      let notice = slot.querySelector<HTMLElement>(".notice");
      if (!notice) {
        notice = document.createElement("span");
        notice.className = "notice";
        slot.append(notice);
      }
      notice.innerHTML = art(activeEffect) + relics[activeEffect][0];
      notice.setAttribute("role", "status");
    }
  }
  physicsMs = performance.now() - begin;
  // Keep inputs responsive but avoid redrawing a motionless table on every mobile frame.
  let state = [
    a,
    !!stroke,
    power,
    top,
    side,
    view.mode,
    view.zoom,
    view.inset,
    view.centerShift,
    view.sideSpace,
    view.felt,
    view.pitch,
    view.yaw,
    view.focus,
    placing,
    g.turn,
    g.level,
    g.cue,
    lab,
    vectors,
  ].join();
  if (
    !world &&
    (!wind || !!cutin) &&
    !bot &&
    !view.sparks.children.length &&
    view.key &&
    lastScene === state &&
    now - lastDraw < 450 &&
    !cfg.fps
  )
    return;
  lastScene = state;
  lastDraw = now;
  if (world && !cfg.quality && d > 0.035 && view.gl.getPixelRatio() > 1.05) {
    if (++slowFrames >= 24) {
      view.gl.setPixelRatio(Math.max(1, view.gl.getPixelRatio() - 0.25));
      slowFrames = 0;
    }
  }
  if ((ready() || stroke || bot) && placing < 0)
    view.guide(
      g.B,
      r,
      a,
      stroke && power ? force() : forceForPreview(),
      top * spin(),
      side * spin(),
      r.boss === 6 ? 100 : g.scoped || g.cue === 2 ? 1400 : 700,
      !!lesson || lab || g.scoped,
      g.cue === 2,
      g.house.includes("fog"),
    );
  view.interpolation = world && !paused ? Math.min(1, acc / dt) : 1;
  view.contactX = side;
  view.contactY = top;
  if (world)
    audio.roll(
      !paused
        ? g.B.reduce(
            (v, b) => (b.out ? v : Math.max(v, Math.hypot(b.vx, b.vy))),
            0,
          )
        : 0,
    );
  view.cueId = visualCue();
  view.venue = Math.floor(g.level / 3);
  view.charge = bot
    ? (Math.max(0, (bot.time - 0.9) * 2) * bot.power) / 100
    : stroke || wind
      ? power / 100
      : 0;
  view.fx = cfg.trails && !cfg.eco && !reducedMotion.matches;
  view.showVectors = lab && vectors;
  view.closeUp = director?.shot ?? null;
  document.body.classList.toggle("cinematic", (view.closeUp?.mix ?? 0) > 0.08);
  view.draw(
    g.B,
    r,
    a,
    (ready() || !!stroke || !!bot) && placing < 0,
    time,
    world || placing >= 0 || picking || (lesson && !ready() && !wind && !stroke)
      ? null
      : wind
        ? cueTravel(power) * (1 - (1 - wind / releaseTime) ** 2)
        : cueTravel(bot ? view.charge * 100 : stroke ? power : 0),
  );
  frames++;
  if (now - fpsTime >= 700) {
    if (el("fps"))
      el("fps").textContent = cfg.fps
        ? Math.round((frames * 1000) / (now - fpsTime)) +
          " FPS · " +
          physicsMs.toFixed(2) +
          " ms · " +
          view.gl.info.render.calls +
          " DC"
        : "";
    frames = 0;
    fpsTime = now;
  }
}
document.addEventListener("visibilitychange", () => {
  last = performance.now();
  if (document.hidden) {
    stopDial();
    endStroke();
    audio.ctx?.suspend();
    fine = 0;
    fingers.clear();
  } else audio.ctx?.resume();
});
if (nativeAndroid) {
  document.documentElement.classList.add("android");
  void App.addListener("backButton", () => {
    const report = document.querySelector<HTMLDialogElement>(
      "dialog.scoreSheet[open]",
    );
    if (report) return report.close();
    if (document.querySelector("#portraitGuard[open]")) return;
    if (skipFinish() || skipStudio()) return;
    if (reviewing()) {
      document.querySelector<HTMLButtonElement>("#review .exit")?.click();
      return;
    }
    const tour = document.querySelector<HTMLButtonElement>("#lessonTour .skip");
    if (tour) {
      if (modal.innerHTML) modal.innerHTML = "";
      else tour.click();
      return;
    }
    const creator = document.querySelector<HTMLDialogElement>("#creator");
    if (creator) {
      const sheet = creator.querySelector<HTMLDialogElement>("dialog[open]");
      if (sheet) sheet.close();
      else if (profile)
        creator.querySelector<HTMLButtonElement>(".leave")?.click();
      else void App.minimizeApp();
      return;
    }
    if (inOrbit || (active && !modal.childElementCount)) {
      window.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape" }));
      return;
    }
    // Follow visible navigation only. Never skip a reward or a house rule.
    const goBack = modal.querySelector<HTMLButtonElement>(
      'button[aria-label^="‹"], button[data-act="close"]',
    );
    if (goBack) goBack.click();
    else if (!active && !modal.childElementCount) void App.minimizeApp();
    else if (!active) menu();
  });
  void App.addListener("appStateChange", ({ isActive }) => {
    if (isActive) {
      void audio.ctx?.resume();
      return;
    }
    skipStudio();
    void audio.ctx?.suspend();
    stopDial();
    endStroke();
    if (active && !inOrbit && !modal.childElementCount && !picking) pause();
  });
}
titleScreen();
if (
  !nativeAndroid &&
  new URLSearchParams(location.search).get("preview") === "founder"
)
  founderPreview();
else {
  if (!reducedMotion.matches && !location.pathname.endsWith("/jogar.html"))
    showStudio(cfg.en, cfg.fx, startLobbyMusic);
  else startLobbyMusic();
}
watchMenu(home, modal, reducedMotion);
portraitLock(nativeAndroid, () => cfg.en);
requestAnimationFrame(loop);
if (
  !nativeAndroid &&
  "serviceWorker" in navigator &&
  location.hostname !== "localhost"
)
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(() => {});
