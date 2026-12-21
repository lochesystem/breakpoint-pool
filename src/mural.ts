import {
  Capacitor,
  registerPlugin,
  type PluginListenerHandle,
} from "@capacitor/core";

// Coordinates in the original screen print, at half resolution.
const width = 701,
  height = 561;
const dog = `M440 348L458 266L463 258Q429 248 470 207L473 194Q435 189 426 172Q420 160 483 144L494 124Q477 130 480 114Q483 95 514 88Q539 73 555 77Q560 76 562 82L582 105Q613 107 618 126Q626 148 643 164Q675 197 637 224Q664 216 677 237L701 268V371H440Z`;
const player = `M0 356L53 356L74 323L62 321Q54 334 39 332L31 323Q13 326 8 307L17 274Q38 213 39 185L43 172L39 162L52 165L47 159L65 166L91 168L113 159L133 171L152 173Q146 140 162 103L224 157L247 139L236 153L269 149L346 104Q343 162 323 194L359 196L344 214L365 209L343 227Q365 231 373 272L412 322L387 346L385 357L701 348V561H0Z`;
const balls = `M0 392Q23 359 63 374Q97 385 90 421Q89 433 76 443L98 450Q47 462 0 454Z M551 391C540 350 606 334 608 379L605 393L610 400Q580 407 547 401Z M701 392Q666 372 633 394Q579 431 625 479L597 485Q626 498 701 496Z`;
const front = `M0 484C80 440 198 467 221 561H0Z M364 561C323 490 379 409 447 407C517 405 566 474 539 547L606 561Z`;

// Extend the ink underneath occluding edges. At maximum tilt the planes
// reveal only a narrow border, so no second copy of a face can show through.
function bleed(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.resetTransform();
  ctx.globalCompositeOperation = "destination-over";
  for (const n of [1, 2, 4, 8, 16]) {
    ctx.drawImage(ctx.canvas, n, 0);
    ctx.drawImage(ctx.canvas, -n, 0);
    ctx.drawImage(ctx.canvas, 0, n);
    ctx.drawImage(ctx.canvas, 0, -n);
  }
  ctx.restore();
}
function split(image: HTMLImageElement) {
  const stack = document.createElement("div");
  stack.className = "depth";
  function layer(
    name: string,
    x: number,
    y: number,
    w: number,
    h: number,
    path?: string,
  ) {
    const canvas = document.createElement("canvas");
    canvas.className = name;
    canvas.width = w * 2;
    canvas.height = h * 2;
    canvas.style.cssText =
      "left:" +
      (x / width) * 100 +
      "%;top:" +
      (y / height) * 100 +
      "%;width:" +
      (w / width) * 100 +
      "%;height:" +
      (h / height) * 100 +
      "%";
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(2, 0, 0, 2, -x * 2, -y * 2);
    ctx.save();
    if (path) ctx.clip(new Path2D(path));
    ctx.drawImage(image, 0, 0, width, height);
    ctx.restore();
    stack.append(canvas);
    return ctx;
  }
  function clear(ctx: CanvasRenderingContext2D, path: string) {
    ctx.globalCompositeOperation = "destination-out";
    const shape = new Path2D(path);
    ctx.fill(shape);
    ctx.lineWidth = 7;
    ctx.lineJoin = "round";
    ctx.stroke(shape);
    ctx.globalCompositeOperation = "source-over";
  }
  const hall = layer("hall", 0, 0, width, 390);
  clear(hall, dog);
  clear(hall, player);
  // Thin whiskers and the loose strands between the ears need extra clearance.
  clear(
    hall,
    "M218 164L255 139L265 159Z M311 237L370 204L343 235Z M314 179L362 198L311 202Z",
  );
  // Continue the pool lamp's falloff under the silhouettes. Texture the
  // uncovered slivers so they blend with the screen print at deep tilts.
  hall.save();
  hall.globalCompositeOperation = "destination-over";
  const glow = hall.createRadialGradient(330, 30, 46, 330, 30, 191);
  glow.addColorStop(0, "#547254");
  glow.addColorStop(0.45, "#263f3c");
  glow.addColorStop(1, "#10172b");
  const grain = document.createElement("canvas");
  grain.width = grain.height = 96;
  const noise = grain.getContext("2d")!;
  const dots = noise.createImageData(96, 96);
  for (let i = 0; i < dots.data.length; i += 4) {
    const v = ((Math.imul(i + 31, i * 3571 + 113) >>> 0) % 997) / 997;
    dots.data.fill(v < 0.8 ? 0 : 255, i, i + 3);
    dots.data[i + 3] = v < 0.8 ? v * 110 : (v - 0.8) * 130;
  }
  noise.putImageData(dots, 0, 0);
  hall.resetTransform();
  hall.fillStyle = hall.createPattern(grain, "repeat")!;
  hall.fillRect(0, 0, hall.canvas.width, hall.canvas.height);
  hall.scale(2, 2);
  hall.fillStyle = glow;
  hall.fillRect(0, 0, width, 390);
  hall.restore();
  const rival = layer("rival", 420, 72, 281, 300, dog);
  // The bottom of the dog is behind the rail on the next plane.
  rival.drawImage(image, 880, 684, 522, 12, 440, 348, 261, 23);
  const table = layer("player", 0, 100, width, 461);
  clear(table, balls);
  clear(table, front);
  // Continue the felt through the gaps behind the moving balls.
  table.save();
  table.globalCompositeOperation = "destination-over";
  for (let y = 388; y < height; y += 52) {
    for (let x = 0; x < width; x += 80)
      table.drawImage(image, 480, 994, 160, 104, x, y, 80, 52);
  }
  table.restore();
  bleed(table);
  table.globalCompositeOperation = "destination-in";
  table.fill(new Path2D(player));
  layer("stripes", 0, 350, width, 155, balls);
  layer("eight", 0, 405, width, 156, front);
  return stack;
}

