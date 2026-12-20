import { rarity, relics } from "./run";

// Pairs are tactical suggestions, never additional modifiers.
export const pairs: [number, number, string, string][] = [
  [
    0,
    22,
    "Mire no grupo. A atração aproxima as bolas para uma carambola.",
    "Aim into a cluster. Attraction draws targets closer for a combo shot.",
  ],
  [
    1,
    14,
    "Use o rebote mais forte para mandar uma colorida à caçapa pela tabela.",
    "Use the stronger rebound to bank an object ball into a pocket.",
  ],
  [
    2,
    38,
    "Jogue pelo próximo ângulo. Encaçape sem falta duas vezes seguidas para ativar a dupla.",
    "Set up the next angle. Two clean scoring shots in a row trigger both.",
  ],
  [
    3,
    29,
    "Com menos atrito, procure uma caçapa a pelo menos um metro da bola.",
    "With less friction, pick a pocket at least one metre from the ball.",
  ],
  [
    4,
    39,
    "Mire na caçapa central de cima. A atração e a boca maior ajudam no corte.",
    "Cut toward the top middle pocket. Its pull and wider capture radius help.",
  ],
  [
    5,
    28,
    "Derrube a primeira perto de outra caçapa. A onda pode garantir a segunda.",
    "Pot near another pocket. The shock wave can send a second ball home.",
  ],
  [
    6,
    24,
    "Use o embalo da branca para atingir outra bola. O seguro cobre a penalidade em pontos.",
    "Carry the cue ball into a second target. Insurance covers the scratch penalty.",
  ],
  [
    7,
    37,
    "Abra um grupo com força. Cada bola extra encaçapada rende mais 45 pontos.",
    "Split a cluster hard. Every extra ball you sink adds 45 points.",
  ],
  [
    8,
    33,
    "Se a moeda falhar, rebobine para buscar mais pontos na própria jogada.",
    "If the coin misses, rewind for a better shot.",
  ],
  [
    9,
    36,
    "Guarde os $4 da vitória para comprar uma tacada na próxima mesa.",
    "Save the $4 reward to buy another shot at the next table.",
  ],
  [
    10,
    11,
    "Procure a 7. Ela soma 777 pontos e também ativa o bônus das ímpares.",
    "Look for the 7. It adds 777 points and triggers the odd-ball bonus.",
  ],
  [
    12,
    21,
    "Passe de 80% na puxada para somar o bônus à tacada turbinada.",
    "Pull past 80% to add the bonus to your boosted shot.",
  ],
  [
    13,
    20,
    "Alinhe de frente e use menos de 45% de força para controlar a posição da branca.",
    "Line up straight and stay below 45% to control the cue ball.",
  ],
  [
    15,
    31,
    "Use a previsão para escolher uma trajetória direta, sem tabela.",
    "Use the preview to find a direct line without a bank.",
  ],
  [
    16,
    32,
    "A tacada extra compensa o custo do contrato em cada mesa.",
    "The extra shot offsets the contract cost on every table.",
  ],
  [
    17,
    23,
    "Guarde a 8 para a última tacada. Junte os multiplicadores ×3 e ×4.",
    "Save the 8 for the last shot to combine the ×3 and ×4 multipliers.",
  ],
  [
    18,
    19,
    "Encaçape cedo e acumule até $30 para aumentar o bônus por dólar.",
    "Pot early and bank up to $30 to grow your cash bonus.",
  ],
  [
    25,
    26,
    "Abra o jogo em grupos mistos. Lisas e listradas dão pontos extras.",
    "With both, solids and stripes each award extra points.",
  ],
  [
    27,
    35,
    "Use o desconto para trocar o material das bolas e aumentar o multiplicador.",
    "Use the discount to upgrade ball materials and raise your multiplier.",
  ],
  [
    30,
    34,
    "Na abertura ainda sobram mais tacadas. Acerte a primeira para dobrar o bônus.",
    "Your first shot has the most shots left. Sink it to double the bonus.",
  ],
];
export function pairing(id: number, en: boolean) {
  const [a, b, pt, english] = pairs.find(([a, b]) => id === a || id === b)!;
  return { mate: id === a ? b : a, tip: en ? english : pt };
}
export function printInfo(id: number, en: boolean) {
  const tier = rarity(id);
  const name = (
    en
      ? ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"]
      : ["Comum", "Incomum", "Rara", "Épica", "Lendária", "Mítica"]
  )[tier];
  const tone = [
    "#ffedbf",
    "#70edbc",
    "#76d2ff",
    "#d2a3ff",
    "#ffbe44",
    "#ff7994",
  ][tier];
  return { name, tone, tier, number: String(id + 1).padStart(2, "0") };
}
export const art = (i: number) =>
  `<i class="art" style="background-image:url(./perks${Math.floor(i / 20)}.webp);background-position:${(i % 5) * 25}% ${(Math.floor((i % 20) / 5) * 100) / 3}%"></i>`;
export function printFace(i: number, en: boolean) {
  const { number, tone, name, tier } = printInfo(i, en);
  return `<span class="printFace tier${tier}" style="--foil:${tone}"><span class="serial"><b>№ ${number}</b><i>◆</i></span>${art(i)}<strong>${relics[i][0]}</strong><small>${name}</small></span>`;
}
