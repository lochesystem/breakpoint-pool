import type { Run } from "./run";
import { offerPrice } from "./house";

export const specials = [
  [
    "Tudo ou nada",
    "Dobre os pontos da tacada. Se não encaçapar, recupere a tacada.",
    "Double the shot score. If nothing drops, recover the shot.",
  ],
  [
    "Impacto orbital",
    "O primeiro impacto espalha as bolas próximas em uma onda de choque.",
    "The first hit blasts nearby balls away.",
  ],
  [
    "Mira fantasma",
    "Escolha uma bola. A branca atravessa obstáculos até acertá-la. A caçapa depende do ângulo.",
    "Pick a ball. The cue ball phases through obstacles to hit it. A pot depends on the angle.",
  ],
  [
    "Jardim lunar",
    "As caçapas abertas atraem as bolas coloridas em movimento por até 5 segundos.",
    "Open pockets pull moving object balls toward them for up to 5 seconds.",
  ],
  [
    "Aríete",
    "Branca com 4× a massa normal. Uma encaçapada de tabela triplica os pontos da tacada.",
    "4× normal cue mass. A bank pot triples the shot score.",
  ],
  [
    "Cofre aberto",
    "Ganhe mais $10 por bola encaçapada nesta tacada.",
    "Earn an extra $10 per ball potted on this shot.",
  ],
  [
    "Segundo fôlego",
    "Receba duas tacadas extras nesta mesa, inclusive na última chance.",
    "Gain two extra shots on this table, even at your last chance.",
  ],
  [
    "Presa dupla",
    "Multiplique por 3 os pontos da tacada, ou por 5 se encaçapar duas ou mais bolas.",
    "Triple this shot's score, or multiply it by 5 for two or more pots.",
  ],
];
export const refillPrice = (g: Run) => offerPrice(g, 12);
export function refill(g: Run) {
  if (
    g.phase !== "shop" ||
    g.score < g.goal ||
    g.refilled ||
    g.special !== "spent" ||
    g.money < refillPrice(g)
  )
    return false;
  g.money -= refillPrice(g);
  g.refilled = true;
  g.special = "ready";
  return true;
}
export function activate(g: Run, target = -1) {
  if (g.phase !== "play" || g.special !== "ready" || (!g.shots && g.cue !== 6))
    return false;
  if (g.cue === 2 && (target < 1 || !g.B[target] || g.B[target].out))
    return false;
  if (g.cue === 6) {
    g.shots += 2;
    g.special = "spent";
  } else g.special = "armed";
  return true;
}
