import { originBall } from "./founder";
// The trophy total unlocks finishes independently of the cue, table and crest.
export const whites = [
  { name: "Clássica", en: "Classic", goal: 0 },
  { name: "Marfim", en: "Ivory", goal: 0 },
  { name: "Mistral", en: "Mistral", goal: 0 },
  { name: "Sakura", en: "Sakura", goal: 1 },
  { name: "Órbita", en: "Orbit", goal: 3 },
  { name: "Circuito", en: "Circuit", goal: 6 },
  { name: "Prismática", en: "Prismatic", goal: 12 },
  { name: "Supernova", en: "Supernova", goal: 30, orbit: true },
  { name: "Origin", en: "Origin", goal: 0, founder: true },
];
export function available(
  id: number,
  earned: number,
  orbit = 0,
  founder = false,
) {
  if (id === originBall) return founder;
  return (
    Number.isInteger(id) &&
    !!whites[id] &&
    (whites[id].orbit ? orbit : earned) >= whites[id].goal
  );
}

// Longitude wraps at 512. Repeat the motifs at both edges to hide the seam.
export function paintWhite(c: CanvasRenderingContext2D, id: number) {
  const tau = 2 * Math.PI;
  c.fillStyle = [
    "#fffbed",
    "#fff8e3",
    "#efffff",
    "#fff2f4",
    "#fff9ea",
    "#eef4ff",
    "#fffaff",
    "#fff4e8",
    "#fffbe8",
  ][id];
  c.fillRect(0, 0, 512, 256);
  const dot = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  };
  const wave = (
    cycles: number,
    amp: number,
    phase: number,
    offset: number,
    w: number,
    color: string | CanvasGradient,
  ) => {
    c.lineWidth = w;
    c.strokeStyle = color;
    c.beginPath();
    for (let x = 0; x <= 512; x++)
      c.lineTo(
        x,
        128 + offset + amp * Math.sin(((tau * x) / 512) * cycles + phase),
      );
    c.stroke();
  };
  if (id === 0) {
    for (let x = 0; x <= 512; x += 128) dot(x, 128, 7, "#c21525");
    c.fillRect(0, 0, 512, 7);
    c.fillRect(0, 249, 512, 7);
  } else if (id === 2) {
    wave(2, 43, 0, 0, 19, "#095a85");
    wave(2, 43, 0, 0, 11, "#1ad4c1");
    wave(2, 43, 0, 22, 5, "#058998");
    for (let x = 64; x < 512; x += 128) dot(x, 128, 6, "#0c6680");
  } else if (id === 3) {
    wave(2, 38, 0, 0, 3, "#a94262");
    for (let x = 0; x <= 512; x += 64) {
      const y = 128 + 38 * Math.sin((tau * x) / 256);
      c.save();
      c.translate(x, y);
      c.scale(x % 128 ? 0.88 : 1.2, x % 128 ? 0.72 : 1.2);
      for (let j = 0; j < 5; j++) {
        c.rotate(tau / 5);
        c.fillStyle = j % 2 ? "#f25384" : "#cb2266";
        c.beginPath();
        c.ellipse(0, -11, 7, 12, 0, 0, tau);
        c.fill();
      }
      dot(0, 0, 5, "#ffd277");
      c.restore();
      dot(x + 13, 256 - y + 34, 4, "#ff83a2");
    }
  } else if (id === 4) {
    for (const phase of [0, Math.PI]) {
      wave(1, 58, phase, 0, 10, "#563413");
      wave(1, 58, phase, 0, 6, "#ffc441");
    }
    for (let x = 0; x <= 512; x += 128) {
      dot(x, 128, 18, "#96530e");
      dot(x, 128, 15, "#ffca58");
      dot(x, 128, 11, "#112349");
      dot(x - 3, 125, 3, "#fffde9");
    }
  } else if (id === 5) {
    for (const side of [-1, 1]) {
      for (const [w, color] of [
        [14, "#242452"],
        [6, "#13dbff"],
      ] as const) {
        c.beginPath();
        c.lineWidth = w;
        c.strokeStyle = color;
        for (let x = -64; x <= 512; x += 128) {
          c.lineTo(x, 128 + side * 46);
          c.lineTo(x + 25, 128 + side * 46);
          c.lineTo(x + 50, 128 + side * 21);
          c.lineTo(x + 78, 128 + side * 21);
          c.lineTo(x + 103, 128 + side * 46);
        }
        c.stroke();
      }
      for (let x = 0; x <= 512; x += 128) {
        dot(x, 128 + side * 21, 11, "#242452");
        dot(x, 128 + side * 21, 6, "#55f5ff");
      }
    }
  } else if (id === originBall) {
    for (const sign of [-1, 1]) {
      wave(2, 34, (sign * Math.PI) / 2, 0, 12, "#b77a19");
      wave(2, 34, (sign * Math.PI) / 2, 0, 6, "#ffdf75");
    }
    for (let x = 0; x <= 512; x += 128) {
      dot(x, 128, 32, "#c38b28");
      dot(x, 128, 28, "#062338");
      dot(x, 128, 23, "#19cca9");
      dot(x, 128, 18, "#083648");
      c.save();
      c.translate(x, 128);
      c.fillStyle = "#fff6c6";
      c.fill(new Path2D("M0 -27 5 -5 21 0 5 5 0 27 -5 5 -21 0 -5 -5Z"));
      c.restore();
    }
  } else if (id === 7) {
    wave(2, 28, 0, 0, 44, "#271560");
    wave(2, 28, 0, 0, 29, "#912ce6");
    wave(2, 28, 0, 0, 13, "#ff667f");
    for (let x = 0; x <= 512; x += 128) {
      dot(x, 128, 33, "#3b197a");
      dot(x, 128, 27, "#ff9c38");
      c.save();
      c.translate(x, 128);
      c.fillStyle = "#fffbd1";
      c.fill(
        new Path2D("M0 -62 L9 -10 L45 0 L9 10 L0 62 L-9 10 L-45 0 L-9 -10Z"),
      );
      c.restore();
    }
  } else if (id === 6) {
    const spectrum = c.createLinearGradient(0, 0, 512, 0);
    [
      "#ee3374",
      "#fe962b",
      "#11ba97",
      "#029bff",
      "#a42bd6",
      "#ee3374",
      "#fe962b",
      "#11ba97",
      "#029bff",
      "#a42bd6",
      "#ee3374",
    ].forEach((color, i) => spectrum.addColorStop(i / 10, color));
    wave(2, 38, 0, 0, 26, spectrum);
    wave(2, 38, 0, -2, 3, "#ffffff99");
    wave(2, 38, 0, 24, 5, "#d99725");
    for (let x = 0; x <= 512; x += 64) {
      const y = x % 128 === 0 ? 76 : 128;
      c.fillStyle = "#aa5f03";
      c.fill(new Path2D(`M${x} ${y - 14}l9 14 -9 14 -9 -14Z`));
    }
  }
}

