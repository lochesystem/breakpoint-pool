import type { Event } from "./physics";

export const defaults = {
  orbit: 0,
  classic: 0,
  cpu: 0,
  double: 0,
  bank: 0,
  series: 0,
  boss: 0,
  cue: 0,
  table: 0,
  stamp: 0,
};
export type Career = typeof defaults;
type Stats = {
  pots: number;
  tables: number;
  best: number;
  seen: number[];
  won: number;
};
type Slot = "cue" | "table" | "stamp";
type Metric =
  | Exclude<keyof Career, Slot>
  | "pots"
  | "tables"
  | "best"
  | "relics"
  | "won"
  | "all";
type Trophy = [
  metric: Metric,
  target: number,
  slot: Slot,
  skin: number,
  name: string,
  pt: string,
  en: string,
];

export const awards: Trophy[] = [
  [
    "pots",
    1,
    "stamp",
    1,
    "Polaris",
    "Encaçape a primeira bola no Roguelike.",
    "Sink your first ball in Roguelike.",
  ],
  [
    "tables",
    1,
    "cue",
    1,
    "Brasa",
    "Vença uma mesa no Roguelike.",
    "Clear a Roguelike table.",
  ],
  [
    "classic",
    3,
    "table",
    1,
    "Riviera",
    "Encaçape 3 bolas sem falta no Clássico.",
    "Pot 3 balls without fouling in Classic.",
  ],
  [
    "bank",
    1,
    "stamp",
    2,
    "Origami",
    "Encaçape uma bola após ela tocar a tabela, sem falta.",
    "Bank an object ball into a pocket without fouling.",
  ],
  [
    "double",
    2,
    "cue",
    2,
    "Aurora",
    "Encaçape 2 bolas na mesma tacada, sem falta.",
    "Pot 2 balls with one legal shot.",
  ],
  [
    "boss",
    1,
    "table",
    2,
    "Imperial",
    "Derrote um chefe no Roguelike.",
    "Beat a Roguelike boss.",
  ],
  [
    "series",
    3,
    "stamp",
    3,
    "Tridente",
    "Pontue com encaçapadas em 3 tacadas seguidas sem falta no Roguelike.",
    "Pot on 3 consecutive clean shots in Roguelike.",
  ],
  [
    "cpu",
    1,
    "cue",
    3,
    "Vórtice",
    "Vença a CPU no Clássico.",
    "Beat the CPU in Classic.",
  ],
  [
    "relics",
    10,
    "table",
    3,
    "Kyoto",
    "Descubra 10 relíquias diferentes.",
    "Discover 10 different relics.",
  ],
  [
    "best",
    3000,
    "cue",
    4,
    "Supernova",
    "Faça 3.000 pontos em uma tacada no Roguelike.",
    "Score 3,000 in one Roguelike shot.",
  ],
  [
    "tables",
    24,
    "stamp",
    4,
    "Coroa",
    "Vença 24 mesas somando suas partidas.",
    "Clear 24 tables across runs.",
  ],
  [
    "won",
    1,
    "table",
    4,
    "Eclipse",
    "Complete as 24 mesas em uma partida.",
    "Clear all 24 tables in one run.",
  ],
  [
    "all",
    12,
    "cue",
    5,
    "Prisma",
    "Conquiste os 12 troféus originais.",
    "Collect the 12 original trophies.",
  ],
  [
    "orbit",
    10,
    "stamp",
    5,
    "Galáxia",
    "Complete a fase 10 de Órbita.",
    "Clear Orbit stage 10.",
  ],
  [
    "orbit",
    60,
    "cue",
    6,
    "Cosmos",
    "Complete as 60 fases de Órbita.",
    "Clear all 60 stages of Orbit.",
  ],
];
export function progress(s: Stats, p: Career) {
  const metrics = {
    ...p,
    pots: s.pots,
    best: s.best,
    tables: s.tables,
    relics: s.seen.length,
    won: s.won,
    all: 0,
  };
  // A completed campaign always includes a boss.
  if (s.won) metrics.boss = 1;
  const values = awards.map(([key, goal]) => Math.min(goal, metrics[key]));
  // Keep Prisma and its original requirements for existing saves.
  const mastery = awards.findIndex(([key]) => key === "all");
  values[mastery] = values
    .slice(0, mastery)
    .filter((v, i) => v === awards[i][1]).length;
  return values;
}
export function record(
  p: Career,
  events: Pick<Event, "kind" | "i">[],
  classic: boolean,
) {
  if (events.some((e) => e.kind === "pot" && !e.i)) return;
  const rail = new Set<number>(),
    pots = new Set<number>();
  for (const e of events) {
    if (e.kind === "rail") rail.add(e.i);
    if (e.kind === "pot") {
      pots.add(e.i);
      if (rail.has(e.i)) p.bank = 1;
    }
  }
  if (classic) p.classic += pots.size;
  p.double = Math.max(p.double, pots.size);
}
export function equip(p: Career, values: number[], i: number) {
  if (!awards[i]) return;
  const [, goal, slot, id] = awards[i];
  if (values[i] === goal) p[slot] = p[slot] === id ? 0 : id;
}
