// The atlas uses violet as the separation ink for fur. Map just that ink to
// a tonal ramp, preserving the original halftone, outlines and warm rim light.
export const coats = [
  "#191625",
  "#ffe4b5",
  "#ff962e",
  "#b95129",
  "#899498",
  "#663420",
];
export type Profile = {
  dog: boolean;
  coat: number;
  face: number;
  accessory: number;
  name: string;
  pins: number[];
};
export function readProfile(value: unknown): Profile | null {
  if (!value || typeof value !== "object") return null;
  const p = value as Profile;
  if (
    typeof p.name !== "string" ||
    !p.name.trim() ||
    typeof p.dog !== "boolean"
  )
    return null;
  const index = (i: number, n: number) =>
    Number.isInteger(i) && i >= 0 && i < n ? i : 0;
  return {
    dog: p.dog,
    name: p.name.trim().slice(0, 14),
    coat: index(p.coat, coats.length),
    face: index(p.face, 3),
    accessory: index(p.accessory, 4),
    pins: Array.isArray(p.pins)
      ? Array.from(new Set(p.pins))
          .filter((i) => Number.isInteger(i) && i >= 0)
          .slice(0, 3)
      : [],
  };
}
let sheet: Promise<HTMLImageElement> | undefined;
function portraits() {
  return (sheet ??= new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => {
      sheet = undefined;
      reject(new Error("Portraits unavailable"));
    };
    image.src = "./players.webp";
  }));
}
function ornament(c: CanvasRenderingContext2D, p: Profile) {
  const ink = "#120f1e",
    gold = "#ffb61a",
    light = "#fff1b6";
  const fill = (s: string, color: string, outline = 0) => {
    const path = new Path2D(s);
    if (outline) {
      c.strokeStyle = ink;
      c.lineWidth = outline;
      c.stroke(path);
    }
    c.fillStyle = color;
    c.fill(path);
  };
  c.lineJoin = "round";
  c.lineCap = "round";
  if (p.accessory === 0) {
    c.translate(p.dog ? 137 : 153, p.dog ? 296 : 147);
    c.rotate(-0.28);
    for (const [color, width] of [
      [ink, 16],
      [gold, 9],
      [light, 3],
    ] as const) {
      c.beginPath();
      c.ellipse(0, 0, 16, 21, 0, -1.4, 4.25);
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
      c.translate(-1, -1);
    }
  } else if (p.accessory === 1) {
    c.translate(p.dog ? 270 : 296, p.dog ? 56 : 110);
    c.rotate(p.dog ? -0.18 : 0.24);
    fill("M-121 14 L-64 -29 L-41 -28 L-101 16Z", gold, 7);
    fill("M-12 -8Q8 -23 27 -8L25 -1Q5 -9 -12 2Z", gold, 7);
    for (let i = 0; i < 2; i++) {
      c.save();
      c.translate(i ? 56 : -45, 0);
      c.scale(i ? 0.78 : 1, 1);
      c.beginPath();
      c.ellipse(0, 0, 45, 31, -0.16, 0, Math.PI * 2);
      c.strokeStyle = ink;
      c.lineWidth = 16;
      c.stroke();
      c.lineWidth = 8;
      c.strokeStyle = gold;
      c.stroke();
      c.fillStyle = ink;
      c.fill();
      fill("M-35 -5Q-19 -30 15 -26L-17 6Z M-8 10L23 -22L31 -17Z", light);
      c.restore();
    }
  } else if (p.accessory === 2) {
    c.translate(p.dog ? 261 : 293, p.dog ? 44 : 85);
    c.rotate(-0.13);
    fill("M-50 -30L-19 -9L0 -39L21 -9L49 -30L37 13L-39 13Z", gold, 10);
    fill("M-34 5H34V10H-34Z M-13 -9L0 -30L-4 -4Z", light);
    fill("M0 -18L9 -6L0 3L-9 -6Z", "#da302b", 4);
  }
}
const versions = new WeakMap<HTMLCanvasElement, number>();
export async function paintPortrait(
  canvas: HTMLCanvasElement,
  p: Profile,
  thumbnail = false,
) {
  const version = (versions.get(canvas) ?? 0) + 1;
  versions.set(canvas, version);
  const atlas = await portraits();
  if (versions.get(canvas) !== version) return;
  const tile = document.createElement("canvas");
  tile.width = tile.height = 512;
  const c = tile.getContext("2d")!;
  c.drawImage(
    atlas,
    p.face * 512 + 2,
    Number(p.dog) * 512 + 2,
    508,
    508,
    0,
    0,
    512,
    512,
  );
  const image = c.getImageData(0, 0, 512, 512),
    px = image.data;
  const color = parseInt(coats[p.coat].slice(1), 16);
  const rgb = [color >> 16, (color >> 8) & 255, color & 255];
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i],
      g = px[i + 1],
      b = px[i + 2];
    const violet = Math.min(r - g, b - g);
    if (violet < 3 || r - b > 85) continue;
    const amount =
      Math.min(1, (violet - 3) / 17) *
      Math.max(0, Math.min(1, (85 - r + b) / 38));
    const value = Math.max(0, (r + b - 32) / 280);
    for (let j = 0; j < 3; j++) {
      const tone = 12 + rgb[j] * value * 0.94 + Math.max(0, g - 80) * 0.68;
      px[i + j] += amount * (tone - px[i + j]);
    }
  }
  c.putImageData(image, 0, 0);
  ornament(c, p);
  const size = thumbnail ? 160 : 512;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  if (thumbnail)
    ctx.drawImage(tile, p.dog ? 74 : 95, 0, 360, 360, 0, 0, size, size);
  else ctx.drawImage(tile, 0, 0);
}