// Project the same map onto a sphere for the rack and the spin selector.
const thumbs = new Map<string, string>();
export function whiteIcon(id: number, control = false) {
  const key = id + "-" + control;
  if (!thumbs.has(key)) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const c = canvas.getContext("2d")!;
    paintWhite(c, id);
    const pixels = c.getImageData(0, 0, 512, 256).data;
    const size = 192;
    canvas.width = canvas.height = size;
    const img = c.createImageData(size, size);
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const x = (i + 0.5) / 96 - 1,
          y = (j + 0.5) / 96 - 1,
          z2 = 1 - x * x - y * y;
        if (z2 <= 0) continue;
        const z = Math.sqrt(z2),
          v = Math.floor(128 + (256 * Math.asin(y)) / Math.PI),
          u = Math.floor(256 + (512 * Math.atan2(x, z)) / (2 * Math.PI));
        const src = (v * 512 + u) * 4,
          dst = (j * size + i) * 4;
        const light = Math.min(1.02, 0.54 + 0.52 * z - 0.17 * x - 0.24 * y),
          shine = 125 * Math.exp(-45 * ((x + 0.35) ** 2 + (y + 0.48) ** 2));
        for (let k = 0; k < 3; k++)
          img.data[dst + k] =
            ((control ? 0.65 : 1) * pixels[src + k] +
              (control ? 0.35 : 0) * 255) *
              light +
            shine;
        img.data[dst + 3] = 255;
      }
    c.putImageData(img, 0, 0);
    thumbs.set(key, canvas.toDataURL());
  }
  return thumbs.get(key)!;
}
