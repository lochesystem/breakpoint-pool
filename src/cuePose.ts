import { W, H, R } from "./physics";

// World units are metres. The cue points along local +X, with the butt uphill.
// Solve clearance at impact, then slide along that same axis for the whole stroke.
export function cuePose(
  x: number,
  z: number,
  a: number,
  side: number,
  top: number,
  pull: number,
) {
  const c = Math.cos(a),
    s = Math.sin(a);
  // Keep room for the ferrule even when aiming parallel to a frozen rail.
  let lateral = side * 0.016;
  function fit(offset: number, distance: number) {
    if (offset > 0 && offset > distance) lateral *= Math.max(0, distance) / offset;
  }
  fit(-lateral * s, W - x - 0.019);
  fit(lateral * s, W + x - 0.019);
  fit(lateral * c, H - z - 0.019);
  fit(-lateral * c, H + z - 0.019);
  const px = x - lateral * s,
    pz = z + lateral * c;
  let up = 0.003 + top * 0.016,
    pitch = 0.075;
  const limit = 1.14;
  function rail(gap: number, approach: number, height: number) {
    if (approach <= 0 || gap > 1.72) return;
    // Project the rail's upper inside corner onto the normal to the shaft.
    // Allow for the tip, the brass rings and the taper along the shaft.
    const margin = 0.0105 + 0.009 * (gap + height - R + 0.02);
    const run = (gap - margin) / approach;
    const rise = height + margin - R;
    if (run > 1.6) return;
    // With a ball tight against the cushion a low strike can be unreachable.
    // Raise only the displayed contact point, never the requested game spin.
    const need = rise * Math.cos(limit) - run * Math.sin(limit);
    up = Math.max(up, Math.min(0.009, need));
    const angle = Math.atan2(rise, run) - Math.asin(up / Math.hypot(run, rise));
    pitch = Math.max(pitch, Math.min(limit, angle));
  }
  function edge(gap: number, approach: number) {
    rail(gap - 0.005, approach, 0.039);
    rail(gap + 0.025, approach, 0.059);
  }
  edge(W + px, c);
  edge(W - px, -c);
  edge(H + pz, s);
  edge(H - pz, -s);
  const cos = Math.cos(pitch),
    sin = Math.sin(pitch);
  const travel = Math.sqrt(R * R - lateral * lateral - up * up) + pull;
  const back = travel * cos - up * sin;
  return {
    x: px - back * c,
    y: R + travel * sin + up * cos,
    z: pz - back * s,
    pitch,
  };
}
