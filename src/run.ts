import { stacks, house, type RuleKey } from "./house";
import { make, free, rules, Ball, Event, holes } from "./physics";
export const relics = [
  [
    "Magnetar",
    "Colisões atraem bolas por 0,48 s",
    "Hits pull nearby balls for 0.48 s",
  ],
  ["Diamante", "Restituição nas tabelas de 96,5%", "96.5% rail restitution"],
  ["Dominó", "+0,12× por colisão, até 10", "+0.12× per hit, up to 10"],
  ["Lua", "36% menos atrito", "36% less friction"],
  [
    "Órbita",
    "A caçapa de cima no centro atrai bolas",
    "Upper middle pocket attracts balls",
  ],
  [
    "Supernova",
    "Encaçapadas geram uma onda de força",
    "Pots emit a shock wave",
  ],
  [
    "Espectro",
    "A branca mantém impulso no primeiro impacto",
    "Cue keeps momentum on first hit",
  ],
  [
    "Mitose",
    "Primeiro impacto forte duplica uma bola se houver espaço",
    "First strong hit clones a ball if space permits",
  ],
  ["Rebobinar", "Desfaça uma tacada por mesa", "Undo one shot per table"],
  ["Sangue", "Compre uma tacada por $4", "Buy an extra shot for $4"],
  ["Sete", "Bola 7 vale +777", "Ball 7 gives +777"],
  ["Paridade", "+0,5× por par e $1 por ímpar", "+0.5× per even and $1 per odd"],
  ["Turbo", "+30% de potência", "+30% power"],
  ["Geada", "A branca para no primeiro contato", "Stop cue at first contact"],
  ["Ricochete", "+35 por tabela, até 10", "+35 per bank, up to 10"],
  [
    "Telescópio",
    "Ative a linha dourada para 2 tacadas por mesa",
    "Activate the gold line for 2 shots per table",
  ],
  ["Maré", "+1 tacada por mesa", "+1 shot per table"],
  ["Coragem", "Dobra na última tacada", "Double on final shot"],
  ["Midas", "+$2 por bola", "+$2 per pot"],
  ["Economia", "+10 por dólar até $30", "+10 per dollar up to $30"],
  ["Precisão", "+0,8× abaixo de 45% de força", "+0.8× below 45% power"],
  ["Impacto", "+0,7× acima de 80% de força", "+0.7× above 80% power"],
  ["Carambola", "+1× com 3 colisões", "+1× with 3 hits"],
  ["Eclipse", "Bola 8 triplica o total", "Ball 8 triples the total"],
  ["Seguro", "Ignora a penalidade da branca", "Ignore scratch penalty"],
  ["Tinta", "+80 por lisa", "+80 per solid"],
  ["Listras", "+90 por listrada", "+90 per stripe"],
  ["Estrela", "+1× por bola especial", "+1× per special ball"],
  ["Gêmeos", "Duplas valem mais 2×", "Extra 2× on multi-pots"],
  [
    "Régua",
    "+100 por metro da branca, até 5 m",
    "+100 per cue metre up to 5 m",
  ],
  ["Abertura", "Primeira tacada vale 2×", "First shot scores double"],
  ["Foco", "+150 sem tabelas", "+150 with no banks"],
  [
    "Contrato",
    "+2× mas perde uma tacada por mesa",
    "+2× but lose a shot per table",
  ],
  ["Caos", "+300 com seis colisões", "+300 with six hits"],
  ["Fôlego", "+35 por tacada restante", "+35 per shot left"],
  ["Desconto", "Loja custa $2 a menos", "Shop costs $2 less"],
  ["Reserva", "+$4 ao vencer uma mesa", "+$4 on table clear"],
  ["Centelha", "+45 por bola", "+45 per pot"],
  ["Veludo", "+1× sem falta", "+1× without a scratch"],
  ["Vórtice", "Raio de captura +9 mm", "Capture radius +9 mm"],
];
export const cues = [
  ["Classic", "Força e efeito padrão", "Standard power and spin"],
  ["Comet", "+30% de força", "+30% power"],
  ["Oracle", "Mira longa com tabelas da branca", "Long cue guide with banks"],
  ["Lotus", "+60% de efeito", "+60% spin"],
  ["Titan", "Branca com +45% de massa", "Cue ball mass +45%"],
  ["Jackpot", "+$2 por bola", "+$2 per pot"],
  ["Zen", "+1 tacada, −20% de força", "+1 shot, −20% power"],
  ["Viper", "+0,5× por bola", "+0.5× per pot"],
];
export const materials = [
  ["Resina", "Padrão", "Standard"],
  ["Aço", "80% mais massa", "80% more mass"],
  ["Vidro", "+2× ao encaçapar", "+2× on pot"],
  ["Ouro", "+$4 ao encaçapar", "+$4 on pot"],
  ["Ímã", "Atrai após colisão", "Attracts on contact"],
  ["Plasma", "Explode ao cair", "Shockwave on pot"],
  ["Gelo", "Para a bola que a atinge", "Stops the striking ball"],
  ["Vampiro", "Absorve velocidade", "Absorbs speed"],
  ["Prisma", "+350 pontos", "+350 points"],
  [
    "Quantum",
    "Troca de posição uma vez ao ser atingida",
    "Swaps position once when struck",
  ],
  [
    "Cristal",
    "Duplica no impacto forte com espaço livre",
    "Clones on a hard hit if space permits",
  ],
];
export const bosses = [
  [
    "The Void",
    "Duas caçapas bloqueadas mudam a cada tacada",
    "Two blocked pockets shift after each shot",
  ],
  ["Iceberg", "45% menos atrito", "45% less friction"],
  [
    "Magnet",
    "Campo móvel atrai bolas em movimento",
    "Moving field attracts rolling balls",
  ],
  [
    "Collector",
    "A bola marcada vale 3×. Outras valem metade.",
    "Marked ball scores 3×. Others score half.",
  ],
  [
    "Mirror",
    "Rebatedor central e tabelas elásticas",
    "Center bumper and elastic rails",
  ],
  [
    "Taxman",
    "Pague $1 por tacada ou perca 20% dos pontos da jogada",
    "Pay $1 per shot or lose 20% of shot score",
  ],
  ["Eclipse", "Mira curta", "Short guide"],
  ["Singularity", "Atração central durante 3,2 s", "Center gravity for 3.2 s"],
];
export function rng(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export const rarity = (id: number) =>
  id === 32 ? 5 : [5, 7, 8, 13, 39].includes(id) ? 4 : (id * 17 + 1) % 4;
export function fresh(seed: number, cue = 0, hard = false) {
  return {
    seed,
    cue,
    starter: cue,
    loadout: 0,
    hard,
    level: 0,
    money: 6,
    score: 0,
    total: 0,
    goal: 330,
    scope: 2,
    scoped: false,
    shots: 6,
    turn: 0,
    mods: [] as number[],
    house: [] as RuleKey[],
    slots: 5,
    deck: Array.from({ length: 15 }, (_, i) => ({
      n: i + 1,
      m: 0,
      enchant: 0,
    })),
    B: [] as Ball[],
    phase: "play",
    offer: [] as number[],
    roll: 0,
    risk: false,
    used: false,
    boost: false,
    items: [0, 0, 0, 0, 0, 0],
    slick: false,
    portal: false,
    best: 0,
    pots: 0,
  };
}
export type Run = ReturnType<typeof fresh>;
export const boss = (g: Run) =>
  g.level % 3 === 2 ? Math.floor(g.level / 3) % 8 : -1;
export function setup(g: Run) {
  let rand = rng(g.seed + g.level * 1517),
    pool = g.deck.slice(),
    num = Math.min(6 + Math.floor(g.level / 3), pool.length, 13);
  // Reserve one shot corridor. The tutorial keeps its original fixed arrangement.
  let pocket = g.level ? Math.floor(rand() * 6) : 1;
  if (boss(g) === 0 && pocket % 3 === 0) pocket = 1;
  let [px, py] = holes[pocket];
  let cx = g.level
    ? px
      ? -Math.sign(px) * (0.25 + rand() * 0.45)
      : (rand() > 0.5 ? 1 : -1) * (0.32 + rand() * 0.54)
    : -0.64;
  let cy = g.level ? -Math.sign(py) * (0.21 + rand() * 0.22) : 0.33;
  let fraction = g.level ? 0.52 + rand() * 0.22 : 0.35 / 0.64;
  let length = Math.hypot(px - cx, py - cy);
  if (boss(g) === 4 && Math.abs(cx * py - cy * px) / length < 0.15) {
    cy = Math.sign(py) * 0.16;
    length = Math.hypot(px - cx, py - cy);
  }
  g.B = [make(cx, cy)];
  for (let i = 0; i < num; i++) {
    let { n, m, enchant } = pool.splice(Math.floor(rand() * pool.length), 1)[0];
    let x = cx + (px - cx) * fraction,
      y = cy + (py - cy) * fraction;
    if (i) {
      for (let j = 0; j < 200; j++) {
        x = rand() * 2.16 - 1.08;
        y = rand() * 1.02 - 0.51;
        if (
          Math.abs((y - cy) * (px - cx) - (x - cx) * (py - cy)) / length >
            0.105 &&
          Math.hypot(x, y) > 0.18 &&
          free(g.B, x, y)
        )
          break;
      }
    }
    g.B.push({ ...make(x, y, n, m), enchant: enchant || 0 });
  }
  Object.assign(g, objective(g));
  g.scope = 2;
  g.scoped = false;
  g.score = g.turn = 0;
  g.used = g.boost = g.portal = g.slick = false;
  g.phase = "play";
}
export function config(g: Run) {
  let r = rules();
  r.portal = !!g.portal;
  if (g.slick) r.friction = 0.57;
  if (g.house.includes("felt")) r.friction *= 1.2;
  r.mods = g.mods;
  r.turn = g.turn;
  r.boss = boss(g);
  r.mass = g.cue === 4 ? 1.45 : 1;
  if (r.boss === 3) r.locked = g.B.findIndex((b) => !b.out && b.n > 0);
  if (r.boss === 4) {
    r.bumper = true;
    r.bounce = 0.965;
  }
  return r;
}
export function tally(g: Run, events: Event[], power: number, en = false) {
  const t = (pt: string, english: string) => (en ? english : pt);
  const gains = new Map<string, number[]>();
  function gain(name: string, b = 0, m = 0, c = 0) {
    let v = gains.get(name) || [0, 0, 0];
    gains.set(name, [v[0] + b, v[1] + m, v[2] + c]);
    base += b;
    mult += m;
    cash += c;
  }

  let h = (i: number) => g.mods.includes(i),
    pots = events.filter((e) => e.kind === "pot" && e.i).map((e) => g.B[e.i]),
    scratch = g.B[0].out;
  let rails = events.filter((e) => e.kind === "rail" && e.f > 0.08),
    hits = events.filter((e) => e.kind === "hit").length;
  let n = pots.length,
    base = 0,
    mult = 1,
    cash = 0,
    labels: string[] = [];
  function add(id: number, b: number, m = 0, c = 0) {
    if (h(id) && (b || m || c)) {
      gain(relics[id][0], b, m, c);
    }
  }
  for (let b of pots) {
    gain(t("Bolas", "Balls"), 100 + 10 * b.n);
    if (b.enchant)
      gain(
        t("Encanto", "Enchant"),
        b.enchant === 3 ? 120 : 0,
        b.enchant === 2 ? 0.65 : 0,
        b.enchant === 1 ? 2 : 0,
      );
    if ([2, 3, 8].includes(b.m))
      gain(
        materials[b.m][0],
        b.m === 8 ? 350 : 0,
        b.m === 2 ? 2 : 0,
        b.m === 3 ? 4 : 0,
      );
    if (b.n === 7) add(10, 777);
    add(11, 0, b.n % 2 ? 0 : 0.5, b.n % 2);
    add(18, 0, 0, 2);
    add(b.n > 8 ? 26 : 25, b.n > 8 ? 90 : 80);
    if (b.m) add(27, 0, 1);
    add(37, 45);
    if (g.cue === 5) gain("Jackpot", 0, 0, 2);
    if (g.cue === 7) gain("Viper", 0, 0.5);
  }
  if (!rails.length) {
    gain(t("Direta", "Direct"), 25);
    add(31, 150);
  }
  if (
    n &&
    !scratch &&
    events.some((e) => e.kind === "hit" && !e.i && e.stop) &&
    hits === 1
  ) {
    gain(t("Parada perfeita", "Perfect stop"), 45);
  }
  if (n && pots.some((b) => b.n === 8) && rails.length >= 2) {
    gain("Blackout", 0, 1);
  }
  if (rails.length)
    gain(t("Tabelas", "Banks"), 0, new Set(rails.map((e) => e.j)).size * 0.5);
  if (hits > 1) gain(t("Colisões", "Hits"), 50 * Math.min(6, hits - 1));
  if (n > 1) {
    add(28, 0, 2);
    if (pots.slice(1).every((b, i) => b.n === pots[i].n + 1)) {
      gain(t("Sequência", "Sequence"), 0, 2);
    }
  }

  if (hits >= 3) {
    add(22, 0, 1);
  }
  if (hits >= 6) add(33, 300);
  add(2, 0, 0.12 * Math.min(hits, 10));
  add(14, 35 * Math.min(10, rails.length));
  add(19, 10 * Math.min(30, g.money));
  add(power < 45 ? 20 : power > 80 ? 21 : -1, 0, power < 45 ? 0.8 : 0.7);
  add(29, Math.floor(100 * Math.min(5, g.B[0].dist)));
  add(32, 0, 2);
  add(34, 35 * g.shots);
  if (!scratch) add(38, 0, 1);
  function factor(name: string, x: number) {
    mult *= x;
    labels.push(name + " ×" + Number(x.toFixed(4)));
  }
  if (n > 1) factor("Combo", 2 ** Math.min(3, n - 1));
  if (g.boost) factor(t("Dobrar", "Double"), 2);
  if (h(17) && !g.shots) factor(relics[17][0], 2);
  if (h(30) && !g.turn) factor(relics[30][0], 2);
  if (h(23) && pots.some((b) => b.n === 8)) factor(relics[23][0], 3);
  if (!g.turn && g.house.includes("opener"))
    factor(house.opener[en ? 2 : 1], 0.75 ** stacks(g, "opener"));
  if (power > 80 && g.house.includes("smash"))
    factor(house.smash[en ? 2 : 1], 0.7);
  if (boss(g) === 3)
    factor(
      bosses[3][0],
      events.some(
        (e) =>
          e.kind === "pot" &&
          e.i === g.B.findIndex((b) => b.n && (!b.out || pots.includes(b))),
      )
        ? 3
        : 0.5,
    );
  if (boss(g) === 5) {
    if (g.money) g.money--;
    else factor(bosses[5][0], 0.8);
  }
  for (const [name, [b, m, c]] of gains) {
    labels.unshift(
      [
        name,
        b ? "+" + b + " pts" : "",
        m ? "+" + Number(m.toFixed(2)) + "×" : "",
        c ? "+$" + c : "",
      ]
        .filter(Boolean)
        .join(" "),
    );
  }
  if (!n) {
    cash = base = 0;
    labels = [];
  }
  let penalty = scratch && !h(24) ? 100 + 150 * stacks(g, "scratch") : 0;
  let points = Math.round(base * mult) - penalty;
  if (scratch)
    labels.push(
      h(24)
        ? t("Seguro ativado", "Insured")
        : (g.house.includes("scratch")
            ? house.scratch[en ? 2 : 1]
            : t("Branca", "Scratch")) +
            " −" +
            penalty +
            " pts",
    );
  g.score = Math.max(0, g.score + points);
  g.best = Math.max(g.best, points);
  g.money += cash;
  g.boost = false;
  g.pots += n;
  g.turn++;
  if (scratch) {
    for (let x = -0.64; x < 1.1; x += 0.08)
      if (free(g.B, x, 0.31)) {
        g.B[0] = make(x, 0.31);
        break;
      }
  }
  for (let b of g.B) b.dist = 0;
  return { points, base, mult, cash, penalty, n, labels: [...new Set(labels)] };
}
export function offers(g: Run) {
  let rand = rng(g.seed + g.level * 977 + g.roll * 113),
    pool = relics.map((_, i) => i).filter((i) => !g.mods.includes(i));
  g.offer = Array.from(
    { length: 3 },
    () => pool.splice(Math.floor(rand() * pool.length), 1)[0],
  );
  g.offer.push(40 + Math.floor(rand() * 8), 49 + Math.floor(rand() * 10));
}
export function reward(g: Run) {
  return (
    5 -
    (g.house.includes("rent") ? 2 : 0) +
    g.shots +
    (g.house.includes("interest") ? 0 : Math.min(5, Math.floor(g.money / 5))) +
    (g.mods.includes(36) ? 4 : 0) +
    (g.risk ? 7 : 0) +
    (boss(g) >= 0 ? 6 : 0) +
    Math.min(6, Math.floor((g.score - g.goal) / 200))
  );
}

export function objective(g: Run) {
  const shots =
    Math.max(3, 6 - Math.floor(g.level / 12)) +
    +g.mods.includes(16) -
    +g.mods.includes(32) +
    +(g.cue === 6) -
    +g.risk;
  const goal =
    Math.round(
      ((330 + g.level * 75 + g.level * g.level * 4) *
        (1 + 0.15 * stacks(g, "target")) *
        (g.hard ? 1.4 : 1) *
        (g.risk ? 1.25 : 1) *
        (boss(g) >= 0 ? 1.18 : 1)) /
        10,
    ) * 10;
  return { goal, shots };
}
export function armScope(g: Run) {
  if (
    !g.mods.includes(15) ||
    g.scope <= 0 ||
    g.scoped ||
    g.phase !== "play" ||
    !g.shots
  )
    return false;
  g.scoped = true;
  return true;
}
export function spendScope(g: Run) {
  if (g.scoped) g.scope = Math.max(0, g.scope - 1);
  g.scoped = false;
}
export function mayAdvance(g: Run) {
  return g.score >= g.goal && ["shop", "route", "won"].includes(g.phase);
}
