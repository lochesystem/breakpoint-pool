import type { Sound } from "./audio";
// Four-bar chip melody with a second answer phrase and a descending bass.
export function chip(sound: Sound, music: number, zone: () => number) {
  const ctx = sound.ctx;
  if (!ctx || !music) return () => {};
  let next = ctx.currentTime,
    step = 0;
  const bus = ctx.createGain();
  bus.gain.value = music / 100;
  bus.connect(ctx.destination);
  function note(
    pitch: number,
    len: number,
    gain: number,
    type: OscillatorType,
  ) {
    const o = ctx!.createOscillator(),
      g = ctx!.createGain();
    o.type = type;
    o.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    g.gain.setValueAtTime(0, next);
    g.gain.linearRampToValueAtTime(gain, next + 0.006);
    g.gain.setValueAtTime(gain * 0.7, next + len * 0.65);
    g.gain.linearRampToValueAtTime(0, next + len);
    o.connect(g).connect(bus);
    o.start(next);
    o.stop(next + len);
  }
  const timer = setInterval(() => {
    if (next < ctx.currentTime) next = ctx.currentTime;
    while (next < ctx.currentTime + 0.14) {
      const z = zone(),
        beat = 0.139 - z * 0.004,
        base =
          [45, 41, 48, 43, 45, 41, 43, 40][(step >> 4) % 8] +
          [0, 3, -2, 5, 2, 0][z];
      const n = step % 16;
      const motif =
        step % 128 < 64
          ? [12, 0, 19, 0, 24, 22, 0, 19, 0, 15, 0, 19, 0, 12, 0, 0]
          : [24, 0, 0, 19, 0, 15, 0, 12, 14, 0, 15, 0, 19, 0, 0, 0];
      const major = ![0, 4].includes((step >> 4) % 8);
      if (n % 2 === 0)
        note(base + (n % 8 === 6 ? 7 : 0), beat * 1.8, 0.17, "triangle");
      if (motif[n])
        note(
          base + motif[n] + (major && motif[n] === 15 ? 1 : 0),
          beat * (motif[n + 1] ? 0.75 : 1.65),
          0.043,
          "square",
        );
      if (n % 4 === 3)
        note(base + (n === 7 ? 31 : 24), beat * 0.45, 0.022, "square");
      if (n % 4 === 0) note(n % 8 === 0 ? 34 : 53, 0.07, 0.085, "triangle");
      step++;
      next += beat;
    }
  }, 55);
  return () => {
    clearInterval(timer);
    bus.disconnect();
  };
}
