// House band. Render each instrument once, then play the same small sample
// bank at different pitches. No network request or synthesis in the frame loop.
type Voice =
  | "kick"
  | "snare"
  | "rim"
  | "hat"
  | "open"
  | "shaker"
  | "bass"
  | "keys"
  | "pluck"
  | "lead"
  | "bell"
  | "brass";
const tau = 2 * Math.PI;
const tuned = { bass: 38, keys: 60, pluck: 64, lead: 69, bell: 72, brass: 65 };
const lengths = {
  kick: 0.42,
  snare: 0.32,
  rim: 0.13,
  hat: 0.09,
  open: 0.45,
  shaker: 0.14,
  bass: 1.55,
  keys: 3,
  pluck: 1,
  lead: 2.6,
  bell: 2,
  brass: 1.7,
};
function instrument(ctx: BaseAudioContext, voice: Voice) {
  const rate = 24000,
    buffer = ctx.createBuffer(1, Math.ceil(lengths[voice] * rate), rate),
    out = buffer.getChannelData(0);
  let seed = 173,
    prev = 0,
    lp = 0,
    phase = 0;
  const f =
    voice in tuned
      ? 440 * 2 ** ((tuned[voice as keyof typeof tuned] - 69) / 12)
      : 0;
  const { sin, exp, tanh } = Math;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate,
      w = t * tau * f;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    const high = (noise - prev) * 0.6;
    prev = noise;
    lp += 0.32 * (noise - lp);
    let v = 0;
    switch (voice) {
      case "kick":
        v =
          tanh(
            1.6 *
              sin(
                tau *
                  (53 * t +
                    2.5 * (1 - exp(-52 * t)) +
                    0.39 * (1 - exp(-350 * t))),
              ),
          ) *
            exp(-11 * t) +
          0.19 * noise * exp(-410 * t);
        break;
      case "snare":
        v =
          (0.68 * sin(tau * (183 * t + 0.6 * (1 - exp(-70 * t)))) +
            0.24 * sin(tau * 336 * t)) *
            exp(-27 * t) +
          (0.52 * noise + 0.55 * lp) * exp(-17 * t) +
          0.25 * high * exp(-55 * t);
        break;
      case "rim":
        v =
          (0.52 * sin(tau * 478 * t) +
            0.34 * sin(tau * 850 * t) +
            0.21 * sin(tau * 1717 * t)) *
            exp(-52 * t) +
          noise * 0.38 * exp(-104 * t);
        break;
      case "hat":
      case "open":
        v =
          (high +
            0.15 * sin(39200 * t) * sin(8210 * t) +
            0.1 * sin(51200 * t)) *
          exp(-(voice === "hat" ? 63 : 11) * t);
        break;
      case "shaker":
        v = high * Math.min(1, t * 53) * exp(-30 * t);
        break;
      case "bass":
        phase = w + 0.23 * (1 - exp(-140 * t));
        v =
          tanh(
            1.3 * sin(phase) +
              0.54 * sin(2 * phase) * exp(-2 * t) +
              (0.34 * sin(phase * 3) +
                0.21 * sin(phase * 4) +
                0.18 * sin(phase * 6)) *
                exp(-7 * t),
          ) *
            exp(-1.95 * t) +
          0.19 * lp * exp(-103 * t);
        break;
      case "keys":
        v =
          (0.72 * sin(w + (0.26 + 0.85 * exp(-9 * t)) * sin(2.006 * w)) +
            0.21 * sin(w * 0.997) +
            0.13 * sin(w * 4.012) * exp(-5 * t)) *
          exp(-1.44 * t) *
          (0.93 + 0.07 * sin(29 * t));
        break;
      case "pluck":
        v =
          (0.52 * sin(w) +
            0.31 * sin(2 * w + 0.22) +
            0.26 * sin(3.004 * w) +
            0.16 * sin(5.01 * w) * exp(-20 * t) +
            0.28 * high * exp(-100 * t)) *
          exp(-5.6 * t);
        break;
      case "lead":
        phase =
          w -
          0.58 * (1 - exp(-90 * t)) +
          0.17 * sin(33 * t) * Math.min(1, t * 4);
        v =
          (0.66 * sin(phase) +
            0.22 * sin(2 * phase + 0.34) +
            0.12 * sin(3 * phase) +
            0.05 * sin(4 * phase) +
            0.11 * sin(0.998 * phase)) *
          (1 - exp(-95 * t)) *
          exp(-0.85 * t);
        break;
      case "brass": {
        const swell = 1 - exp(-48 * t);
        phase = w - 1.9 * (1 - exp(-88 * t)) + 0.105 * sin(31 * t);
        const bite = swell * exp(-4 * t);
        v =
          (0.47 * sin(phase) +
            0.29 * sin(phase * 1.006) +
            0.3 * sin(2 * phase) +
            bite *
              (0.32 * sin(3 * phase) +
                0.24 * sin(4 * phase) +
                0.21 * sin(5 * phase) +
                0.13 * sin(7 * phase))) *
          swell *
          exp(-1.34 * t);
        break;
      }
      case "bell":
        v =
          (0.7 * sin(w) +
            0.23 * sin(3.97 * w) * exp(-6 * t) +
            0.12 * sin(8.14 * w) * exp(-12 * t)) *
          exp(-3.1 * t);
        break;
    }
    out[i] = v * Math.min(1, i / (f ? 65 : 6), (out.length - i) / 500);
  }
  return buffer;
}
export type Room = "lobby" | "table" | "break" | "boss";
type Chord = [number, number, number, number, number];
// Bass, then four-note right hand voicings. Relative pitches are in MIDI semitones.
const dm: Chord = [38, 53, 57, 60, 64],
  g: Chord = [43, 53, 57, 59, 64],
  c: Chord = [36, 52, 55, 59, 62],
  a: Chord = [45, 55, 58, 61, 65],
  bb: Chord = [34, 53, 57, 60, 62],
  em: Chord = [40, 55, 59, 62, 66],
  am: Chord = [33, 52, 55, 59, 60],
  f: Chord = [41, 52, 57, 60, 67],
  gm: Chord = [43, 53, 57, 58, 62],
  eb: Chord = [39, 55, 58, 62, 65];