type Gravity = { x: number; y: number; z?: number };
const sensor = registerPlugin<{
  addListener(
    event: "tilt",
    cb: (v: Gravity) => void,
  ): Promise<PluginListenerHandle>;
  enabled(opts: { on: boolean }): Promise<void>;
}>("MenuTilt");
const native = () => Capacitor.isPluginAvailable("MenuTilt");
export function screenTilt(x: number, y: number, angle: number): Gravity {
  const a = (angle * Math.PI) / 180;
  return {
    x: x * Math.cos(a) - y * Math.sin(a),
    y: x * Math.sin(a) + y * Math.cos(a),
  };
}

export function watchMenu(
  home: HTMLElement,
  modal: HTMLElement,
  reduced: MediaQueryList,
) {
  let active = false,
    stack: HTMLElement | undefined,
    cached: HTMLElement | undefined;
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    frame = 0,
    last = 0,
    base: Gravity | undefined;
  let listener: Promise<PluginListenerHandle> | undefined;
  const picture = new Image();
  picture.src = "./rivals.webp";
  function draw(time: number) {
    const k = 1 - Math.exp(-Math.min(60, time - last) / 112);
    last = time;
    x += (tx - x) * k;
    y += (ty - y) * k;
    const close = Math.max(Math.abs(tx - x), Math.abs(ty - y)) < 0.002;
    if (close) {
      x = tx;
      y = ty;
    }
    stack?.style.setProperty("--dx", String(x));
    stack?.style.setProperty("--dy", String(y));
    frame = close ? 0 : requestAnimationFrame(draw);
  }
  function move(h: number, v: number) {
    if (!active || !Number.isFinite(h + v)) return;
    tx = Math.max(-1, Math.min(1, h));
    ty = Math.max(-1, Math.min(1, v));
    if (!frame && Math.max(Math.abs(tx - x), Math.abs(ty - y)) > 0.012)
      frame = requestAnimationFrame(draw);
  }
  function tilt(sample: Gravity) {
    if (!active || !Number.isFinite(sample.x + sample.y)) return;
    const point = screenTilt(
      sample.x,
      sample.y,
      screen.orientation?.angle ?? window.orientation ?? 0,
    );
    if (sample.z != null) point.y = Math.atan2(point.y, sample.z);
    base ??= point;
    const soft = (n: number) => Math.sign(n) * Math.max(0, Math.abs(n) - 0.014);
    move(soft(point.x - base.x) * 5.6, soft(point.y - base.y) * 6);
  }
  function orientation(e: DeviceOrientationEvent) {
    if (e.gamma == null || e.beta == null) return;
    const beta = (e.beta * Math.PI) / 180;
    tilt({
      x: Math.sin((e.gamma * Math.PI) / 180) * Math.cos(beta),
      y: Math.sin(beta),
      z: Math.cos((e.gamma * Math.PI) / 180) * Math.cos(beta),
    });
  }
  function pointer(e: PointerEvent) {
    if (e.pointerType === "mouse")
      move((2 * e.clientX) / innerWidth - 1, (2 * e.clientY) / innerHeight - 1);
  }
  function center() {
    move(0, 0);
  }
  function reset() {
    base = undefined;
    center();
  }
  async function listen() {
    if (!native()) {
      window.addEventListener("deviceorientation", orientation);
      return;
    }
    try {
      listener ??= sensor.addListener("tilt", tilt);
      await listener;
      if (active) await sensor.enabled({ on: true });
    } catch {
      if (active) window.addEventListener("deviceorientation", orientation);
    }
  }
  function sync() {
    const mural = home.querySelector<HTMLElement>(".mural");
    const on =
      !!mural &&
      home.style.display !== "none" &&
      !modal.childElementCount &&
      !document.hidden &&
      !reduced.matches &&
      !document.querySelector("dialog[open]");
    if (on === active && (!on || stack?.parentElement === mural)) return;
    active = on;
    home.classList.toggle("drifting", on);
    if (!on) {
      cancelAnimationFrame(frame);
      frame = 0;
      x = y = tx = ty = 0;
      base = undefined;
      stack?.remove();
      stack = undefined;
      window.removeEventListener("deviceorientation", orientation);
      window.removeEventListener("pointermove", pointer);
      if (listener) void sensor.enabled({ on: false }).catch(() => {});
      return;
    }
    if (picture.naturalWidth && CSS.supports("width", "1cqw")) {
      cached ??= split(picture);
      stack = cached;
      stack.style.cssText = "";
      mural.append(stack);
    }
    window.addEventListener("pointermove", pointer);
    void listen();
  }
  picture.onload = sync;
  const observer = new MutationObserver(sync);
  observer.observe(home, {
    childList: true,
    attributes: true,
    attributeFilter: ["style"],
  });
  observer.observe(modal, { childList: true });
  observer.observe(document.body, { childList: true });
  document.addEventListener("visibilitychange", sync);
  document.documentElement.addEventListener("pointerleave", center);
  screen.orientation?.addEventListener("change", reset);
  window.addEventListener("orientationchange", reset);
  reduced.addEventListener("change", sync);
  sync();
}
