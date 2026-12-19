import * as T from "three";
import { R, type Ball } from "./physics";

// Match the lacquer under the pool lamps, in the rack and on the scoreboard.
const solids = [
  "#fffbed",
  "#ffbe08",
  "#1561ee",
  "#f42537",
  "#893acb",
  "#ff6415",
  "#00b463",
  "#9a133e",
  "#111323",
];
const magic = [
  "",
  "#b1c6e6",
  "#64eaff",
  "#ffc22e",
  "#ff4689",
  "#ff5924",
  "#4fdfff",
  "#a31153",
  "#b267ff",
  "#40d4c6",
  "#b5beff",
];
export const ballColor = (b: Pick<Ball, "n" | "m">) =>
  magic[b.m] || solids[b.n > 8 ? b.n - 8 : b.n] || solids[0];
export const feltColors = [
  0x2282c9, 0x128b76, 0x8361ad, 0x994367, 0x158597, 0xa96235, 0x3866c1,
  0x842e4e, 0x32628d,
];
export const feltChoices = [0, 0x2282c9, 0x138365, 0x983a54, 0xa06932];
const venues = [
  feltColors[0],
  0x138365,
  0x2166ab,
  0x127782,
  0x385ba5,
  0x853351,
  0x186368,
  0x304582,
];
export function fabric(venue: number, boss: number, choice: number) {
  return (
    feltChoices[choice] ||
    (boss >= 0 && feltColors[boss + 1]) ||
    venues[venue % venues.length] ||
    feltColors[0]
  );
}
export const cueColors = [
  "#ffce71",
  "#ff703c",
  "#65ecff",
  "#ff91e7",
  "#bcc8de",
  "#ffcf34",
  "#82f8b5",
  "#b6ff4f",
  "#ff8844",
  "#2effce",
  "#ba86ff",
  "#ffef81",
  "#95f9ff",
  "#ffdb8e",
  "#ffcf59",
];
const lacquer = [
  "#762f1c",
  "#b82816",
  "#11409a",
  "#762480",
  "#283444",
  "#99510e",
  "#136358",
  "#1c4625",
  "#9e1125",
  "#024c66",
  "#4c1588",
  "#a15c13",
  "#152857",
  "#361887",
  "#053438",
];

// The same wrap is used on the 3D tapered shaft and in the cue shop.
const wraps = new Map<number, HTMLCanvasElement>();
export function wrap(id: number) {
  if (wraps.has(id)) return wraps.get(id)!;
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 128;
  const c = canvas.getContext("2d")!;
  const tone = cueColors[id],
    base = lacquer[id],
    ink = "#101426",
    pearl = "#fff2bf";
  const band = (x: number, w: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, 0, w, 128);
  };
  band(0, 2048, base);
  band(548, 325, ink);
  for (let i = 510; i < 870; i += 9) {
    c.fillStyle = "#ffffff26";
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i + 4, 0);
    c.lineTo(i + 29, 128);
    c.lineTo(i + 25, 128);
    c.fill();
  }
  const shaft = c.createLinearGradient(900, 0, 2000, 0);
  shaft.addColorStop(0, base);
  shaft.addColorStop(0.36, tone);
  shaft.addColorStop(1, id === 0 ? "#ffdf9a" : "#fff6d8");
  c.fillStyle = shaft;
  c.fillRect(900, 0, 1148, 128);
  for (let j = 0; j < 65; j++) {
    c.fillStyle = j % 2 ? "#24130216" : "#ffffff1f";
    c.fillRect(
      930 + Math.sin(j * 17) * 190 + 510,
      j * 2,
      320 + Math.cos(j * 15) * 200,
      1,
    );
  }
  function spear(
    x: number,
    y: number,
    length: number,
    width: number,
    color: string,
  ) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + length * 0.26, y - width);
    c.lineTo(x + length, y);
    c.lineTo(x + length * 0.26, y + width);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  for (let j = 0; j <= 4; j++) {
    const y = j * 32;
    const length = 460 + Math.cos((id + 1) * j) * 100;
    spear(880, y, length, 18, ink);
    spear(894, y, length * 0.83, 15, pearl);
    spear(902, y, length * 0.7, 11, base);
    spear(915, y, length * 0.47, 5, tone);
    spear(90, y, 407, 17, ink);
    spear(118, y, 344, 12, tone);
    spear(140, y, 260, 7, base);
    for (let k = 0; k < id + 1; k++) spear(247 + k * 29, y, 24, 6, pearl);
  }
  for (const p of [68, 505, 862, 927, 1467]) {
    band(p - 9, 45, ink);
    band(p - 5, 4, pearl);
    band(p + 3, 20, tone);
    band(p + 26, 5, pearl);
  }
  band(0, 54, ink);
  band(50, 9, pearl);
  if (id >= 8) {
    const colors = [
      "#da1736",
      "#2952ff",
      "#ff47c1",
      "#ff5919",
      "#fd61cf",
      "#823aff",
      "#00ebbf",
    ];
    const wash = c.createLinearGradient(1510, 0, 1942, 0);
    wash.addColorStop(0, base);
    wash.addColorStop(0.5, colors[id - 8]);
    wash.addColorStop(1, tone);
    c.fillStyle = wash;
    c.fillRect(1510, 0, 432, 128);
    for (let j = 0; j < 5; j++) {
      const y = j * 32;
      spear(1510, y, 280 + (id - 8) * 28, 15, ink);
      spear(1525, y, 210 + (id - 8) * 28, 8, id === 12 ? colors[j] : tone);
    }
    for (let j = 0; j <= id - 8; j++) band(1928 - j * 15, 6, pearl);
  }
  band(1942, 9, ink);
  band(1951, 71, "#fff6df");
  band(2022, 8, "#252834");
  band(2030, 18, "#2ba7e6");
  if (id === 13) {
    c.fillStyle = "#ffe8a1";
    for (let x = 90; x < 1950; x += 84) {
      c.save();
      c.translate(x, 32 + (x % 5) * 16);
      c.fill(new Path2D("M0 -18L5 -4L22 0L5 4L0 18L-5 4L-22 0L-5 -4Z"));
      c.restore();
    }
  }
  if (id === 14) {
    for (const x of [80, 475, 861, 1442, 1888]) {
      band(x, 46, "#062131");
      band(x + 4, 38, tone);
      band(x + 10, 26, "#06736f");
      band(x + 18, 10, "#5bffe2");
    }
    for (let x = 165; x < 1820; x += 128) {
      for (const y of [32, 96]) {
        spear(x, y, 100, 23, ink);
        spear(x + 6, y, 78, 17, tone);
        spear(x + 12, y, 54, 11, "#14fcdc");
      }
    }
  }
  wraps.set(id, canvas);
  return canvas;
}
export function cueModel(id: number) {
  const map = new T.CanvasTexture(wrap(id));
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  map.rotation = -Math.PI / 2;
  map.offset.set(1, 0);
  // Cylinder UVs go from the tip at v=0 to the butt at v=1.
  return new T.MeshPhongMaterial({ map, shininess: 48, specular: 0x766246 });
}

