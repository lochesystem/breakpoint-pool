import type { Run } from "./run";

// Stable keys are stored in saves. Three different kinds of cost where possible.
export const house = {
  felt: [
    "table",
    "Pano pesado",
    "Heavy felt",
    "+20% de atrito. As bolas param antes.",
    "20% more friction. Balls stop earlier.",
  ],
  chalk: [
    "table",
    "Giz gasto",
    "Worn chalk",
    "O efeito aplicado pelo taco diminui 30%.",
    "Cue spin drops by 30%.",
  ],
  fog: [
    "table",
    "Neblina",
    "Fog",
    "Mira da branca 35% mais curta e sem marca de contato.",
    "35% shorter cue guide with no contact marker.",
  ],
  power: [
    "table",
    "Braço cansado",
    "Tired arm",
    "O taco perde 15% de potência.",
    "Cue power drops by 15%.",
  ],
  rent: [
    "money",
    "Aluguel",
    "Rent",
    "Cada vitória rende $2 a menos.",
    "Earn $2 less per win.",
  ],
  market: [
    "money",
    "Inflação",
    "Inflation",
    "Cada compra na aba Ofertas custa $1 a mais.",
    "Every purchase in Offers costs $1 more.",
  ],
  reroll: [
    "money",
    "Blefe caro",
    "Costly bluff",
    "Renovar ofertas custa $4 em vez de $2.",
    "Refreshing offers costs $4 instead of $2.",
  ],
  interest: [
    "money",
    "Cofre lacrado",
    "Sealed vault",
    "Sem juros sobre o saldo ao vencer uma mesa.",
    "No interest on savings when clearing a table.",
  ],
  scratch: [
    "score",
    "Falta grave",
    "Foul play",
    "Encaçapar a branca custa mais 150 pontos. Seguro ainda protege.",
    "A scratch costs 150 extra points. Insurance still works.",
  ],
  target: [
    "score",
    "Sarrafo alto",
    "High bar",
    "Todas as metas sobem 15%.",
    "All targets increase by 15%.",
  ],
  opener: [
    "score",
    "Partida fria",
    "Cold start",
    "A primeira tacada de cada mesa rende 25% menos pontos.",
    "The first shot of each table scores 25% less.",
  ],
  smash: [
    "score",
    "Mão pesada",
    "Heavy hand",
    "Acima de 80% de força, a tacada rende 30% menos pontos.",
    "Shots above 80% power score 30% less.",
  ],
} as const;
export type RuleKey = keyof typeof house;
export const keys = Object.keys(house) as RuleKey[];
export function stacks(g: Run, key: RuleKey) {
  return g.house.filter((k) => k === key).length;
}
export function houseDraft(g: Run) {
  let pool = keys.filter((k) => !g.house.includes(k));
  // Only endless play can exhaust the unique deck. These effects scale independently.
  for (const k of ["target", "scratch", "opener"] as const)
    if (pool.length < 3 && !pool.includes(k)) pool.push(k);
  let state = (g.seed ^ Math.imul(g.level + 1, 0x9e3779b1)) >>> 0;
  const result: RuleKey[] = [];
  while (result.length < 3) {
    const different = pool.filter(
      (k) => !result.some((r) => house[r][0] === house[k][0]),
    );
    const available = different.length ? different : pool;
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const pick = available[Math.floor((state / 4294967296) * available.length)];
    result.push(pick);
    pool = pool.filter((k) => k !== pick);
  }
  return result;
}
export function pendingRule(g: Run) {
  return g.phase === "house" && g.level % 3 === 2 && g.score >= g.goal;
}
export function chooseRule(g: Run, index: number) {
  if (!pendingRule(g)) return false;
  const key = houseDraft(g)[index];
  if (!key) return false;
  g.house.push(key);
  g.phase = "shop";
  return true;
}
export const rerollPrice = (g: Run) => (g.house.includes("reroll") ? 4 : 2);
export const offerPrice = (g: Run, base: number) =>
  Math.max(
    1,
    base - (g.mods.includes(35) ? 2 : 0) + Number(g.house.includes("market")),
  );
export const powerScale = (g: Run) => (g.house.includes("power") ? 0.85 : 1);
export const spinScale = (g: Run) => (g.house.includes("chalk") ? 0.7 : 1);