const club = [dm, g, c, a, dm, g, em, a, bb, c, am, dm, gm, f, em, a];
const velvet = [f, em, dm, g, c, am, gm, c];
const duel = [dm, dm, eb, a, dm, bb, gm, a, dm, gm, eb, a, bb, gm, eb, a];
// A phrase leaves room for its answer. Each entry is sixteenth, pitch, length.
type Line = [number, number, number][];
const hook: Line[] = [
  [
    [2, 69, 1.5],
    [5, 72, 1],
    [6, 74, 4],
    [12, 76, 1],
    [14, 72, 2],
  ],
  [
    [1, 71, 2],
    [4, 69, 1],
    [6, 67, 3],
    [12, 64, 2],
  ],
  [
    [0, 64, 1.5],
    [3, 67, 2],
    [6, 71, 1],
    [7, 72, 4],
    [13, 67, 1],
  ],
  [
    [2, 65, 2],
    [5, 64, 1],
    [6, 61, 3],
    [14, 64, 1],
    [15, 67, 0.8],
  ],
  [
    [0, 69, 3],
    [6, 72, 1],
    [8, 74, 2],
    [11, 77, 1.6],
    [14, 76, 1],
  ],
  [
    [0, 74, 3],
    [5, 71, 1],
    [7, 69, 4],
  ],
  [
    [3, 67, 2],
    [6, 71, 2],
    [9, 74, 4],
  ],
  [
    [1, 73, 1],
    [3, 76, 1],
    [5, 73, 1],
    [6, 69, 4],
  ],
  [
    [2, 65, 2],
    [6, 69, 1],
    [8, 72, 3],
    [13, 74, 2],
  ],
  [
    [1, 76, 2],
    [4, 74, 1],
    [6, 72, 3],
    [10, 67, 2],
  ],
  [
    [0, 64, 2],
    [3, 67, 1],
    [5, 69, 4],
  ],
  [
    [6, 65, 1],
    [8, 69, 1],
    [10, 72, 2],
    [13, 76, 2],
  ],
  [
    [0, 74, 3],
    [6, 70, 2],
    [10, 69, 1],
    [11, 67, 3],
  ],
  [
    [2, 65, 2],
    [6, 64, 4],
  ],
  [
    [2, 62, 1],
    [4, 64, 1],
    [6, 67, 2],
    [10, 71, 2],
    [13, 74, 1],
  ],
  [
    [0, 73, 4],
    [6, 70, 1],
    [8, 69, 4],
  ],
];
const chase: Line[] = [
  [
    [0, 62, 2],
    [3, 65, 1],
    [6, 69, 1.5],
    [10, 72, 1],
    [11, 74, 3],
  ],
  [
    [2, 77, 1],
    [4, 76, 1],
    [6, 74, 3],
    [12, 69, 1],
  ],
  [
    [0, 70, 2],
    [3, 67, 2],
    [6, 63, 3],
    [11, 67, 1],
    [14, 70, 1],
  ],
  [
    [0, 69, 2],
    [3, 65, 1],
    [6, 64, 3],
    [10, 61, 1],
    [14, 64, 1],
  ],
];
const answers: Line[] = [
  [
    [0, 62, 2],
    [3, 65, 1],
    [6, 69, 1],
    [9, 72, 2],
    [12, 74, 2],
  ],
  [
    [1, 70, 1],
    [3, 69, 2],
    [6, 65, 2],
    [12, 62, 2],
  ],
  [
    [0, 67, 2],
    [4, 70, 1],
    [6, 74, 3],
    [10, 72, 1],
    [11, 70, 1],
  ],
  [
    [0, 69, 3],
    [6, 64, 1],
    [9, 61, 1],
    [12, 57, 2],
  ],
];
export class Band {
  private bank = new Map<Voice, AudioBuffer>();
  private input: GainNode;
  private echo: DelayNode;
  private master: GainNode;
  private dip: GainNode;
  private gain = 0;
  private room: Room = "lobby";
  private step = 0;
  private nextPhrase: Record<Room, number> = {
    lobby: 0,
    table: 0,
    break: 0,
    boss: 0,
  };
  private next = 0;
  private chord = dm;
  private shift = 0;
  constructor(private ctx: BaseAudioContext) {
    this.input = ctx.createGain();
    this.master = ctx.createGain();
    this.dip = ctx.createGain();
    this.master.gain.value = 0;
    this.input.connect(this.dip).connect(this.master).connect(ctx.destination);
    this.echo = ctx.createDelay();
    this.echo.delayTime.value = 0.315;
    const dark = ctx.createBiquadFilter();
    dark.frequency.value = 2600;
    const wet = ctx.createGain();
    wet.gain.value = 0.21;
    this.echo.connect(dark).connect(wet).connect(this.input);
    wet.connect(this.echo);
    // Early room reflections, kept short so transients stay distinct.
    for (const [delay, pan] of [
      [0.019, -0.65],
      [0.033, 0.65],
      [0.057, -0.25],
    ]) {
      const tap = ctx.createDelay(0.1),
        stereo = ctx.createStereoPanner(),
        level = ctx.createGain();
      tap.delayTime.value = delay;
      stereo.pan.value = pan;
      level.gain.value = 0.081;
      this.input.connect(tap).connect(stereo).connect(level).connect(this.dip);
    }
  }
  volume(value: number) {
    this.gain = value;
    this.master.gain.setTargetAtTime(value * 0.8, this.ctx.currentTime, 0.018);
  }
  duck() {
    const t = this.ctx.currentTime;
    this.dip.gain.cancelScheduledValues(t);
    this.dip.gain.setTargetAtTime(0.52, t, 0.009);
    this.dip.gain.setTargetAtTime(1, t + 0.12, 0.17);
  }
  // A short response in the current harmony, also used by the SFX bus.
  reward(n: number) {
    return [
      this.chord[2],
      this.chord[3],
      this.chord[4],
      this.chord[1] + 12,
    ].map((x) => x + this.shift + 12 + (n > 1 ? 12 : 0));
  }
  private play(
    v: Voice,
    t: number,
    vol: number,
    note = 0,
    len = 0,
    pan = 0,
    send = false,
  ) {
    const ctx = this.ctx;
    if (!this.bank.has(v)) this.bank.set(v, instrument(ctx, v));
    const sound = ctx.createBufferSource(),
      g = ctx.createGain();
    sound.buffer = this.bank.get(v)!;
    if (v in tuned)
      sound.playbackRate.value =
        2 ** ((note + this.shift - tuned[v as keyof typeof tuned]) / 12);
    g.gain.value = vol;
    if (len) {
      g.gain.setValueAtTime(vol, t + len);
      g.gain.exponentialRampToValueAtTime(0.00001, t + len + 0.14);
    }
    sound.connect(g);
    let out: AudioNode = g;
    if (pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      out = g.connect(p);
    }
    out.connect(this.input);
    if (send) out.connect(this.echo);
    sound.start(t);
    if (len) sound.stop(t + len + 0.15);
  }
  schedule(until: number, room: Room, boss: number, streak: number) {
    if (!this.gain) {
      this.next = 0;
      return;
    }
    if (this.next < this.ctx.currentTime)
      this.next = this.ctx.currentTime + 0.012;
    while (this.next < until) {
      const i = this.step % 16;
      if (!i && room !== this.room) {
        // Return from the shop on a new phrase, not the same opening riff.
        this.nextPhrase[this.room] = Math.ceil(this.step / 64) * 64;
        this.room = room;
        this.step = this.nextPhrase[room] % 512;
      }
      const bar = Math.floor(this.step / 16),
        fight = this.room === "boss",
        shop = this.room === "break",
        lobby = this.room === "lobby";
      const bpm = fight ? 112 : shop ? 88 : lobby ? 92 : 96;
      const unit = 15 / bpm,
        t = this.next + (i % 2 ? unit * (fight ? 0.05 : 0.14) : 0);
      const chords = fight ? duel : shop ? velvet : club;
      const k = bar % chords.length;
      if (!i) {
        this.chord = chords[k];
        this.shift = fight
          ? [0, 3, -2, 2, -1, 4, 1, 5][Math.max(0, boss) % 8]
          : 0;
      }
      const [root, ...keys] = this.chord,
        nextRoot = chords[(k + 1) % chords.length][0];
      const fill = bar % 4 === 3,
        hot = fight || (this.room === "table" && streak > 0),
        drop = bar % 16 === 15 && i >= 8;
      if (!drop) {
        const kicks = shop
          ? [0, 6, 8, 14]
          : fight
            ? [0, 3, 6, 8, 10, 14]
            : bar % 2
              ? [0, 6, 10, 13]
              : [0, 3, 7, 10];
        if (kicks.includes(i))
          this.play("kick", t, (i === 0 ? 0.32 : 0.245) * (shop ? 0.68 : 1));
        if (shop ? [3, 6, 12].includes(i) : i === 4 || i === 12)
          this.play(
            shop || lobby ? "rim" : "snare",
            t + 0.012,
            shop ? 0.13 : lobby ? 0.21 : 0.25,
          );
        if ((hot && i === 7) || (i === 15 && bar % 2))
          this.play("snare", t, 0.056);
        if (!(i % 2))
          this.play(
            i === 14 && bar % 2 ? "open" : "hat",
            t,
            i % 4 ? 0.085 : 0.046,
            0,
            0,
            0.32,
          );
        if ((shop || hot || bar % 4 === 2) && i % 2)
          this.play("shaker", t, i % 4 === 3 ? 0.07 : 0.042, 0, 0, -0.43);
        if (fill && !shop && i >= 13)
          this.play(i === 14 ? "rim" : "snare", t, 0.07 + 0.034 * (i - 13));
      }
      if (streak >= 2 && !shop && !lobby && [3, 11].includes(i) && !drop)
        this.play(
          "bell",
          t,
          0.067,
          keys[i === 3 ? 2 : 3] + 12,
          unit * 1.4,
          0.3,
          true,
        );
      const bass = shop
        ? [
            [0, 0, 5],
            [6, 7, 1],
            [8, 7, 5],
            [14, 0, 1],
          ]
        : fight
          ? [
              [0, 0, 2],
              [3, 12, 1],
              [6, 0, 1],
              [8, 0, 2],
              [11, 7, 1],
              [14, 12, 1],
            ]
          : bar % 2
            ? [
                [0, 0, 4],
                [6, 7, 1],
                [8, 12, 1],
                [10, 0, 2],
                [13, 7, 1],
              ]
            : [
                [0, 0, 2],
                [3, 12, 1],
                [6, 7, 1],
                [7, 0, 3],
                [10, 0, 1],
                [13, 12, 1],
              ];
      for (const [pos, offset, d] of bass)
        if (i === pos && !drop)
          this.play(
            "bass",
            t + 0.006,
            offset ? 0.21 : 0.29,
            root + offset,
            d * unit * 0.86,
          );
      if (i === 15 && !shop)
        this.play("bass", t, 0.165, nextRoot - 1, unit * 0.63);
      if (
        (shop
          ? [0, 3, 7, 10, 14]
          : fight
            ? [0, 6, 11]
            : bar % 2
              ? [0, 7, 10]
              : [0, 6, 11]
        ).includes(i) &&
        !drop
      )
        keys.forEach((note, j) =>
          this.play(
            "keys",
            t + j * 0.008,
            (i ? 0.058 : 0.085) * (fight ? 0.84 : 1),
            note,
            (i === 0 ? 4 : i === 6 ? 1.1 : 2) * unit,
            -0.28 + j * 0.12,
          ),
        );
      if ((hot || shop || bar % 8 >= 4) && [2, 5, 9, 14].includes(i) && !drop) {
        this.play(
          "pluck",
          t,
          0.095,
          keys[(i + bar) % 4] + 12,
          unit * 0.62,
          0.4,
        );
      }
      const line = fight
        ? (bar % 8 < 4 ? chase : answers)[bar % 4]
        : hook[bar % 16];
      if (shop) {
        if (bar % 2 === 0 && [2, 6, 9, 12].includes(i))
          this.play(
            "bell",
            t,
            0.088,
            keys[(i >> 1) % 4] + 12,
            0.26,
            -0.24,
            true,
          );
      } else if (fight || bar % 32 < 16 || bar % 4 === 0 || bar % 4 === 3) {
        for (const [pos, n, d] of line)
          if (pos === i) {
            const voice = fight
              ? "brass"
              : lobby || bar % 32 >= 16
                ? "bell"
                : bar % 8 >= 4
                  ? "pluck"
                  : "lead";
            this.play(
              voice,
              t + 0.013,
              voice === "lead" ? 0.113 : 0.144,
              n,
              unit * d * 0.91,
              -0.18,
              true,
            );
            if (fight && bar % 8 >= 4)
              this.play(
                "brass",
                t + 0.028,
                0.083,
                n - 12,
                unit * d * 0.78,
                0.32,
              );
          }
      }
      this.step++;
      this.next += unit;
    }
  }
}
