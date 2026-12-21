import { paintWhite } from "./whites";
import { crest, themes, trim, border } from "./inlays";
import { cuePose } from "./cuePose";
import type { CloseUp } from "./cinema";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { W, H, R, holes, preview, Ball, Rules } from "./physics";
import { ballColor, cueColors, cueModel, fabric, resin, Wakes } from "./club";
const V = T.Vector3,
  PI = Math.PI;

// Bake only the fixed table furniture. Balls, pocket covers and the cue keep
// their own transforms. Pieces sharing a finish cost a single draw per pass.
function combineFixed(scene: T.Scene, finishes: T.Material[]) {
  for (const material of finishes) {
    const meshes = scene.children.filter(
      (o): o is T.Mesh => o instanceof T.Mesh && o.material === material,
    );
    if (meshes.length < 2) continue;
    const geometries = meshes.map((mesh) => {
      mesh.updateMatrix();
      const geo = mesh.geometry.index
        ? mesh.geometry.toNonIndexed()
        : mesh.geometry.clone();
      return geo.applyMatrix4(mesh.matrix);
    });
    const result = mergeGeometries(geometries);
    for (const geo of geometries) geo.dispose();
    if (!result) continue;
    for (const mesh of meshes) {
      scene.remove(mesh);
      mesh.geometry.dispose();
    }
    const merged = new T.Mesh(result, material);
    merged.matrixAutoUpdate = false;
    scene.add(merged);
  }
}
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
export function skin(b: Ball, white: number) {
  const { n, m } = b;
  return paint(512, 256, (c) => {
    const col = ballColor(b);
    c.fillStyle = n > 8 ? "#fff6df" : col;
    c.fillRect(0, 0, 512, 256);
    if (!n) return paintWhite(c, white);
    c.fillStyle = col;
    c.fillRect(0, 62, 512, 132);
    for (let x of [128, 384]) {
      c.fillStyle = "#fff8e5";
      c.beginPath();
      c.arc(x, 128, 46, 0, PI * 2);
      c.fill();
      c.fillStyle = "#14112b";
      c.font = "900 64px Arial, sans-serif";
      c.textAlign = "center";
      c.fillText(String(n), x, 150);
      if (n === 6 || n === 9) c.fillRect(x - 14, 154, 28, 4);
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
  wakes = new Wakes();
  cushion = new T.MeshStandardMaterial({ roughness: 0.9 });
  fx = true;
  venue = 0;
  felt = 0;
  charge = 0;
  private flash = new T.Sprite(
    new T.SpriteMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      map: paint(128, 128, (c) => {
        c.translate(64, 64);
        for (const turns of [0, PI / 2, PI / 4, PI * 0.75]) {
          c.save();
          c.rotate(turns);
          const size = turns === 0 ? 62 : turns === PI / 2 ? 42 : 21;
          const g = c.createLinearGradient(-size, 0, size, 0);
          g.addColorStop(0, "#fff0");
          g.addColorStop(0.5, "#fff");
          g.addColorStop(1, "#fff0");
          c.fillStyle = g;
          c.beginPath();
          c.moveTo(-size, 0);
          c.lineTo(0, -3);
          c.lineTo(size, 0);
          c.lineTo(0, 3);
          c.fill();
          c.restore();
        }
      }),
    }),
  );
  private halo = new T.Sprite(
    new T.SpriteMaterial({
      map: paint(128, 128, (c) => {
        let grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, "#fff");
        grad.addColorStop(0.2, "#fffc");
        grad.addColorStop(0.65, "#fff3");
        grad.addColorStop(1, "#fff0");
        c.fillStyle = grad;
        c.fillRect(0, 0, 128, 128);
      }),
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  private stamp = new T.Mesh(
    new T.PlaneGeometry(0.52, 0.272),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: paint(420, 220, (c) => crest(c, 0)),
    }),
  );
  private theme = 0;
  customize!: (table: number, stamp: number) => void;
  private glints = [this.flash.clone(), this.flash.clone()];
  private shaft = new T.Mesh(
    new T.CylinderGeometry(0.019, 0.008, 1.4, 24),
    cueModel(0),
  );
  guides = new T.Group();
  rack = new T.Group();
  sparks = new T.Group();
  mesh: T.Mesh[] = [];
  private shadows: T.InstancedMesh;
  private shadowPose = new T.Matrix4().makeRotationX(-PI / 2);
  private cueShadow: T.Mesh;
  rings: T.Mesh[] = [];
  caps: T.Mesh[] = [];
  atlas = new Map<string, T.Material>();
  sphere = new T.SphereGeometry(R, 32, 24);
  arrows = new T.Group();
  showVectors = false;
  cueId = 0;
  whiteId = 0;
  lastCue = -1;
  closeUp: CloseUp | null = null;
  interpolation = 1;
  contactX = 0;
  contactY = 0;

  yaw = 0;
  pitch = 1.28;
  inset = 0;
  sideSpace = 0;
  centerShift = 0;
  zoom = 1;
  mode = 0;
  quality = 0;
  key = "";
  focus = false;
  private shock = new T.Mesh(
    new T.RingGeometry(0.95, 1, 64),
    new T.MeshBasicMaterial({
      color: 0xffbb59,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  shockwave(x: number, z: number) {
    if (!this.fx) return;
    this.shock.position.set(x, 0.004, z);
    this.shock.rotation.x = -PI / 2;
    this.shock.scale.setScalar(0.035);
    this.shock.visible = true;
  }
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
    this.shock.visible = false;
    scene.add(
      this.shock,
      this.wakes.mesh,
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
      rail = this.cushion,
      dark = new T.MeshStandardMaterial({ color: 0x11182b }),
      neon = new T.MeshBasicMaterial({ color: 0xffeca9 });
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
      g.addColorStop(0.53, "#dfeae4");
      g.addColorStop(1, "#74818c");
      c.fillStyle = g;
      c.fillRect(0, 0, 2048, 1024);
      for (let i = 0; i < 285000; i++) {
        c.fillStyle = i % 2 ? "#ffffff1f" : "#00000021";
        c.fillRect(Math.random() * 2048, Math.random() * 1024, 1, 1.3);
      }
      c.fillStyle = "#ffffff38";
      c.fillRect(512, 0, 2, 1024);
      for (let x of [512, 1536]) {
        c.beginPath();
        c.arc(x, 512, 6, 0, PI * 2);
        c.fill();
      }
      // Pool-room spots, head string, makers mark and the cushion contact shadow.
      c.strokeStyle = "#fff4db48";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(512, 512, 186, PI / 2, PI * 1.5);
      c.stroke();
      for (let k = 0; k < 4; k++) {
        c.save();
        c.translate(k % 3 === 0 ? 0 : 2048, k > 1 ? 1024 : 0);
        c.rotate((k * PI) / 2);
        const shadow = c.createLinearGradient(0, 0, 0, 48);
        shadow.addColorStop(0, "#040814cb");
        shadow.addColorStop(0.36, "#09142455");
        shadow.addColorStop(1, "#09142400");
        c.fillStyle = shadow;
        c.fillRect(0, 0, k % 2 ? 1024 : 2048, 48);
        c.restore();
      }
      for (const [x, z] of holes) {
        const u = (x / W + 1) * 1024,
          v = (z / H + 1) * 512;
        let mouth = c.createRadialGradient(u, v, 50, u, v, 105);
        mouth.addColorStop(0, "#05060ee6");
        mouth.addColorStop(1, "#02030600");
        c.fillStyle = mouth;
        c.fillRect(u - 110, v - 110, 220, 220);
      }
    });
    box(2 * W + 0.21, 0.19, 2 * H + 0.21, 0, -0.119, 0, dark, 0.07);
    box(2 * W + 0.215, 0.012, 2 * H + 0.215, 0, -0.077, 0, neon, 0.005);
    box(2 * W + 0.23, 0.12, 2 * H + 0.23, 0, -0.066, 0, wood, 0.05);
    let felt = new T.Mesh(new T.PlaneGeometry(W * 2, H * 2), cloth);
    felt.rotation.x = -PI / 2;
    scene.add(felt, this.stamp);
    this.stamp.position.y = 0.00025;
    this.stamp.rotation.x = -PI / 2;
    this.stamp.renderOrder = -1;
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
    wood.map = paint(1024, 128, (c) => {
      const grain = c.createLinearGradient(0, 0, 0, 128);
      for (const [t, col] of [
        [0, "#381515"],
        [0.18, "#873729"],
        [0.55, "#44162a"],
        [0.9, "#8f3e23"],
        [1, "#301312"],
      ] as const)
        grain.addColorStop(t, col);
      c.fillStyle = grain;
      c.fillRect(0, 0, 1024, 128);
      for (let i = -22; i < 145; i++) {
        c.strokeStyle = i % 3 ? "#2d080934" : "#ffb56333";
        c.lineWidth = i % 5 === 0 ? 2 : 0.8;
        c.beginPath();
        for (let x = 0; x <= 1024; x += 6)
          c.lineTo(
            x,
            i +
              6 * Math.sin(x / 113 + i * 0.085) +
              2 * Math.cos(x / 36 + Math.sin(i * 0.13)) +
              Math.sin(i * 18),
          );
        c.stroke();
      }
      c.fillStyle = "#f1bd75";
      for (const y of [9, 115]) c.fillRect(0, y, 1024, 4);
      for (const x of [50, 974]) {
        c.save();
        c.translate(x, 64);
        c.fill(new Path2D("M-45 0L-10 -8L0 -31L10 -8L45 0L10 8L0 31L-10 8Z"));
        c.restore();
      }
    });
    wood.color.set(0xffffff);
    const walnut = wood.map;
    let emblem = 0;
    const edge = new T.Mesh(
      felt.geometry,
      new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
    );
    edge.rotation.x = -PI / 2;
    edge.position.y = 0.00023;
    edge.material.map = paint(2048, 1024, (c) => border(c, 0));
    edge.material.needsUpdate = true;
    scene.add(edge);
    this.customize = (id, mark) => {
      if (this.theme !== id) {
        if (wood.map !== walnut) wood.map?.dispose();
        wood.map = id ? paint(1024, 128, (c) => trim(c, id)) : walnut;
        brass.color.set(themes[id][2]);
        neon.color.set(themes[id][3]);
        edge.material.map?.dispose();
        edge.material.map = paint(2048, 1024, (c) => border(c, id));
        edge.material.needsUpdate = true;

        this.theme = id;
      }
      if (emblem !== mark) {
        this.stamp.material.map?.dispose();
        this.stamp.material.map = paint(420, 220, (c) => crest(c, mark));
        emblem = mark;
      }
      this.key = "";
    };

    // Bevelled cushions, with both ends cut back into the pocket mouths.
    function cushion(length: number, x: number, z: number, angle: number) {
      const geom = new T.BoxGeometry(length, 0.044, 0.05);
      const p = geom.attributes.position;
      for (let j = 0; j < p.count; j++) {
        let u = p.getX(j),
          y = p.getY(j),
          v = p.getZ(j);
        const cut = v > 0 ? 0.032 : 0;
        p.setXYZ(j, u - Math.sign(u) * cut, y - (v > 0 ? 0.008 : 0), v);
      }
      geom.computeVertexNormals();
      const o = new T.Mesh(geom, rail);
      o.position.set(x, 0.024, z);
      o.rotation.y = angle;
      scene.add(o);
    }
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
        cushion(W - 0.12, x, z + b * 0.02, b > 0 ? PI : 0);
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
      box(
        H * 2 - 0.16,
        0.087,
        0.087,
        a * (W + 0.069),
        0.008,
        0,
        wood,
      ).rotation.y = PI / 2;
      box(0.149, 0.08, 0.044, 0, 0.008, a * (H + 0.091), dark, 0.009);
      box(0.076, 0.004, 0.006, 0, 0.05, a * (H + 0.108), brass, 0.002);
      cushion(2 * H - 0.137, a * (W + 0.02), 0, (-a * PI) / 2);
      box(0.005, 0.006, H * 2 - 0.16, a * (W + 0.047), 0.052, 0, brass);
      for (let i = -3; i <= 3; i++) {
        let x = (i * W) / 4;
        if (i)
          box(0.019, 0.003, 0.019, x, 0.052, a * (H + 0.078), neon).rotation.y =
            PI / 4;
        if (Math.abs(i) < 2)
          box(0.019, 0.003, 0.019, a * (W + 0.078), 0.052, x, neon).rotation.y =
            PI / 4;
      }
    }
    const holePaint = paint(128, 128, (c) => {
      const g = c.createRadialGradient(64, 61, 18, 64, 64, 65);
      g.addColorStop(0, "#010208");
      g.addColorStop(0.68, "#08060d");
      g.addColorStop(0.92, "#402126");
      g.addColorStop(1, "#100914");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
    const leather = new T.MeshPhongMaterial({
      color: 0x221623,
      specular: 0x836251,
      shininess: 28,
    });
    const pocketBase = new T.MeshBasicMaterial({ map: holePaint });
    for (let [x, z] of holes) {
      let r = x ? 0.074 : 0.069;
      let pocket = new T.Mesh(
        new T.CylinderGeometry(r, r, 0.006, 40),
        pocketBase,
      );
      pocket.position.set(x, 0.005, z);
      scene.add(pocket);
      let lip = new T.Mesh(new T.TorusGeometry(r, 0.004, 8, 48), brass);
      lip.position.set(x, 0.009, z);
      lip.rotation.x = PI / 2;
      scene.add(lip);
      // Extrude the entire lining, including the two ends, so the low
      // pocket camera sees leather instead of the ends of the wood rails.
      const center = Math.atan2(-z / H, x / W),
        arc = x ? PI * 0.73 : PI * 0.48;
      const insert = (
        inside: number,
        outside: number,
        base: number,
        depth: number,
        mat: T.Material,
      ) => {
        const shape = new T.Shape();
        shape.absarc(0, 0, outside, center - arc, center + arc, false);
        shape.absarc(0, 0, inside, center + arc, center - arc, true);
        shape.closePath();
        const bevel = 0.0017;
        const o = new T.Mesh(
          new T.ExtrudeGeometry(shape, {
            depth,
            curveSegments: 24,
            bevelEnabled: true,
            bevelThickness: bevel,
            bevelSize: bevel,
            bevelSegments: 2,
          }),
          mat,
        );
        o.rotation.x = -PI / 2;
        o.position.set(x, base, z);
        scene.add(o);
      };
      insert(r - 0.006, r + 0.029, 0.005, 0.048, leather);
      insert(r + 0.002, r + 0.027, 0.054, 0.003, brass);
      let cap = new T.Mesh(
        new T.CylinderGeometry(r, r, 0.05, 32),
        new T.MeshStandardMaterial({ color: 0xf82663 }),
      );
      cap.position.set(x, 0.013, z);
      scene.add(cap);
      this.caps.push(cap);
    }
    combineFixed(scene, [wood, brass, rail, dark, neon, leather, pocketBase]);
    let shade = paint(96, 96, (c) => {
      let g = c.createRadialGradient(48, 48, 4, 48, 48, 48);
      g.addColorStop(0, "#000e");
      g.addColorStop(0.48, "#000a");
      g.addColorStop(1, "#0000");
      c.fillStyle = g;
      c.fillRect(0, 0, 96, 96);
    });
    let sm = new T.MeshBasicMaterial({
      map: shade,
      transparent: true,
      depthWrite: false,
    });
    this.shadows = new T.InstancedMesh(
      new T.PlaneGeometry(0.103, 0.103),
      sm,
      24,
    );
    this.shadows.frustumCulled = false;
    this.shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.rack.add(this.shadows);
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
      let ring = new T.Mesh(
        new T.TorusGeometry(0.038, 0.002, 6, 32),
        new T.MeshBasicMaterial(),
      );
      ring.rotation.x = -PI / 2;
      this.rings.push(ring);
      this.rack.add(o, ring);
    }
    this.shaft.rotation.z = PI / 2;
    this.shaft.position.x = -0.7;
    this.halo.position.x = -0.006;
    this.flash.position.y = 0.012;
    this.flash.position.x = -0.012;
    const cast = new T.Mesh(
      new T.PlaneGeometry(1.38, 0.052),
      new T.MeshBasicMaterial({
        map: paint(64, 64, (c) => {
          const g = c.createLinearGradient(0, 0, 0, 64);
          g.addColorStop(0, "#0000");
          g.addColorStop(0.5, "#04091870");
          g.addColorStop(1, "#0000");
          c.fillStyle = g;
          c.fillRect(0, 0, 64, 64);
        }),
        transparent: true,
        depthWrite: false,
      }),
    );
    cast.rotation.order = "ZXY";
    cast.rotation.x = -PI / 2;
    cast.geometry.translate(-0.69, 0.012, 0);
    this.cueShadow = cast;
    this.scene.add(cast);
    this.cue.add(this.shaft, this.halo, this.flash);
    for (const o of this.glints) {
      o.material = this.flash.material.clone();
      this.cue.add(o);
    }
    // Brass joint rings and the chalked leather tip catch highlights at low angles.
    for (const d of [0.016, 0.06, 0.382, 0.756, 1.046, 1.34]) {
      const size = 0.008 + (0.011 * d) / 1.4;
      const collar = new T.Mesh(
        new T.CylinderGeometry(size + 0.0014, size + 0.0014, 0.009, 20),
        d === 0.016 ? dark : brass,
      );
      collar.rotation.z = PI / 2;
      collar.position.x = -d;
      this.cue.add(collar);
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
    this.stamp.rotation.z = h > w ? PI / 2 : 0;
    this.key = "";
  }
  ballScreen(b: Ball) {
    const point = new V(b.x, R, b.y).applyMatrix4(this.cam.matrixWorldInverse);
    if (point.z >= -this.cam.near) return null;
    const radius =
      (innerHeight * 0.5 * R * this.cam.projectionMatrix.elements[5]) /
      -point.z;
    point.applyMatrix4(this.cam.projectionMatrix);
    return {
      x: (point.x + 1) * innerWidth * 0.5,
      y: (1 - point.y) * innerHeight * 0.5,
      radius,
    };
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
      avail = 1 - (2 * this.inset) / innerHeight;
    for (let x of [-1.39, 1.39])
      for (let z of [-0.756, 0.756]) {
        let v = new V(x, 0.05, z).applyMatrix4(c.matrixWorldInverse);
        d = Math.max(
          d,
          5 +
            v.z +
            Math.max(
              Math.abs(v.x) /
                ((this.sideSpace
                  ? 1 - (2 * this.sideSpace) / innerWidth
                  : 0.97) *
                  c.aspect),
              Math.abs(v.y) / Math.max(0.45, avail),
            ) /
              tan,
        );
      }
    c.position
      .copy(center)
      .addScaledVector(dir, (this.mode === 2 ? 1.38 : d) / this.zoom);
    if (this.centerShift)
      c.setViewOffset(
        innerWidth,
        innerHeight,
        0,
        -this.centerShift * (1 - (this.closeUp?.mix ?? 0)),
        innerWidth,
        innerHeight,
      );
    else if (c.view?.enabled) c.clearViewOffset();
    else c.updateProjectionMatrix();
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
    // A thin ribbon stays readable on high-DPI WebGL canvases, where a Line
    // can be restricted to one physical pixel. The fill follows actual spin.
    lines.forEach((path, index) => {
      if (path.length < 6) return;
      const xyz: number[] = [],
        uv: number[] = [];
      let distance = 0;
      for (let j = 0; j < path.length; j += 3) {
        const lo = Math.max(0, j - 3),
          hi = Math.min(path.length - 3, j + 3);
        const dx = path[hi] - path[lo],
          dz = path[hi + 2] - path[lo + 2];
        const len = Math.max(0.00001, Math.hypot(dx, dz));
        const width = index ? 0.006 : 0.0075;
        distance += Math.hypot(path[j] - path[lo], path[j + 2] - path[lo + 2]);
        for (const side of [-1, 1]) {
          xyz.push(
            path[j] - (side * width * dz) / len,
            R * 0.88,
            path[j + 2] + (side * width * dx) / len,
          );
          uv.push(side, distance);
        }
      }
      const geom = new T.BufferGeometry(),
        indices: number[] = [];
      for (let i = 2; i < xyz.length / 3; i += 2)
        indices.push(i - 2, i - 1, i, i, i - 1, i + 1);
      geom.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
      geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geom.setIndex(indices);
      const mat = new T.ShaderMaterial({
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
        uniforms: {
          tint: { value: new T.Color(index ? 0xffd158 : 0xffffff) },
          target: { value: index },
          start: {
            value:
              !index && ghost.length && !predictTarget
                ? distance - R
                : distance + 0.1,
          },
        },
        vertexShader: `varying vec2 u;
        void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 u;
        uniform vec3 tint;uniform int target;uniform float start;
        void main(){
          if(u.y>start || (target==1 && fract(u.y*23.)>.65))discard;
          float s=abs(u.x);
          float core=1.-smoothstep(.45,.72,s);
          gl_FragColor=vec4(mix(vec3(.012,.023,.055),tint,core),mix(.32,.96,core));
          #include <colorspace_fragment>
        }`,
      });
      mat.forceSinglePass = true;
      this.guides.add(new T.Mesh(geom, mat));
    });
    if (ghost.length) {
      for (const [inner, outer, color, opacity] of [
        [0, R, 0xffffff, 0.12],
        [R - 0.005, R + 0.005, 0x072038, 0.54],
        [R - 0.003, R + 0.003, 0xffffff, 1],
      ]) {
        const ring = new T.Mesh(
          new T.RingGeometry(inner, outer, 40),
          new T.MeshBasicMaterial({
            color,
            transparent: true,
            opacity,
            depthWrite: false,
            side: T.DoubleSide,
          }),
        );
        ring.rotation.x = -PI / 2;
        ring.position.set(ghost[0], R, ghost[1]);
        ring.renderOrder = this.guides.children.length + 1;
        this.guides.add(ring);
      }
    }
  }
  burst(x: number, y: number, color: number, count = 12) {
    if (!this.fx) return;
    const budget = Math.min(count, 36 - this.sparks.children.length);
    for (let i = 0; i < budget; i++) {
      let o = new T.Mesh(
        new T.OctahedronGeometry(0.006),
        new T.MeshBasicMaterial({
          color,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      o.position.set(x, 0.06, y);
      o.userData.v = new V(
        Math.random() - 0.5,
        Math.random() * 0.72,
        Math.random() - 0.5,
      );
      o.scale.set(1, 1, 3.5);
      o.lookAt(o.position.clone().add(o.userData.v));
      o.userData.life = 0.18 + Math.random() * 0.17;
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
      this.shaft.material.map?.dispose();
      this.shaft.material.dispose();
      this.shaft.material = cueModel(this.cueId);
      this.halo.material.color.set(cueColors[this.cueId]);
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
      this.theme && !this.felt
        ? themes[this.theme][0]
        : fabric(this.venue, r.boss, this.felt),
    );
    this.cushion.color.copy(this.cloth.color).multiplyScalar(0.67);
    this.caps.forEach(
      (o, j) => (o.visible = r.boss === 0 && j % 3 === r.turn % 3),
    );
    this.shadows.count = 0;
    this.mesh.forEach((o, i) => {
      let b = B[i],
        ring = this.rings[i];
      ring.visible = false;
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
      let k = b.n ? b.n + "-" + b.m : "white-" + this.whiteId;
      if (!this.atlas.has(k)) this.atlas.set(k, resin(skin(b, this.whiteId)));
      o.material = this.atlas.get(k)!;
      o.visible = true;
      o.scale.setScalar(1);
      // Interpolate the two most recent simulation positions, except after a teleport.
      let blend =
        Math.hypot(b.x - b.prevX, b.y - b.prevY) < 0.04
          ? this.interpolation
          : 1;
      let x = blend === 1 ? b.x : b.prevX + (b.x - b.prevX) * blend;
      let y = blend === 1 ? b.y : b.prevY + (b.y - b.prevY) * blend;
      o.position.set(x, R, y);
      this.shadows.setMatrixAt(
        this.shadows.count++,
        this.shadowPose.setPosition(x + 0.006, 0.001, y - 0.005),
      );
      if (o.userData.ball !== b) {
        o.rotation.set(-PI / 2, 0, innerHeight > innerWidth ? PI / 2 : 0);
        o.userData.ball = b;
      }
      let axis = new V(b.v, b.s, -b.u),
        len = axis.length();
      if (len) o.rotateOnWorldAxis(axis.normalize(), (elapsed * len) / R);
      const specialRing = r.special >= 0 && (!i || r.target === i);
      if (specialRing || b.m || b.enchant || r.locked === i || b.mag > 0) {
        ring.visible = true;
        ring.position.set(x, 0.003, y);
        (ring.material as T.MeshBasicMaterial).color.set(
          specialRing
            ? r.special === 2
              ? "#72ffff"
              : "#ffd266"
            : r.locked === i
              ? "#ffff55"
              : b.enchant
                ? "#ffcf61"
                : ballColor(b),
        );
      }
    });
    if (this.shock.visible) {
      const radius = this.shock.scale.x + elapsed * 2.6;
      this.shock.scale.setScalar(radius);
      this.shock.material.opacity = Math.max(0, 1 - radius / 0.85);
      this.shock.visible = r.special === 1 && radius < 0.85;
    }
    this.shadows.instanceMatrix.needsUpdate = true;
    for (let o of [...this.sparks.children] as T.Mesh[]) {
      o.position.addScaledVector(o.userData.v, elapsed);
      o.userData.v.y -= elapsed * 2.2;
      o.scale.multiplyScalar(1 - elapsed * 2);
      o.userData.life -= elapsed;
      (o.material as T.MeshBasicMaterial).opacity = Math.min(
        1,
        o.userData.life * 5,
      );
      if (o.position.y < 0 || o.userData.life <= 0) {
        this.sparks.remove(o);
        o.geometry.dispose();
        (o.material as T.Material).dispose();
      }
    }
    this.guides.visible = ready;
    this.cue.visible = pull !== null;
    this.cueShadow.visible = this.cue.visible;
    if (pull !== null) {
      const b = B[0];
      const tip = cuePose(b.x, b.y, a, this.contactX, this.contactY, pull);
      this.cue.position.set(tip.x, tip.y, tip.z);
      this.cue.rotation.set(0, -a, -tip.pitch, "YXZ");
      this.cueShadow.position.set(tip.x, 0.003, tip.z);
      this.cueShadow.rotation.set(-PI / 2, -a, 0, "YXZ");
      this.cueShadow.scale.x = Math.cos(tip.pitch);
      this.halo.visible = this.fx && this.charge > 0;
      this.halo.scale.setScalar(0.055 + this.charge * 0.12);
      this.halo.material.opacity = 0.27 + this.charge * 0.57;
      this.flash.visible = this.halo.visible && this.charge > 0.2;
      this.flash.scale.setScalar(this.charge * 0.215);
      this.flash.material.rotation = a * 0.3 + this.charge * 0.7;
      this.glints.forEach((o, i) => {
        o.visible = this.flash.visible;
        if (!o.visible) return;
        const t = (this.charge * 1.7 + 0.5 * i) % 1;
        o.position.set(-0.88 + 0.8 * t, 0.017, 0);
        o.scale.setScalar(0.14 * Math.sin(PI * t));
        o.material.rotation = 0.35 + 2 * t;
        o.material.color.copy(this.halo.material.color);
      });
    }
    if (this.closeUp) this.followPocket(this.closeUp, B[0]);
    this.wakes.update(
      B,
      this.mesh,
      elapsed,
      this.cueId,
      this.fx && !ready && (!this.closeUp || this.closeUp.mix < 0.6),
    );
    this.gl.render(this.scene, this.cam);
  }
}
