// Original step sequencer and modal synthesis. No streamed audio.
export class Sound {
  ctx?: AudioContext;
  music = 0.34;
  fx = 0.7;
  step = 0;
  boss = -1;
  heat = 0;
  next = 0;
  private rumble?: GainNode;
  private filter?: BiquadFilterNode;
  roll(velocity: number) {
    const ctx = this.ctx;
    if (!ctx || (!velocity && !this.rumble)) return;
    if (!this.rumble) {
      const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      this.filter = ctx.createBiquadFilter();
      this.filter.type = "lowpass";
      this.rumble = ctx.createGain();
      this.rumble.gain.value = 0;
      src.connect(this.filter).connect(this.rumble).connect(ctx.destination);
      src.start();
    }
    this.filter!.frequency.setTargetAtTime(
      105 + Math.min(velocity, 6) * 47,
      ctx.currentTime,
      0.04,
    );
    this.rumble.gain.setTargetAtTime(
      Math.min(0.185, velocity * 0.05) * this.fx,
      ctx.currentTime,
      0.045,
    );
  }
  start() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.next = this.ctx.currentTime;
      setInterval(() => this.tick(), 60);
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
  }
  tone(
    freq: number,
    vol: number,
    len: number,
    type: OscillatorType = "sine",
    pan = 0,
    time = 0,
    end = freq,
    music = false,
  ) {
    let ctx = this.ctx;
    if (!ctx || !vol) return;
    let t = time || ctx.currentTime,
      o = ctx.createOscillator(),
      g = ctx.createGain(),
      p = ctx.createStereoPanner();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(end, t + len);
    g.gain.setValueAtTime(0.00001, t);
    g.gain.exponentialRampToValueAtTime(
      Math.max(0.00001, vol * (music ? this.music : this.fx)),
      t + (music ? 0.009 : 0.001),
    );
    g.gain.exponentialRampToValueAtTime(0.00001, t + len);
    p.pan.value = Math.max(-1, Math.min(1, pan));
    o.connect(g).connect(p).connect(ctx.destination);
    o.start(t);
    o.stop(t + len + 0.01);
  }
  hit(speed: number, x: number, rail = false, material = 0) {
    let v = Math.min(0.26, 0.055 * speed),
      f = (rail ? 185 : 940) + Math.min(6, speed) * 44;
    if (material && !rail)
      this.tone(
        [0, 1740, 2700, 1290, 770, 410, 2120, 350, 1650, 980, 2980][material] ||
          1600,
        v * 0.45,
        0.37,
        "sine",
        x,
      );
    this.tone(f, v, 0.064, "triangle", x, 0, f * 0.42);
    this.tone(f * 2.33, v * 0.52, 0.029, "sine", x);
    this.tone(128, v, 0.09, "sine", x, 0, 72);
  }
  pot(n: number, x: number) {
    let t = this.ctx?.currentTime || 0;
    this.tone(235, 0.28, 0.25, "triangle", x, 0, 56);
    [0, 7, 12].forEach((k, i) =>
      this.tone(
        330 * 2 ** ((k + n * 2) / 12),
        0.13,
        0.55,
        "sine",
        x,
        t + 0.055 * i,
      ),
    );
  }
  tick() {
    let c = this.ctx;
    if (!c || c.state !== "running" || document.hidden) return;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.01;
    while (this.next < c.currentTime + 0.16) {
      let s = this.step++,
        i = s % 16,
        root =
          [45, 41, 48, 43][Math.floor(s / 16) % 4] +
          (this.boss < 0 ? 0 : [-2, 2, 3, -4, 1, -5, -1, 5][this.boss]);
      let t = this.next,
        play = (
          k: number,
          v: number,
          d: number,
          w: OscillatorType = "sine",
          p = 0,
        ) =>
          this.tone(
            440 * 2 ** ((root + k - 69) / 12),
            v,
            d,
            w,
            p,
            t,
            440 * 2 ** ((root + k - 69) / 12),
            true,
          );
      if (i % 4 === 0 || i === 11)
        this.tone(113, 0.26, 0.29, "sine", 0, t, 38, true);
      if ([0, 3, 6, 10, 12, 14].includes(i))
        play(i === 6 ? 7 : 0, 0.21, 0.45, "triangle");
      if (!i || i === 9)
        for (let k of [12, 19, 22, 26])
          play(k, 0.043, 1.7, "sine", (k % 3) * 0.35 - 0.35);
      if (i % 4 === 2)
        this.tone(5400, 0.022, 0.046, "triangle", 0.3, t, 1700, true);
      if ([2, 5, 11, 15].includes(i) || (this.heat && i % 2 === 1))
        play(
          [24, 31, 34, 36, 38, 31, 27, 22][(s + Math.floor(s / 16)) % 8],
          0.054,
          0.48,
          "sine",
          -0.24,
        );
      this.next += this.boss < 0 ? 0.176 : 0.149;
    }
  }
}
