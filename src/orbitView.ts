import * as T from "three";
import { skin } from "./view";
import { resin, wrap, cueColors } from "./club";
import { type Ball, R } from "./physics";
import { zones, type Stage } from "./orbit";
type Pen = CanvasRenderingContext2D;
const tau = Math.PI * 2;
function disk(
  c: Pen,
  x: number,
  y: number,
  r: number,
  color: string | CanvasGradient,
) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function star(c: Pen, x: number, y: number, r: number, ink: string) {
  c.fillStyle = ink;
  c.fillRect(x - r, y - r / 6, 2 * r, r / 3);
  c.fillRect(x - r / 6, y - r, r / 3, 2 * r);
}
// Pixel-art planet with a split ring, stepped terminator and horizontal cloud bands.
export function planet(c: Pen, x: number, y: number, r: number, z: number) {
  const [, , lit, mid, dark] = zones[z];
  c.save();
  c.translate(x, y);
  c.scale(r / 36, r / 36);
  c.rotate(-0.31);
  function ring(start: number) {
    for (let i = 0; i < 300; i++) {
      const a = start + (i * Math.PI) / 300;
      c.fillStyle = i % 11 === 0 ? "#fff6cf" : lit;
      c.fillRect(
        Math.round(Math.cos(a) * 63),
        Math.round(Math.sin(a) * 12),
        2,
        3,
      );
      c.fillStyle = mid;
      c.fillRect(
        Math.round(Math.cos(a) * 57),
        Math.round(Math.sin(a) * 10),
        2,
        1,
      );
    }
  }
  if (z !== 1 && z !== 4) ring(Math.PI);
  for (let j = -36; j <= 36; j += 2)
    for (let i = -36; i <= 36; i += 2) {
      const d = i * i + j * j;
      if (d > 1296) continue;
      const shine = Math.sqrt(1296 - d) - i * 0.54 - j * 0.65;
      const bands =
        Math.sin(j * 0.5 + Math.sin(i * 0.06)) + 0.6 * Math.sin(j * 0.85);
      c.fillStyle =
        z === 5
          ? d < 950
            ? "#06031a"
            : lit
          : shine < 7
            ? dark
            : shine < 18
              ? mid
              : shine + bands * 6 > 47
                ? "#fff6d7"
                : shine + bands * 6 > 34
                  ? lit
                  : mid;
      if (z === 1) {
        if (j < -29 || j > 31) c.fillStyle = "#ffe4c7";
        else if (
          Math.sin(i * 0.12) + Math.sin(j * 0.18 + Math.cos(i * 0.12)) >
          0.9
        )
          c.fillStyle = shine > 22 ? "#e5603b" : dark;
      }
      if (z === 4)
        c.fillStyle =
          Math.hypot(i - 9, j + 3) < 33
            ? "#0a0826"
            : d > 1100
              ? "#fff59f"
              : lit;
      if (
        z === 0 &&
        ((i + 16) ** 2 + (j + 9) ** 2 < 40 ||
          (i - 8) ** 2 + (j + 19) ** 2 < 20 ||
          (i - 13) ** 2 + (j - 11) ** 2 < 82)
      )
        c.fillStyle = shine > 26 ? mid : dark;
      c.fillRect(i, j, 2.12, 2.12);
    }
  if (z !== 1 && z !== 4) ring(0);
  c.restore();
}
function cloth(s: Stage) {
  const tile = document.createElement("canvas");
  tile.width = 1080;
  tile.height = 1740;
  const c = tile.getContext("2d")!,
    [, , lit, mid, dark] = zones[s.z];
  c.translate(540, 870);
  c.scale(10, 10);
  c.lineJoin = "round";
  const line = new Path2D();
  for (const path of s.paths) {
    line.moveTo(...path[0]);
    for (const p of path.slice(1)) line.lineTo(...p);
    line.closePath();
  }
  const edge = (w: number, col: string) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke(line);
  };
  c.save();
  c.translate(0, 1.5);
  edge(9, "#05071e");
  c.restore();
  edge(9, lit);
  edge(8.35, "#161834");
  edge(7, mid);
  edge(5.4, dark);
  edge(3.6, lit);
  edge(3, mid);
  c.save();
  c.clip(line, "evenodd");
  const felt = c.createRadialGradient(-8, -12, 4, 0, 0, 88);
  felt.addColorStop(0, mid);
  felt.addColorStop(1, dark);
  c.fillStyle = felt;
  c.fillRect(-54, -87, 108, 174);
  c.fillStyle = "#ffffff0b";
  for (let i = -84; i <= 84; i += 6) {
    c.fillRect(-50, i, 100, 0.14);
    c.fillRect(i, -85, 0.14, 170);
  }
  c.strokeStyle = "#ffffff19";
  c.lineWidth = 0.34;
  for (const r of [13, 19, 28]) {
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.stroke();
  }
  c.globalAlpha = 0.16;
  planet(c, 0, 0, 11, s.z);
  c.globalAlpha = 1;
  c.shadowBlur = 30;
  c.shadowColor = "#070721";
  edge(1.6, "#0006");
  c.restore();
  for (const [x, y] of s.holes) {
    const r = s.radius;
    disk(c, x, y, r + 0.92, "#0b0c2d");
    disk(c, x, y, r + 0.48, "#ffe79f");
    disk(c, x, y, r, "#01051a");
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0.54, "#000008");
    g.addColorStop(1, dark);
    disk(c, x, y, r - 0.5, g);
    c.strokeStyle = lit;
    c.lineWidth = 0.43;
    c.beginPath();
    c.arc(x, y, r - 0.65, 0.36, 2.7);
    c.stroke();
  }
  return tile;
}
export class OrbitView {
  canvas = document.createElement("canvas");
  c = this.canvas.getContext("2d")!;
  gl = new T.WebGLRenderer({ alpha: true, antialias: true });
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
  scene = new T.Scene();
  geo = new T.SphereGeometry(R, 32, 20);
  spheres: T.Mesh<T.SphereGeometry, T.ShaderMaterial>[] = [];
  tile?: HTMLCanvasElement;
  w = 0;
  h = 0;
  scale = 1;
  land = false;
  sparks: { x: number; y: number; age: number; color: string }[] = [];
  trail: { x: number; y: number; age: number }[] = [];
  constructor(
    public box: HTMLElement,
    public white: number,
    public cue: number,
    public effects: boolean,
  ) {
    box.append(this.canvas, this.gl.domElement);
    this.gl.domElement.style.pointerEvents = "none";
    this.cam.position.z = 2;
    this.resize();
  }
  resize() {
    const w = (this.w = this.box.clientWidth),
      h = (this.h = this.box.clientHeight),
      dpr = Math.min(devicePixelRatio, 2);
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.c.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.land = w > h;
    this.scale = Math.min(
      w / (this.land ? 174 : 108),
      h / (this.land ? 108 : 174),
    );
    this.gl.setPixelRatio(dpr);
    this.gl.setSize(w, h, false);
    const a = w / (200 * this.scale),
      b = h / (200 * this.scale);
    Object.assign(this.cam, { left: -a, right: a, top: b, bottom: -b });
    this.cam.updateProjectionMatrix();
    this.scene.rotation.z = this.land ? -Math.PI / 2 : 0;
  }
  load(s: Stage, B: Ball[]) {
    this.tile = cloth(s);
    this.trail = [];
    this.sparks = [];
    for (const b of B.slice(this.spheres.length)) {
      const mesh = new T.Mesh(this.geo, resin(skin(b, this.white)));
      this.spheres.push(mesh);
      this.scene.add(mesh);
    }
    for (const m of this.spheres) {
      m.visible = false;
      m.rotation.set(0, 0, 0);
    }
  }
  roll(B: Ball[], d: number) {
    for (const [i, b] of B.entries()) {
      if (b.out) continue;
      const v = Math.hypot(b.vx, b.vy);
      if (v > 0)
        this.spheres[i].rotateOnWorldAxis(
          new T.Vector3(b.vy / v, b.vx / v, 0),
          (v * d) / R,
        );
    }
  }
  draw(
    s: Stage,
    B: Ball[],
    angle: number,
    power: number,
    aim: boolean,
    d: number,
    now: number,
  ) {
    const { c, w, h, scale, land } = this;
    c.clearRect(0, 0, w, h);
    c.save();
    c.translate(w / 2, h / 2);
    if (land) c.rotate(Math.PI / 2);
    c.scale(scale, scale);
    if (s.level === 60) {
      // The event horizon stays within the island, away from playable lanes.
      c.save();
      const glow = c.createRadialGradient(0, 0, 8, 0, 0, 24);
      glow.addColorStop(0, "#ffecab");
      glow.addColorStop(0.22, "#ff724d");
      glow.addColorStop(0.5, "#8e45c48a");
      glow.addColorStop(1, "#7b3ac000");
      disk(c, 0, 0, 24, glow);
      disk(c, 0, 0, 9, "#010115");
      c.rotate(-0.44);
      for (let k = 0; k < 110; k++) {
        const a = k * 2.4 + now * 0.00031 * (1 + (k % 4));
        const r = 13 + (k % 10);
        const x = Math.sin(a) * r,
          y = Math.cos(a) * r * 0.19;
        if (y < 0 && Math.hypot(x, y) < 9) continue;
        c.fillStyle = ["#ff8d5a", "#fff1af", "#f592ff"][k % 3];
        c.fillRect(x, y, 1.4, 0.42);
      }
      c.restore();
    }
    c.drawImage(this.tile!, -54, -87, 108, 174);
    const b = B[0],
      x = b.x * 100,
      y = b.y * 100;
    if (this.effects) {
      if (!b.out && Math.hypot(b.vx, b.vy) > 0.22 && d)
        this.trail.push({ x, y, age: 0 });
      this.trail = this.trail.filter((p) => (p.age += d) < 0.18);
      for (const [i, p] of this.trail.entries()) {
        c.globalAlpha = 0.46 * (1 - p.age / 0.18);
        disk(c, p.x, p.y, 2 * (1 - p.age / 0.18), cueColors[this.cue]);
        if (this.cue === 14 && i % 2 === 0)
          star(c, p.x, p.y + Math.sin(i) * 3, 2, "#46ffdf");
        if (this.cue === 13 && i % 2 === 0)
          star(c, p.x, p.y + Math.sin(i) * 3, 1.8, "#fff8bf");
      }
      this.sparks = this.sparks.filter((p) => (p.age += d) < 0.55);
      for (const p of this.sparks) {
        c.globalAlpha = 1 - p.age / 0.55;
        for (let i = 0; i < 12; i++)
          star(
            c,
            p.x + Math.sin(i * 2.4) * p.age * 26,
            p.y + Math.cos(i * 2.4) * p.age * 26,
            1.1,
            i % 2 ? p.color : "#fff4bb",
          );
      }
      c.globalAlpha = 1;
    }
    if (aim) {
      // Stop at first contact. The target's path stays hidden.
      const dx = Math.cos(angle),
        dy = Math.sin(angle);
      let l = 3;
      for (; l < 180; l += 0.42) {
        const u = x + dx * l,
          v = y + dy * l;
        if (
          !s.valid([u, v], 100 * R) ||
          s.holes.some(([hx, hy]) => Math.hypot(u - hx, v - hy) < s.radius) ||
          B.some(
            (o, i) =>
              i && !o.out && Math.hypot(u - o.x * 100, v - o.y * 100) < 200 * R,
          )
        )
          break;
      }
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.strokeStyle = "#ffffffcf";
      c.lineWidth = 0.42;
      c.setLineDash([2, 0.86]);
      c.lineDashOffset = -now * 0.003;
      c.beginPath();
      c.moveTo(3, 0);
      c.lineTo(l, 0);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.arc(l, 0, 2.83, 0, tau);
      c.stroke();
      c.translate(-4 - power * 0.14, 0);
      c.beginPath();
      c.moveTo(0, -0.66);
      c.lineTo(0, 0.66);
      c.lineTo(-120, 1.85);
      c.lineTo(-120, -1.85);
      c.closePath();
      c.fillStyle = "#080c36";
      c.shadowColor = "#000";
      c.shadowBlur = 5;
      c.fill();
      c.shadowBlur = 0;
      c.clip();
      c.drawImage(wrap(this.cue), -120, -1.9, 120, 3.8);
      c.fillStyle = "#65e4fc";
      c.fillRect(-1, -1, 1, 2);
      c.restore();
    }
    for (const [i, o] of B.entries()) {
      const mesh = this.spheres[i];
      mesh.visible = !o.out;
      if (o.out) continue;
      mesh.position.set(o.x, -o.y, 0);
      disk(c, o.x * 100 + 0.46, o.y * 100 + 0.82, 3.1, "#02061c88");
    }
    c.restore();
    this.gl.render(this.scene, this.cam);
  }
  dispose() {
    this.geo.dispose();
    for (const m of this.spheres) {
      m.material.uniforms.skin.value.dispose();
      m.material.dispose();
    }
    this.gl.dispose();
    this.gl.forceContextLoss();
  }
}
