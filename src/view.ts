import type { CloseUp } from "./cinema";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { W, H, R, holes, preview, Ball, Rules } from "./physics";
const V = T.Vector3,
  PI = Math.PI;
const palette = [
  "#fffbea",
  "#ffb615",
  "#177bff",
  "#ff304a",
  "#a65dfa",
  "#ff7023",
  "#05da82",
  "#af1d48",
  "#141222",
];
const magic = [
  "",
  "#a1b7df",
  "#80edff",
  "#ffbf26",
  "#ff4888",
  "#ff5d23",
  "#48dbff",
  "#b31557",
  "#bd6eff",
  "#58d3db",
  "#c5caff",
];
function paint(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  let el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  let map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function skin(n: number, m: number) {
  return paint(512, 256, (c) => {
    let col = magic[m] || palette[n > 8 ? n - 8 : n];
    c.fillStyle = n > 8 ? "#fff6df" : col;
    c.fillRect(0, 0, 512, 256);
    if (!n) return;
    c.fillStyle = col;
    c.fillRect(0, 62, 512, 132);
    for (let x of [128, 384]) {
      c.fillStyle = "#fff8e5";
      c.beginPath();
      c.arc(x, 128, 50, 0, PI * 2);
      c.fill();
      c.fillStyle = "#14112b";
      c.font = "bold 63px Arial";
      c.textAlign = "center";
      c.fillText(String(n), x, 151);
      if (m) {
        c.strokeStyle = col;
        c.lineWidth = 6;
        c.stroke();
      }
    }
  });
}
export class Table {
  gl = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  scene = new T.Scene();
  cam = new T.PerspectiveCamera(24, 1, 0.01, 40);
  cloth = new T.MeshStandardMaterial({ color: 0x127865, roughness: 0.9 });
  cue = new T.Group();
  guides = new T.Group();
  rack = new T.Group();
  sparks = new T.Group();
  mesh: T.Mesh[] = [];
  shadows: T.Mesh[] = [];
  rings: T.Mesh[] = [];
  caps: T.Mesh[] = [];
  atlas = new Map<string, T.Material>();
  sphere = new T.SphereGeometry(R, 32, 24);
  arrows = new T.Group();
  showVectors = false;
  cueId = 0;
  lastCue = -1;
  closeUp: CloseUp | null = null;
  interpolation = 1;
  contactX = 0;
  contactY = 0;

  yaw = 0;
  pitch = 1.28;
  zoom = 1;
  mode = 0;
  quality = 0;
  key = "";
  focus = false;
  portal = new T.Mesh(
    new T.RingGeometry(0.043, 0.062, 36),
    new T.MeshBasicMaterial({ color: 0x6fffd8, side: T.DoubleSide }),
  );
  pad = new T.Mesh(
    new T.CylinderGeometry(0.055, 0.055, 0.065, 36),
    new T.MeshStandardMaterial({ color: 0xff3182 }),
  );
  constructor() {
    let { scene, gl, cloth } = this;
    document.body.prepend(gl.domElement);
    this.portal.rotation.x = -PI / 2;
    this.portal.position.set(0.45, 0.004, 0);
    scene.add(
      this.portal,
      this.arrows,
      this.cue,
      this.guides,
      this.rack,
      this.sparks,
      this.pad,
    );
    let light = new T.DirectionalLight(0xfff3e1, 2.15);
    light.position.set(-1, 3, 1);
    let rim = new T.DirectionalLight(0x88ccff, 1.25);
    rim.position.set(0, 1, -2);
    scene.add(light, rim, new T.HemisphereLight(0xffffff, 0x614b88, 1.45));
    let wood = new T.MeshStandardMaterial({ color: 0x42243a, roughness: 0.43 }),
      brass = new T.MeshStandardMaterial({
        color: 0xe4ab61,
        metalness: 0.35,
        roughness: 0.33,
      }),
      rail = new T.MeshStandardMaterial({ color: 0x0d594e }),
      dark = new T.MeshStandardMaterial({ color: 0x120e21 }),
      neon = new T.MeshBasicMaterial({ color: 0x52ffcf });
    const box = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: T.Material,
      rad = 0.008,
    ) => {
      let obj = new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, rad), mat);
      obj.position.set(x, y, z);
      scene.add(obj);
      return obj;
    };
    cloth.map = paint(2048, 1024, (c) => {
      let g = c.createRadialGradient(1024, 512, 100, 1024, 512, 1140);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#999ba9");
      c.fillStyle = g;
      c.fillRect(0, 0, 2048, 1024);
      for (let i = 0; i < 220000; i++) {
        c.fillStyle = i % 2 ? "#ffffff16" : "#0000001c";
        c.fillRect(Math.random() * 2048, Math.random() * 1024, 2, 2);
      }
      c.fillStyle = "#ffffff21";
      c.fillRect(512, 0, 2, 1024);
      for (let x of [512, 1536]) {
        c.beginPath();
        c.arc(x, 512, 6, 0, PI * 2);
        c.fill();
      }
      c.fillStyle = "#08243828";
      c.textAlign = "center";
      c.font = "italic 900 86px sans-serif";
      c.fillText("BREAKPOINT", 1024, 542);
      c.strokeStyle = "#02252b55";
      c.lineWidth = 14;
      c.strokeRect(0, 0, 2048, 1024);
    });
    box(2 * W + 0.21, 0.19, 2 * H + 0.21, 0, -0.119, 0, dark, 0.07);
    box(2 * W + 0.215, 0.012, 2 * H + 0.215, 0, -0.077, 0, neon, 0.005);
    box(2 * W + 0.23, 0.12, 2 * H + 0.23, 0, -0.066, 0, wood, 0.05);
    let felt = new T.Mesh(new T.PlaneGeometry(W * 2, H * 2), cloth);
    felt.rotation.x = -PI / 2;
    scene.add(felt);
    // The perimeter surrounds an open playing bed.
    let floor = paint(512, 256, (c) => {
      c.scale(1, 0.5);
      let g = c.createRadialGradient(256, 256, 70, 256, 256, 255);
      g.addColorStop(0, "#06040be8");
      g.addColorStop(0.7, "#020309a0");
      g.addColorStop(1, "#03021300");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 512);
    });
    let shadow = new T.Mesh(
      new T.PlaneGeometry(4.2, 2.45),
      new T.MeshBasicMaterial({
        map: floor,
        transparent: true,
        depthWrite: false,
      }),
    );
    shadow.position.set(0, -0.222, 0);
    shadow.rotation.x = -PI / 2;
    scene.add(shadow);
    wood.map = paint(512, 64, (c) => {
      c.fillStyle = "#eee2ec";
      c.fillRect(0, 0, 512, 64);
      for (let i = 0; i < 160; i++) {
        c.fillStyle = "rgba(36,12,1,.085)";
        c.fillRect(
          Math.random() * 512,
          Math.random() * 64,
          Math.random() * 220,
          1,
        );
      }
    });
    wood.color.set(0x763e3e);
    for (let x of [-1.1, 1.1])
      for (let z of [-0.49, 0.49]) {
        let leg = new T.Mesh(
          new T.CylinderGeometry(0.104, 0.073, 0.54, 18),
          wood,
        );
        leg.position.set(x, -0.46, z);
        scene.add(leg);
      }
    for (let a of [-1, 1]) {
      for (let b of [-1, 1]) {
        let x = a * (W / 2 - 0.007),
          z = b * H;
        box(W - 0.136, 0.087, 0.087, x, 0.008, z + b * 0.069, wood);
        box(W - 0.16, 0.052, 0.05, x, 0.018, z + b * 0.019, rail);
        box(W - 0.14, 0.006, 0.005, x, 0.052, z + b * 0.047, brass);
        box(
          0.18,
          0.08,
          0.055,
          a * (W + 0.025),
          0.001,
          b * (H + 0.085),
          dark,
          0.012,
        );
        box(
          0.055,
          0.08,
          0.18,
          a * (W + 0.085),
          0.001,
          b * (H + 0.025),
          dark,
          0.012,
        );
        box(
          0.124,
          0.01,
          0.007,
          a * (W + 0.015),
          0.041,
          b * (H + 0.102),
          brass,
          0.003,
        );
        box(
          0.007,
          0.01,
          0.124,
          a * (W + 0.102),
          0.041,
          b * (H + 0.015),
          brass,
          0.003,
        );
      }
      box(0.087, 0.087, H * 2 - 0.16, a * (W + 0.069), 0.008, 0, wood);
      box(0.05, 0.052, H * 2 - 0.18, a * (W + 0.019), 0.018, 0, rail);
      box(0.005, 0.006, H * 2 - 0.16, a * (W + 0.047), 0.052, 0, brass);
      for (let i = -3; i <= 3; i++) {
        let x = (i * W) / 4;
        if (i)
          box(0.015, 0.003, 0.015, x, 0.052, a * (H + 0.078), neon).rotation.y =
            PI / 4;
        if (Math.abs(i) < 2)
          box(0.015, 0.003, 0.015, a * (W + 0.078), 0.052, x, neon).rotation.y =
            PI / 4;
      }
    }
    for (let [x, z] of holes) {
      let r = x ? 0.074 : 0.069;
      let pocket = new T.Mesh(
        new T.CylinderGeometry(r, r, 0.006, 40),
        new T.MeshBasicMaterial({ color: 0x050411 }),
      );
      pocket.position.set(x, 0.005, z);
      scene.add(pocket);
      let lip = new T.Mesh(new T.TorusGeometry(r, 0.004, 8, 48), brass);
      lip.position.set(x, 0.009, z);
      lip.rotation.x = PI / 2;
      scene.add(lip);
      let liner = new T.Mesh(
        new T.CylinderGeometry(
          r + 0.006,
          r,
          0.042,
          40,
          1,
          true,
          0,
          x ? PI * 1.5 : PI,
        ),
        new T.MeshPhongMaterial({
          color: 0x130c1b,
          side: T.DoubleSide,
          specular: 0x563048,
        }),
      );
      liner.position.set(x, 0.023, z);
      liner.rotation.y = x
        ? x > 0
          ? z > 0
            ? -PI / 2
            : 0
          : z > 0
            ? PI
            : PI / 2
        : z > 0
          ? -PI / 2
          : PI / 2;
      scene.add(liner);
      let cap = new T.Mesh(
        new T.CylinderGeometry(r, r, 0.05, 32),
        new T.MeshStandardMaterial({ color: 0xf82663 }),
      );
      cap.position.set(x, 0.013, z);
      scene.add(cap);
      this.caps.push(cap);
    }
    let shade = paint(96, 96, (c) => {
      let g = c.createRadialGradient(48, 48, 4, 48, 48, 48);
      g.addColorStop(0, "#000e");
      g.addColorStop(0.54, "#0006");
      g.addColorStop(1, "#0000");
      c.fillStyle = g;
      c.fillRect(0, 0, 96, 96);
    });
    let sm = new T.MeshBasicMaterial({
      map: shade,
      transparent: true,
      depthWrite: false,
    });
    for (let i = 0; i < 24; i++) {
      let arrow = new T.ArrowHelper(
        new V(1, 0, 0),
        new V(),
        0.2,
        0xffdd55,
        0.025,
        0.016,
      );
      this.arrows.add(arrow);
      let o = new T.Mesh(this.sphere);
      this.mesh.push(o);
      let s = new T.Mesh(new T.PlaneGeometry(0.092, 0.092), sm);
      s.rotation.x = -PI / 2;
      this.shadows.push(s);
      let ring = new T.Mesh(
        new T.TorusGeometry(0.038, 0.002, 6, 32),
        new T.MeshBasicMaterial(),
      );
      ring.rotation.x = -PI / 2;
      this.rings.push(ring);
      this.rack.add(o, s, ring);
    }
    for (let [lo, hi, r1, r2, color] of [
      [0, 0.012, 0.007, 0.007, 0x55ccee],
      [0.012, 0.05, 0.007, 0.008, 0xfff9ce],
      [0.05, 0.42, 0.008, 0.012, 0xd99e55],
      [0.42, 0.45, 0.012, 0.012, 0x49feda],
      [0.45, 0.84, 0.012, 0.016, 0x2b1735],
      [0.84, 0.88, 0.016, 0.016, 0xd8a249],
      [0.88, 1.4, 0.016, 0.019, 0x1b1125],
    ]) {
      let o = new T.Mesh(
        new T.CylinderGeometry(r2, r1, hi - lo, 18),
        new T.MeshStandardMaterial({ color }),
      );
      o.rotation.z = PI / 2;
      o.position.x = -(lo + hi) / 2;
      this.cue.add(o);
    }
    this.resize();
  }
  resize() {
    let w = innerWidth,
      h = innerHeight;
    this.gl.setPixelRatio(
      Math.min(devicePixelRatio, [1.7, 1, 1.4, 2][this.quality]),
    );
    this.gl.setSize(w, h);
    this.cam.aspect = w / h;
    this.key = "";
  }
  point(x: number, y: number) {
    let ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
      this.cam,
    );
    return ray.ray.intersectPlane(new T.Plane(new V(0, 1, 0), -R), new V());
  }
  frame(b: Ball, a: number) {
    let c = this.cam,
      portrait = innerHeight > innerWidth,
      yaw = this.yaw + (portrait ? PI / 2 : 0),
      pitch = this.pitch;
    if (this.mode === 2) {
      yaw = -a - PI / 2;
      pitch = 0.31;
    }
    let center = this.mode === 2 || this.focus ? new V(b.x, 0, b.y) : new V();
    let dir = new V(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    );
    c.position.copy(center).addScaledVector(dir, 5);
    c.lookAt(center);
    c.updateMatrixWorld();
    let d = 0,
      tan = Math.tan((c.fov * PI) / 360),
      avail = 1 - (innerHeight < 540 ? 96 : portrait ? 184 : 146) / innerHeight;
    for (let x of [-1.39, 1.39])
      for (let z of [-0.756, 0.756]) {
        let v = new V(x, 0.05, z).applyMatrix4(c.matrixWorldInverse);
        d = Math.max(
          d,
          5 +
            v.z +
            Math.max(
              Math.abs(v.x) / (0.97 * c.aspect),
              Math.abs(v.y) / Math.max(0.45, avail),
            ) /
              tan,
        );
      }
    c.position
      .copy(center)
      .addScaledVector(dir, (this.mode === 2 ? 1.38 : d) / this.zoom);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  }
  guide(
    B: Ball[],
    r: Rules,
    a: number,
    f: number,
    top: number,
    side: number,
    limit: number,
    predictTarget: boolean,
    predictBanks: boolean,
    fog = false,
  ) {
    let k = [
      a,
      f,
      top,
      side,
      limit,
      predictTarget,
      predictBanks,
      fog,
      B.map((b) => [b.x, b.y, b.out]),
    ].join("/");
    if (this.key === k) return;
    this.key = k;
    for (let o of this.guides.children as T.Line[]) {
      o.geometry.dispose();
      (o.material as T.Material).dispose();
    }
    this.guides.clear();
    let { lines, ghost } = preview(
      B,
      r,
      a,
      f,
      top,
      side,
      limit,
      predictTarget,
      predictBanks,
    );
    if (fog) {
      lines[0].length = 3 * Math.floor((lines[0].length / 3) * 0.65);
      ghost.length = 0;
    }
    lines.forEach((v, i) => {
      if (v.length < 6) return;
      let geom = new T.BufferGeometry();
      geom.setAttribute("position", new T.Float32BufferAttribute(v, 3));
      let l = new T.Line(
        geom,
        new T.LineDashedMaterial({
          color: i ? 0xffdc77 : 0xffffff,
          dashSize: 0.022,
          gapSize: 0.009,
          transparent: true,
          opacity: 0.9,
        }),
      );
      l.computeLineDistances();
      this.guides.add(l);
    });
    if (ghost.length) {
      let g = new T.Mesh(
        new T.SphereGeometry(R, 16, 12),
        new T.MeshBasicMaterial({ transparent: true, opacity: 0.32 }),
      );
      g.position.set(ghost[0], R, ghost[1]);
      this.guides.add(g);
    }
  }
  burst(x: number, y: number, color: number, count = 12) {
    for (let i = 0; i < count; i++) {
      let o = new T.Mesh(
        new T.OctahedronGeometry(0.009),
        new T.MeshBasicMaterial({ color }),
      );
      o.position.set(x, 0.06, y);
      o.userData.v = new V(
        Math.random() - 0.5,
        Math.random() * 0.72,
        Math.random() - 0.5,
      );
      this.sparks.add(o);
    }
  }
  private followPocket(shot: CloseUp, white: Ball) {
    const { cam } = this;
    const b = this.mesh[shot.index];
    if (!b || !shot.mix) return;
    const [x, z] = holes[shot.pocket];
    const k = shot.mix;
    const start =
      this.focus || this.mode === 2 ? new V(white.x, 0, white.y) : new V();
    const boom = cam.position.clone().sub(start);
    const distance = boom.length();
    const azimuth = Math.atan2(boom.x, boom.z);
    const turn = shot.yaw - azimuth;
    const yaw = azimuth + Math.atan2(Math.sin(turn), Math.cos(turn)) * k;
    const taper = Math.min(1, cam.aspect);
    const pitch = T.MathUtils.lerp(Math.asin(boom.y / distance), 0.39, k);
    const endDistance = 0.355 / Math.pow(taper, 0.74);
    const reach = distance * Math.pow(endDistance / distance, k);
    const aim = new V(b.position.x, R * 0.95, b.position.z);
    aim.lerp(new V(x, 0.013, z), 0.22 + shot.fall * 0.72);
    start.lerp(aim, k);
    cam.position
      .set(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      )
      .multiplyScalar(reach)
      .add(start);
    cam.lookAt(start);
    cam.fov = 24 + 12 * k;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }

  draw(
    B: Ball[],
    r: Rules,
    a: number,
    ready: boolean,
    elapsed: number,
    pull: number | null,
  ) {
    this.cam.fov = 24;
    this.frame(B[0], a);
    if (this.cueId !== this.lastCue) {
      let colors = [
        0xd99e55, 0xff6633, 0x75ffff, 0xf66eff, 0xababbb, 0xffca29, 0x6afa96,
        0x84df36,
      ];
      let accent = [
        0x2b1735, 0x901632, 0x22478b, 0x762789, 0x313442, 0x8c5319, 0x215339,
        0x24594a,
      ];
      (
        this.cue.children[2] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
      ).material.color.set(colors[this.cueId]);
      (
        this.cue.children[4] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
      ).material.color.set(accent[this.cueId]);
      this.lastCue = this.cueId;
    }
    this.arrows.visible = this.showVectors;
    if (this.showVectors)
      this.arrows.children.forEach((o, i) => {
        let b = B[i],
          arrow = o as T.ArrowHelper;
        arrow.visible = !!b && !b.out && Math.hypot(b.vx, b.vy) > 0.005;
        if (arrow.visible) {
          arrow.position.set(b.x, 0.065, b.y);
          let dir = new V(b.vx, 0, b.vy);
          arrow.setLength(
            Math.min(0.55, 0.08 + dir.length() * 0.12),
            0.028,
            0.016,
          );
          arrow.setDirection(dir.normalize());
        }
      });
    this.portal.visible = r.portal;
    this.pad.visible = r.bumper;
    this.cloth.color.set(
      [
        0x0c7866, 0x175d84, 0x663980, 0x8a334e, 0x116d70, 0x614892, 0x17578a,
        0x813567, 0x244678,
      ][r.boss + 1],
    );
    this.caps.forEach(
      (o, j) => (o.visible = r.boss === 0 && j % 3 === r.turn % 3),
    );
    this.mesh.forEach((o, i) => {
      let b = B[i],
        s = this.shadows[i],
        ring = this.rings[i];
      s.visible = ring.visible = false;
      if (b?.out && this.closeUp?.index === i) {
        const { pocket, fall } = this.closeUp;
        const [x, z] = holes[pocket];
        const travel = 1 - (1 - fall) ** 2;
        o.position.set(
          b.x + (x - b.x) * travel,
          R - 0.094 * fall * fall,
          b.y + (z - b.y) * travel,
        );
        o.visible = fall < 0.9;
        o.scale.setScalar(1);
        return;
      }
      if (!b || b.out) {
        if (b && o.visible && o.scale.x > 0.05) {
          o.scale.multiplyScalar(Math.max(0, 1 - elapsed * 12));
          o.position.y -= elapsed * 0.13;
        } else o.visible = false;
        return;
      }
      let k = b.n + "-" + b.m;
      if (!this.atlas.has(k))
        this.atlas.set(
          k,
          new T.MeshPhongMaterial({
            map: skin(b.n, b.m),
            specular: 0xaaaaaa,
            shininess: 55,
          }),
        );
      o.material = this.atlas.get(k)!;
      o.visible = s.visible = true;
      o.scale.setScalar(1);
      // Interpolate the two most recent simulation positions, except after a teleport.
      let blend =
        Math.hypot(b.x - b.prevX, b.y - b.prevY) < 0.04
          ? this.interpolation
          : 1;
      let x = blend === 1 ? b.x : b.prevX + (b.x - b.prevX) * blend;
      let y = blend === 1 ? b.y : b.prevY + (b.y - b.prevY) * blend;
      o.position.set(x, R, y);
      s.position.set(x + 0.006, 0.001, y - 0.005);
      if (o.userData.ball !== b) {
        o.rotation.set(-PI / 2, 0, 0);
        o.userData.ball = b;
      }
      let axis = new V(b.v, b.s, -b.u),
        len = axis.length();
      if (len) o.rotateOnWorldAxis(axis.normalize(), (elapsed * len) / R);
      if (b.m || b.enchant || r.locked === i || b.mag > 0) {
        ring.visible = true;
        ring.position.set(x, 0.003, y);
        (ring.material as T.MeshBasicMaterial).color.set(
          r.locked === i
            ? "#ffff55"
            : b.enchant
              ? "#ffcf61"
              : magic[b.m] || "#ff4595",
        );
      }
    });
    for (let o of [...this.sparks.children] as T.Mesh[]) {
      o.position.addScaledVector(o.userData.v, elapsed);
      o.userData.v.y -= elapsed * 2.2;
      o.scale.multiplyScalar(1 - elapsed * 2);
      if (o.position.y < 0) {
        this.sparks.remove(o);
        o.geometry.dispose();
        (o.material as T.Material).dispose();
      }
    }
    this.guides.visible = ready;
    this.cue.visible = pull !== null;
    if (pull !== null) {
      let b = B[0],
        d = R + pull;
      this.cue.position.set(
        b.x - d * Math.cos(a) - this.contactX * 0.016 * Math.sin(a),
        R + 0.003 + this.contactY * 0.016,
        b.y - d * Math.sin(a) + this.contactX * 0.016 * Math.cos(a),
      );
      this.cue.rotation.order = "YXZ";
      this.cue.rotation.y = -a;
      this.cue.rotation.z = -0.075;
    }
    if (this.closeUp) this.followPocket(this.closeUp, B[0]);
    this.gl.render(this.scene, this.cam);
  }
}
