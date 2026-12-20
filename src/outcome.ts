import { setup, type Run } from "./run";

export type Rescue = "use1" | "special" | "undo" | "extra";
export function rescues(g: Run, before: Run | null) {
  const actions: Rescue[] = [];
  if (g.phase !== "play" || g.shots > 0 || g.score >= g.goal) return actions;
  if (g.items[1] > 0) actions.push("use1");
  if (g.cue === 6 && g.special === "ready") actions.push("special");
  if (g.mods.includes(8) && !g.used && before && before.shots > 0)
    actions.push("undo");
  if (g.mods.includes(9) && g.money >= 4) actions.push("extra");
  return actions;
}

// An extra shot after potting the last ball needs a fresh rack, not a new level.
export function replenish(g: Run) {
  if (g.shots > 0 && g.score < g.goal && g.B.slice(1).every((b) => b.out)) {
    const rack = { ...g };
    setup(rack);
    g.B = rack.B;
    return true;
  }
  return false;
}
