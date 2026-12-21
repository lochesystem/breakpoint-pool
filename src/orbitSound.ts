import type { Sound } from "./audio";

// Each character is a sixteenth. Melodies use scale degrees, '-' sustains,
// '.' rests. Bass and arpeggio degrees are relative to the current chord.
interface Score {
  title: string;
  key: number;
  scale: number[];
  bpm: number;
  swing: number;
  voice: OscillatorType;
  progression: string;
  bridge: string;
  bass: string;
  arp: string;
  drums: string;
  phrases: string[];
}
const major = [0, 2, 4, 5, 7, 9, 11],
  minor = [0, 2, 3, 5, 7, 8, 10];
export const scores: Score[] = [
  {
    title: "Sea of Tranquility",
    key: 38,
    scale: major,
    bpm: 94,
    swing: 0,
    voice: "sine",
    progression: "15634125",
    bridge: "62453625",
    bass: "1-----..5---..3.",
    arp: "1...3.5...8...5.",
    drums: "k.....h.s.....h.",
    phrases: [
      "3---5.6-..5-2---",
      "....1-2-3-----..",
      "6--.8---9-8-5---",
      "2-----..3.2.1---",
      "5-3-2---..1-3---",
      "9---8-6-5-------",
      "..3.5-6---8-9---",
      "8-------....5.2.",
    ],
  },
  {
    title: "Redline",
    key: 40,
    scale: minor,
    bpm: 127,
    swing: 0,
    voice: "square",
    progression: "11673357",
    bridge: "46571175",
    bass: "1.1..81.1..5.8..",
    arp: "..5...3...8...5.",
    drums: "k.h.s.hk..k.s.h.",
    phrases: [
      "1.1.5--.3..2.1..",
      "..7-6.5-..3.2---",
      "3..5..6.8--.6.5.",
      "7-..5.4.2--...2.",
      "8-7.5---..3..5..",
      "1.3.5.7.8---..5.",
      "4--.6.8-9.8.6---",
      "5.5...3.2---....",
    ],
  },
  {
    title: "Rings of Gold",
    key: 41,
    scale: major,
    bpm: 108,
    swing: 0,
    voice: "triangle",
    progression: "13642511",
    bridge: "64362551",
    bass: "1---5...3...",
    arp: "1.3.5.8.5.3.",
    drums: "k...h...h...",
    phrases: [
      "5---3-2-1---",
      "..3.5-7-----",
      "6--.8-9-8-6-",
      "4-----3-2---",
      "2-4-6---8---",
      "7---5---2---",
      "3---5-8-9---",
      "8-------....",
    ],
  },
  {
    title: "Tidal Drift",
    key: 36,
    scale: [0, 2, 3, 5, 7, 9, 10],
    bpm: 82,
    swing: 0.18,
    voice: "sine",
    progression: "14471324",
    bridge: "67324174",
    bass: "1-----....5--.8.",
    arp: "..3.5.....8.5...",
    drums: "k..h..h.s..h..h.",
    phrases: [
      "..5---3.2-----..",
      "6-----..5.3.2---",
      "..4-6.8-----..6.",
      "5---..2-..3-----",
      "3.2.1-------..5.",
      "..7-9---8---5---",
      "6---....3-5-6---",
      "2-------..1-----",
    ],
  },
  {
    title: "Afterglow",
    key: 39,
    scale: minor,
    bpm: 115,
    swing: 0.08,
    voice: "triangle",
    progression: "61376145",
    bridge: "34176517",
    bass: "1--..5..8--...5.",
    arp: "..1...5...3...8.",
    drums: "k.h.s.h.k.h.s.hh",
    phrases: [
      "..3-6--.5.3-2---",
      "1---..3-5--.7-8-",
      "9--.8.5-..3---..",
      "..2-4-7---5-2---",
      "8-6.3---..5-6---",
      "..1.3.5-8--.7---",
      "4---6--.8.9---8.",
      "7--.5---....2---",
    ],
  },
  {
    title: "Event Horizon",
    key: 37,
    scale: [0, 1, 3, 5, 7, 8, 10],
    bpm: 104,
    swing: 0,
    voice: "sawtooth",
    progression: "11216421",
    bridge: "46217211",
    bass: "1..1..8...5.1.",
    arp: "1..5..3...8.5.",
    drums: "k..h..s...k.h.",
    phrases: [
      "1-----2.1---..",
      "..5..6..5--.3.",
      "2--.4--.6.4-2-",
      "1---------....",
      "8--.7-5---..3.",
      "4.6.8---..6-5-",
      "..2---1-2---4.",
      "5-----2.1-----",
    ],
  },
];
type Voice = OscillatorType | "k" | "s" | "h";
type Play = (
  pitch: number,
  duration: number,
  level: number,
  wave: Voice,
  pan: number,
) => void;
function degree(s: Score, i: number) {
  return s.key + 12 * Math.floor(i / 7) + s.scale[i % 7];
}
function length(line: string, i: number) {
  let n = 1;
  while (line[i + n] === "-") n++;
  return n;
}
// Six eight-bar sections. Leave space for shots, drop the drums in the
// breakdown, then bring the theme back with a high answering line.
export function pulse(s: Score, step: number, play: Play) {
  const width = s.bass.length,
    i = step % width,
    bar = Math.floor(step / width);
  const section = Math.floor(bar / 8) % 6,
    n = bar % 8;
  const chord =
    Number((section === 2 || section === 3 ? s.bridge : s.progression)[n]) - 1;
  const tick = 15 / s.bpm;
  const phrase = s.phrases[([0, 4, 2, 6, 0, 3][section] + n) % 8];
  const quiet = section === 3,
    ending = n === 7 && i >= width - 4;
  if (i === 0) {
    for (const k of [2, 4, 6])
      play(
        degree(s, chord + k + 7),
        tick * width * 1.13,
        quiet ? 0.039 : 0.024,
        "sine",
        (k - 4) * 0.28,
      );
  }
  if (Number(s.bass[i]) && (!quiet || !i)) {
    play(
      degree(s, chord + Number(s.bass[i]) - 1),
      tick * (quiet ? width : length(s.bass, i) * 0.94),
      0.156,
      "triangle",
      0,
    );
  }
  if (
    Number(phrase[i]) &&
    !(
      (section === 1 && n % 2 === 1) ||
      (quiet && n < 4) ||
      (section === 5 && n === 7)
    )
  ) {
    const lead = degree(s, Number(phrase[i]) - 1 + (quiet ? 7 : 14));
    play(
      lead,
      tick * length(phrase, i) * 0.94,
      s.voice === "square" ? 0.047 : s.voice === "sawtooth" ? 0.049 : 0.098,
      s.voice,
      -0.12,
    );
    if (s.voice === "sine") play(lead + 12, tick * 1.3, 0.025, "sine", 0.32);
  }
  if (Number(s.arp[i]) && (section !== 0 || n > 3) && !ending) {
    play(
      degree(s, chord + Number(s.arp[i]) - 1 + (section === 4 ? 14 : 7)),
      tick * 1.45,
      0.046,
      "triangle",
      i < width / 2 ? -0.55 : 0.55,
    );
  }
  if (!quiet && !(section === 5 && ending)) {
    const d = ending && section === 2 && i % 2 === 0 ? "s" : s.drums[i];
    if (d === "k") play(34, 0.15, 0.16, "k", 0);
    if (d === "s" || d === "h")
      play(
        0,
        d === "s" ? 0.105 : 0.044,
        d === "s" ? 0.065 : 0.036,
        d,
        d === "s" ? -0.18 : 0.31,
      );
  }
  return tick * (1 + (i % 2 ? -s.swing : s.swing));
}
function channel(ctx: AudioContext, s: Score, volume: number) {
  const bus = ctx.createGain(),
    filter = ctx.createBiquadFilter();
  filter.frequency.value =
    s.voice === "sawtooth" ? 1150 : s.voice === "square" ? 2200 : 5800;
  filter.connect(bus).connect(ctx.destination);
  const delay = ctx.createDelay(),
    echo = ctx.createGain();
  delay.delayTime.value = 45 / s.bpm;
  echo.gain.value = 0.23;
  delay.connect(echo).connect(filter);
  const noise = ctx.createBuffer(
    1,
    Math.ceil(ctx.sampleRate * 0.12),
    ctx.sampleRate,
  );
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const start = ctx.currentTime;
  let next = start + 0.015,
    step = 0;
  bus.gain.setValueAtTime(0, ctx.currentTime);
  bus.gain.linearRampToValueAtTime(volume, next + 0.24);
  const play: Play = (pitch, duration, level, wave, pan) => {
    const gain = ctx.createGain(),
      pos = ctx.createStereoPanner();
    pos.pan.value = pan;
    gain.connect(pos).connect(filter);
    const pad = duration > 1 && level < 0.05;
    const attack = pad ? 0.22 : 0.006;
    gain.gain.setValueAtTime(0, next);
    gain.gain.linearRampToValueAtTime(level, next + attack);
    if (wave === "s" || wave === "h" || wave === "k")
      gain.gain.exponentialRampToValueAtTime(0.0001, next + duration);
    else {
      gain.gain.linearRampToValueAtTime(level * 0.56, next + duration * 0.6);
      gain.gain.linearRampToValueAtTime(0, next + duration);
    }
    if (wave === "s" || wave === "h") {
      const src = ctx.createBufferSource(),
        eq = ctx.createBiquadFilter();
      eq.type = "highpass";
      eq.frequency.value = wave === "s" ? 900 : 4200;
      src.buffer = noise;
      src.connect(eq).connect(gain);
      src.start(next);
      src.stop(next + duration);
      return;
    }
    const o = ctx.createOscillator();
    if (wave === "k") {
      o.frequency.setValueAtTime(155, next);
      o.frequency.exponentialRampToValueAtTime(45, next + 0.1);
    } else {
      o.type = wave;
      o.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
      if (pitch >= 59 && !pad) pos.connect(delay);
    }
    o.connect(gain);
    o.start(next);
    o.stop(next + duration);
  };
  return {
    pump() {
      next = Math.max(ctx.currentTime, next);
      while (next < ctx.currentTime + 0.16) next += pulse(s, step++, play);
    },
    fade() {
      const t = ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(volume * Math.min(1, (t - start) / 0.255), t);
      bus.gain.linearRampToValueAtTime(0, t + 0.28);
      setTimeout(() => bus.disconnect(), 350);
    },
  };
}
export function chip(sound: Sound, music: number, zone: () => number) {
  const ctx = sound.ctx;
  if (!ctx || !music) return () => {};
  let sector = zone(),
    track = channel(ctx, scores[sector], music / 100);
  const timer = setInterval(() => {
    if (sector !== zone()) {
      track.fade();
      sector = zone();
      track = channel(ctx, scores[sector], music / 100);
    }
    track.pump();
  }, 50);
  return () => {
    clearInterval(timer);
    track.fade();
  };
}
