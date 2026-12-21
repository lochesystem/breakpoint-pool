import { Band, type Room } from "./band";
export class Sound {
  ctx?: AudioContext;
  capture?: MediaStreamAudioDestinationNode;
  private band?: Band;
  private level = 0.34;
  fx = 0.7;
  room: Room = "lobby";
  boss = -1;
  heat = 0;
  set music(value: number) {
    this.level = value;
    this.band?.volume(value);
  }
  cueStrike(speed: number, x: number) {
    this.band?.duck();
    this.hit(speed, x);
  }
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
      this.band = new Band(this.ctx);
      this.band.volume(this.level);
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
  ) {
    let ctx = this.ctx;
    if (!ctx || !vol || !this.fx) return;
    let t = time || ctx.currentTime,
      o = ctx.createOscillator(),
      g = ctx.createGain(),
      p = ctx.createStereoPanner();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(end, t + len);
    g.gain.setValueAtTime(0.00001, t);
    g.gain.exponentialRampToValueAtTime(
      Math.max(0.00001, vol * this.fx),
      t + 0.001,
    );
    g.gain.exponentialRampToValueAtTime(0.00001, t + len);
    p.pan.value = Math.max(-1, Math.min(1, pan));
    o.connect(g).connect(p).connect(ctx.destination);
    if(this.capture)p.connect(this.capture);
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
  pot(n: number, x: number, scratch: boolean) {
    const t = this.ctx?.currentTime || 0;
    this.band?.duck();
    this.tone(235, 0.28, 0.25, "triangle", x, 0, 56);
    if (scratch) {
      this.tone(196, 0.12, 0.39, "triangle", x, t + 0.035, 82);
      return;
    }
    this.band
      ?.reward(n)
      .slice(0, n > 1 ? 4 : 3)
      .forEach((note, i) =>
        this.tone(
          440 * 2 ** ((note - 69) / 12),
          0.114,
          0.64,
          "sine",
          x,
          t + 0.055 * i,
        ),
      );
  }
  tick() {
    const c = this.ctx;
    if (!c || c.state !== "running" || document.hidden) return;
    this.band?.schedule(c.currentTime + 0.18, this.room, this.boss, this.heat);
  }
}