// Simulated reflection of two strip lights. View-space shading keeps the
// reflection fixed while the printed band and digits roll with the mesh.
export function resin(map: T.Texture) {
  return new T.ShaderMaterial({
    uniforms: { skin: { value: map } },
    vertexShader: `
      varying vec2 tex; varying vec3 N; varying vec3 Eye;
      void main(){
        tex=uv;N=normalMatrix*normal;
        vec4 pos=modelViewMatrix*vec4(position,1.);
        Eye=-pos.xyz;gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader: `
      uniform sampler2D skin;
      varying vec2 tex; varying vec3 N; varying vec3 Eye;
      float strip(vec2 p,vec2 size){
        vec2 d=abs(p)-size;
        return 1.-smoothstep(0.,.063,length(max(d,vec2(0.))));
      }
      void main(){
        vec3 n=normalize(N),eye=normalize(Eye);
        float v=clamp(dot(eye,n),0.,1.);
        vec3 col=texture2D(skin,tex).rgb;
        float diff=clamp(.5+.5*dot(n,normalize(vec3(-.33,.84,.51))),0.,1.);
        vec3 result=col*(.15+1.06*diff)*(.51+.49*v);
        float rim=pow(1.-v,2.5);
        result+=rim*vec3(.15,.26,.42)*smoothstep(-.75,.5,n.y);
        result+=vec3(.015,.055,.085)*smoothstep(.45,.91,-n.y);
        vec2 p=n.xy-eye.xy*.57;
        vec2 q=mat2(.93,-.37,.37,.93)*(p-vec2(-.27,.51));
        result+=vec3(1.,.99,.95)*(.85*strip(q,vec2(.16,.054))+.33*exp(-22.*dot(q,q)));
        result+=vec3(.56,.79,1.)*.8*strip(p-vec2(.49,.44),vec2(.046,.077));
        gl_FragColor=vec4(result,1.);
        #include <colorspace_fragment>
      }`,
  });
}

// All wakes share one dynamic mesh. Old points are cut on teleports and racks.
type Sample = { x: number; z: number; age: number };
export class Wakes {
  private tracks: { ball?: Ball; points: Sample[] }[] = Array.from(
    { length: 24 },
    () => ({ points: [] }),
  );
  private pos = new T.BufferAttribute(
    new Float32Array(25 * 16 * 6 * 3),
    3,
  ).setUsage(T.DynamicDrawUsage);
  private rgb = new T.BufferAttribute(
    new Float32Array(25 * 16 * 6 * 3),
    3,
  ).setUsage(T.DynamicDrawUsage);
  private shimmer = new T.Color();
  private hue = new T.Color();
  private white = new T.Color(1, 1, 1);
  mesh = new T.Mesh(
    new T.BufferGeometry(),
    new T.MeshBasicMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      depthWrite: false,
      vertexColors: true,
    }),
  );
  constructor() {
    // A feathered profile softens both sides of the ribbon. The core
    // stays narrow enough to see the felt through even a strong break.
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 2;
    const c = canvas.getContext("2d")!,
      g = c.createLinearGradient(0, 0, 64, 0);
    for (const [t, col] of [
      [0, "#fff0"],
      [0.16, "#fff2"],
      [0.39, "#fff9"],
      [0.5, "#ffff"],
      [0.61, "#fff9"],
      [0.84, "#fff2"],
      [1, "#fff0"],
    ] as const)
      g.addColorStop(t, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 2);
    this.mesh.material.map = new T.CanvasTexture(canvas);
    const uv = [];
    for (let i = 0; i < 25 * 16; i++)
      uv.push(1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1);
    this.mesh.geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    this.mesh.geometry.setAttribute("position", this.pos);
    this.mesh.geometry.setAttribute("color", this.rgb);
    this.mesh.frustumCulled = false;
    this.mesh.material.forceSinglePass = true;
  }
  update(
    balls: Ball[],
    objects: T.Mesh[],
    delta: number,
    cue: number,
    enabled: boolean,
  ) {
    let vertex = 0;
    const lifespan = 0.145;
    for (let i = 0; i < this.tracks.length; i++) {
      const t = this.tracks[i],
        b = balls[i],
        pts = t.points;
      if (!enabled || !b || b.out || b !== t.ball) pts.length = 0;
      t.ball = b;
      if (!enabled || !b || b.out) continue;
      const { x, z } = objects[i].position;
      for (const p of pts) p.age += delta;
      while (pts.length && pts[0].age > lifespan) pts.shift();
      const last = pts[pts.length - 1];
      if (last && Math.hypot(x - last.x, z - last.z) > 0.4) pts.length = 0;
      if (delta > 0 && Math.hypot(b.vx, b.vy) > 0.22) {
        if (pts.length >= 16) pts.shift();
        pts.push({ x, z, age: 0 });
      }
      if (pts.length < 2) continue;
      const hue = this.hue
        .set(i ? ballColor(b) : cueColors[cue])
        .lerp(this.white, 0.18);
      const emit = (p: Sample, dx: number, dz: number, sign: number) => {
        const f = 1 - p.age / lifespan,
          rare = !i && cue >= 8,
          w =
            (rare ? 1.15 + 0.16 * Math.sin(f * cue * 2) : 1) *
            R *
            (0.36 + f * 0.73) *
            sign *
            (i ? 0.9 : 1.16);
        this.pos.setXYZ(vertex, p.x + dx * w, 0.014, p.z + dz * w);
        const intensity = f * f * (i ? 0.56 : rare ? 1 : 0.8);
        const tint = !rare
          ? hue
          : cue === 12
            ? this.shimmer.setHSL(f, 0.9, 0.64)
            : this.shimmer
                .set(
                  [
                    0xe41128, 0x395aff, 0xff3dc1, 0xff5919, 0, 0x9d5dff,
                    0x05efcf,
                  ][cue - 8],
                )
                .lerp(hue, f * f);
        this.rgb.setXYZ(
          vertex++,
          tint.r * intensity,
          tint.g * intensity,
          tint.b * intensity,
        );
      };
      for (let j = 1; j < pts.length; j++) {
        const a = pts[j - 1],
          b = pts[j],
          dx = a.z - b.z,
          dz = b.x - a.x,
          d = Math.hypot(dx, dz);
        if (d < 0.0001) continue;
        const u = dx / d,
          v = dz / d;
        emit(a, u, v, 1);
        emit(a, u, v, -1);
        emit(b, u, v, -1);
        emit(a, u, v, 1);
        emit(b, u, v, -1);
        emit(b, u, v, 1);
      }
    }
    if (enabled && (cue === 13 || cue === 14)) {
      const points = this.tracks[0].points;
      for (let i = 0; i < points.length - 1; i += 3) {
        const p = points[i],
          r = R * 0.6 * (1 - p.age / lifespan),
          z = p.z + R * Math.sin(p.age * 80);
        for (const [x, y] of [
          [-1, 0],
          [0, -0.21],
          [0, 0.21],
          [1, 0],
          [0, -0.21],
          [0, 0.21],
          [0, 1],
          [-0.2, 0],
          [0.2, 0],
          [0, -1],
          [-0.2, 0],
          [0.2, 0],
        ]) {
          this.pos.setXYZ(vertex, p.x + x * r, 0.022, z + y * r);
          this.rgb.setXYZ(vertex++, 1, 0.85, 0.52);
        }
      }
    }
    this.mesh.visible = vertex > 0;
    if (!vertex) return;
    this.mesh.geometry.setDrawRange(0, vertex);
    for (const att of [this.pos, this.rgb]) {
      att.clearUpdateRanges();
      att.addUpdateRange(0, vertex * 3);
      att.needsUpdate = true;
    }
  }
}
