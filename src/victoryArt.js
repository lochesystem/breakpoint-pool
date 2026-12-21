// Isolated procedural renderer. No save, input or audio access.
export function createVictoryArt(
  c,
  profile,
  fur,
  accent,
  bossLabel,
  en,
  mode = "win",
  id = 0,
) {
  const g = c.getContext("2d"),
    K = "#0b0b1b",
    W = "#fff1c2",
    Y = "#ffbf35",
    R = "#ee3925",
    M = "#65f7d0",
    L = "#993032",
    A = Math.PI * 2;
  let t = 0;
  const badge = mode !== "loss" && mode !== "win";
  const dizzy = () => mode === "loss" && t >= 1.98 && t < 3.48;
  const upset = () =>
    mode === "miss" || mode === "scratch" || (mode === "loss" && t < 3.48);
  const { sin, cos, pow } = Math,
    clamp = (x) => Math.max(0, Math.min(1, x)),
    s = (a, b, x = t) => clamp((x - a) / (b - a)),
    e = (a, b, x = t) => 1 - (1 - s(a, b, x)) ** 3,
    sm = (a, b, x = t) => {
      let u = s(a, b, x);
      return u * u * (3 - 2 * u);
    },
    rng = (i) => Math.abs(sin(i * 21.343 + 33) * 8732) % 1;
  function tr(x = 0, y = 0, z = 1, a = 0, h = z) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(z, h);
  }
  function end() {
    g.restore();
  }
  function grad(a, b, c, d, ...f) {
    let j = g.createLinearGradient(a, b, c, d);
    f.forEach((v, i) => j.addColorStop(i / (f.length - 1), v));
    return j;
  }
  function rect(x, y, w, h, f) {
    g.fillStyle = f;
    g.fillRect(x, y, w, h);
  }
  function fill(p, f, l = 0, k = K) {
    if (f) {
      g.fillStyle = f;
      g.fill(p);
    }
    if (l) {
      g.lineWidth = l;
      g.strokeStyle = k;
      g.stroke(p);
    }
  }
  function path(d, f, l, k) {
    fill(new Path2D(d), f, l, k);
  }
  function oval(x, y, r, f, l, k, h = r, a = 0) {
    let p = new Path2D();
    p.ellipse(x, y, r, h, a, 0, A);
    fill(p, f, l, k);
  }
  function line(x, y, a, b, w, k) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(a, b);
    g.strokeStyle = k;
    g.lineWidth = w;
    g.stroke();
  }
  function txt(v, x, y, h, col, l = 0, k = K, font = "Bangers") {
    g.font = h + 'px "' + font + '"';
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (l) {
      g.strokeStyle = k;
      g.lineWidth = l;
      g.strokeText(v, x, y, 516);
    }
    g.fillStyle = col;
    g.fillText(v, x, y, v === bossLabel ? 279 : 516);
  }
  function star(x, y, r, f = W, a = 0) {
    tr(x, y, r / 40, a);
    path("M0 -49 Q3 -4 34 0 Q3 4 0 49 Q-3 4 -34 0 Q-3 -4 0 -49", f);
    end();
  }
  const breed = (profile.dog ? 4 : 0) + (profile.breed ?? 0),
    face = profile.face,
    gear = profile.accessory;
  const F = fur,
    V = tint(F, W, 0.23),
    D = tint(F, K, 0.47),
    B = tint(F, K, 0.72),
    H = tint(F, W, 0.64);
  if (badge)
    return () => {
      g.setTransform(
        c.width / 430,
        0,
        0,
        c.height / 430,
        c.width * 0.46,
        c.height * 0.56,
      );
      g.lineJoin = g.lineCap = "round";
      const color =
        mode === "combo"
          ? Y
          : mode === "pot"
            ? M
            : mode === "miss"
              ? "#a0b5ed"
              : "#ff7174";
      oval(16, -20, 194, K, 10, color);
      tr(0, 0, 1.02, upset() ? 0.13 : -0.13);
      head(1, upset() ? -13 : 12, 1, 0);
      end();
      if (mode === "combo" || mode === "pot") star(-111, 79, 46, Y, 0.15);
      if (mode !== "pot")
        txt(
          mode === "scratch" ? "!" : mode === "miss" ? "?" : "!!",
          154,
          -121,
          122,
          color,
          13,
        );
    };
  let paper = document.createElement("canvas");
  paper.width = paper.height = 180;
  let b = paper.getContext("2d");
  for (let i = 0; i < 32400; i++) {
    b.fillStyle = rng(i) > 0.5 ? "#fff4c51c" : "#04032126";
    b.fillRect(i % 180, (i / 180) | 0, 1, 1);
  }
  for (let i = 0; i < 30; i++)
    for (let j = 0; j < 30; j++) {
      b.beginPath();
      b.arc(i * 6 + (j % 2) * 3, j * 6, 1.18, 0, A);
      b.fillStyle = "#09091f29";
      b.fill();
    }
  let texture = g.createPattern(paper, "repeat");
  function burst(x, y, warm = false, speed = 0) {
    rect(
      0,
      0,
      540,
      960,
      warm
        ? grad(0, 0, 80, 960, "#ae162e", "#ff9324", "#c52222")
        : grad(0, 0, 60, 960, "#081226", "#11505a", "#080f23"),
    );
    tr(x, y, 1, t * 0.045);
    for (let i = 0; i < 114; i++) {
      let a = (i * A) / 114;
      let r = 50 + 450 * ((rng(i) - ((speed * t) % 1) + 1) % 1);
      tr(0, 0, 1, a);
      path(
        "M" + r + " 0L1300 -" + (20 + rng(i + 47) * 56) + "L1300 16Z",
        i % 3 == 1 ? "#08081843" : warm ? "#fff08b88" : "#4de7cd4f",
      );
      end();
    }
    end();
  }
  function tint(a, b, u) {
    return (
      "#" +
      [1, 3, 5]
        .map((i) =>
          Math.round(
            parseInt(a.slice(i, i + 2), 16) * (1 - u) +
              parseInt(b.slice(i, i + 2), 16) * u,
          )
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  }
  function ears(side, ear) {
    const flop = breed === 4 || breed === 6;
    let wag = sin(8 * t + side) * 0.06 + (t > 5.2 ? 0.13 * sin(15 * t) : 0);
    tr(
      side * (flop ? 97 : 88),
      flop ? -48 : -68,
      side,
      ear * side + wag * (flop ? 1 : breed === 2 ? 1.3 : 0.43),
      1,
    );
    if (flop) {
      let d =
        breed === 4
          ? "M-32 -23Q40 -51 61 27Q92 173 46 191Q-13 206 -23 124Q-25 29 -44 3Z"
          : "M-29 -25Q72 -53 77 85L61 71L73 121L52 109Q6 177 -25 106Q-48 36 -29 -25Z";
      path(d, grad(0, -23, 20, 150, D, F, D), 8);
      path("M-18 -15Q45 -40 50 47Q32 1 1 12L23 18L-6 27Z", V);
      path("M-21 5Q-5 25 4 104L-9 74L-9 115Q-28 63 -21 5Z", B);
      if (breed === 4) path("M55 32Q86 165 40 178Q69 164 55 32Z", H);
    } else if (breed === 5) {
      path("M-42 5Q-28 -136 37 -122Q98 -106 50 39Z", F, 9);
      path("M-23 -5Q-1 -106 37 -105Q72 -93 40 19L19 -6L31 -26Z", "#cd685b", 5);
    } else {
      const long = breed === 2 || breed === 7;
      tr(0, 0, long ? 1.2 : 1, 0, long ? 1.15 : 1);
      path(
        long
          ? "M-50 8Q-43 -47 81 -128Q112 -31 44 53Z"
          : "M-53 5Q-12 -75 57 -110Q84 -9 38 41Z",
        F,
        8,
      );
      path(
        long
          ? "M-22 -6Q4 -52 70 -107Q83 -20 31 22Q41 -27 21 -17Z"
          : "M-32 -1L49 -94L36 8L18 -18L11 0Z",
        grad(0, -104, 10, 8, "#ffb270", "#cc4944", "#831e38"),
        3,
      );
      if (breed === 1) path("M17 -77L74 -150L63 -109L88 -121L51 -65Z", F, 4);
      path("M-37 -5L49 -94L-13 -19Z", W);
      end();
    }
    end();
  }
  function eyes(blink, look) {
    const dog = breed >= 4,
      joy = face === 2,
      strict = face === 1;
    for (let side of [-1, 1]) {
      const far = side > 0,
        wide = breed === 7 || breed === 3;
      tr(far ? 88 : -16, far ? 0 : 4, far ? -0.79 : 1, far ? -0.12 : 0.08, 1);
      let a = joy ? -0.12 : strict ? 0.34 : 0.15;
      tr(0, 1, 1, a, Math.max(0.04, blink) * (wide ? 1.17 : 1));
      if (dizzy()) {
        oval(0, 0, 30, W, 5);
        for (let k of [-1, 1]) line(-15, k * 15, 15, -k * 15, 9, K);
      } else if (mode === "scratch" || (mode === "loss" && t < 1.98)) {
        oval(0, 0, 32, W, 5);
        oval(1, -10, 8, K);
      } else if (mode === "combo" || (joy && t > 5.2)) {
        path("M-39 9Q0 -38 35 7Q0 -11 -39 16Z", K, 5);
      } else {
        const eye =
          joy || wide
            ? "M-39 -3Q-12 -40 24 -17Q42 -2 28 16Q-20 35 -39 -3Z"
            : "M-43 -17Q-14 -25 37 2Q9 40 -43 -17Z";
        path(eye, dog ? "#fff5d3" : breed === 3 ? "#64e9f5" : Y, 5);
        g.save();
        g.clip(new Path2D(eye));
        let x = look * (far ? -0.59 : 0.7) + 5;
        oval(x, 1, dog ? 18 : 12, K, 2, K, 24);
        oval(x - 5, -4, 4, "#ffffff");
        end();
      }
      end();
      path(
        strict
          ? "M-57 -42L39 -5L27 -2L-42 -23Z"
          : joy
            ? "M-41 -29Q-9 -57 22 -34Q-12 -45 -41 -22Z"
            : "M-48 -28Q-3 -44 31 -12Q-6 -27 -48 -21Z",
        K,
        3,
      );
      end();
    }
  }
  function grin(x, y, w, smile, dog) {
    tr(x, y, w, 0, 1);
    if (upset()) {
      if (mode === "scratch" || dizzy()) oval(0, 12, 15, K, 3, K, 19);
      else path("M-34 17Q-5 -8 29 12", null, 7);
    } else if (mode === "combo" || face === 2) {
      path("M-48 -5Q-7 9 41 -4Q14 73 -26 43Z", K, 5);
      path("M-20 25Q6 14 23 25Q6 68 -20 37Z", "#f55868", 3);
      line(2, 25, 1, 36, 2, "#a22b42");
    } else if (face === 1) {
      path(t > 5.6 ? "M-42 -2Q-18 14 17 0" : "M-38 7Q-17 1 25 5", null, 5);
    } else {
      path(
        "M-59 " + -16 * smile + "Q-17 10 24 0Q-23 46 -59 " + -16 * smile + "Z",
        W,
        5,
      );
      path("M-66 1L-56 -19L-45 -16Z", K);
    }
    end();
  }
  function head(blink, look, smile, ear) {
    let dog = breed >= 4,
      cat = breed < 4,
      flop = breed === 4 || breed === 6,
      joy = face === 2;
    let phase = t > 5.2 ? e(5.2, 5.65) : 0;
    let wobble =
      (breed === 7 ? sin(t * 61) * 0.047 : 0) +
      (joy ? 0.08 : 0.032) * sin(11 * t) * phase;
    if (breed === 3) blink *= 0.68 + 0.21 * sin(6 * t);
    if (breed === 2) ear += 0.12 * sin(t * 22);
    const scale = [1, 0.95, 0.92, 0.97, 0.95, 0.99, 0.96, 0.89][breed];
    tr(breed === 4 ? -21 : 0, breed === 4 ? -12 : 0, scale, wobble);
    if (breed === 1) {
      tr(-15, 36, 1, 0.05 * sin(12 * t));
      path(
        "M-131 -58L-191 22L-159 11L-187 88L-156 69L-130 140L-116 105L-51 165L-61 126L17 168L41 131L74 148L120 78L136 97L162 -11Z",
        grad(0, -50, 0, 163, F, V, D),
        8,
      );
      path("M-168 38L-88 53L-142 62L-99 96L-87 77L-22 135L-59 75Z", H);
      end();
    }
    ears(1, ear);
    if (!flop) ears(-1, ear);
    const shapes = [
      "M-134 -32L-167 -49L-149 -5L-183 -18Q-163 12 -120 18L-166 24L-108 57L-138 67Q-49 74 -3 111Q60 136 122 78L153 47L131 40L153 21L119 20Q126 -95 55 -106L19 -111L35 -133L-26 -113L-21 -130Q-102 -115 -134 -32Z",
      "M-129 -40L-166 -56L-155 -14L-186 -31L-147 31L-174 34L-106 67L-117 92L-46 96L19 133L70 110L128 95L119 69L160 41L142 12L159 2L126 -24Q116 -117 13 -111L33 -137L-43 -112L-37 -129Q-120 -93 -129 -40Z",
      "M-117 -34Q-81 -126 28 -115Q105 -115 124 -37L117 23L132 45L87 96Q45 151 2 107L-102 42Z",
      "M-133 -22Q-112 -119 0 -117Q115 -125 129 -24L151 17L137 16L160 52L128 51L129 79Q25 167 -93 92L-152 74L-136 53L-167 36L-145 10L-158 6Z",
      "M-126 -7Q-116 -117 -3 -110Q89 -113 119 -16L142 48L83 112Q-38 134 -105 63Z",
      "M-140 -19Q-129 -117 -14 -109Q110 -135 132 -24L142 58Q127 131 49 123L-66 116Q-154 89 -140 -19Z",
      "M-136 -23Q-109 -111 -23 -104L-22 -124L20 -112L17 -131L62 -101Q130 -68 128 -14L135 36L121 32L125 73L107 64Q41 152 -54 101L-78 125L-79 93L-130 76L-119 61L-156 32Z",
      "M-124 -30Q-96 -127 15 -123Q105 -126 129 -42L140 39Q100 99 36 114Q-73 101 -122 42Z",
    ];
    path(shapes[breed], grad(-25, -107, -69, 88, V, F, D), 8);
    path("M-116 -43Q-83 -109 -8 -104L-47 -96L-28 -91Q-73 -85 -116 -43Z", H);
    if (breed === 0 || breed === 1)
      path(
        "M-130 -14L-46 12L-107 11L-57 39L-110 38L-57 62L-118 49L-148 29L-104 31Z",
        V,
      );
    if (breed === 3 || breed === 7)
      path(
        "M-76 -18Q-59 -69 15 -36L44 -95L66 -35Q114 -63 122 -6L96 36L37 77L-54 37Z",
        breed === 3 ? B : H,
      );
    if (breed === 2 || breed === 5) {
      for (let j = 0; j < 3; j++) {
        tr(7, -90 + 16 * j, 1, 0, 1);
        path("M-70 10Q-39 -4 -5 5T78 10", null, 3, D);
        end();
      }
      path("M-98 6L-56 32L-91 24L-69 49Z", D);
    }
    if (flop) ears(-1, ear);
    if (breed === 4) {
      oval(-16, -29, 21, "#ffb962", 0, K, 9, -0.12);
      oval(88, -31, 14, "#ffb962", 0, K, 8);
    }
    eyes(blink, look);
    if (cat) {
      path(
        "M-55 40Q-3 47 24 31L53 41Q94 16 119 52L106 85Q77 126 32 117L-20 94L-11 82L-53 61L-30 63Z",
        grad(
          -22,
          33,
          105,
          84,
          breed === 2 ? V : "#f0a569",
          breed === 2 ? H : W,
        ),
        4,
      );
      if (breed === 1)
        path(
          "M-39 64L-68 73L-21 84L-27 101L15 94L55 124L95 93L139 91L108 56Z",
          H,
          3,
        );
      line(56, 49, 54, 70, 4, K);
      path("M32 38Q55 28 79 37L56 57Z", K, 4);
      path("M39 38L64 37L51 44Z", "#ed8d79");
      grin(50, 68, 0.96, smile, false);
      for (let i = 0; i < 3; i++) {
        path(
          "M14 " +
            (48 + i * 5) +
            "Q-60 " +
            (32 + i * 6) +
            " -" +
            (150 - i * 11) +
            " " +
            (31 + i * 25),
          null,
          2,
          i === 1 ? W : B,
        );
        line(93, 54 + i * 4, 170, 35 + i * 25, 2, B);
      }
    } else {
      const flat = breed === 5,
        long = breed === 4;
      if (flat) {
        let puff = s(2.4, 3.6) * s(3.68, 3.62);
        oval(34, 84, 78, D, 6, K, 43);
        for (let x of [-9, 78]) oval(x, 60, 57 + 10 * puff, H, 5, K, 47);
        path("M23 4L40 -41L57 5L74 38L12 42Z", H);
      } else {
        let reach = long ? 188 : breed === 6 ? 151 : 118;
        path(
          "M-36 28Q5 19 56 36L" +
            reach +
            " 20Q" +
            (reach + 8) +
            " 71 99 99Q34 144 -30 82Z",
          grad(-35, 50, 112, 90, long ? "#e58644" : V, H),
          6,
        );
      }
      let x = flat ? 36 : long ? 168 : breed === 6 ? 131 : 97,
        y = flat ? 38 : 24;
      tr(x, y, flat ? 1.1 : 1, -0.1);
      path("M-33 -8Q-9 -26 29 -10Q36 3 8 24Q-11 29 -33 -8Z", K, 4);
      oval(-6, -7, 14, "#66617a", 0, K, 4);
      end();
      for (let i = 0; i < 3; i++)
        oval(x - 44 + i * 11, 52 + (i % 2) * 5, 2.3, D);
      grin(
        flat ? 37 : long ? 88 : 54,
        flat ? 87 : 70,
        flat ? 0.85 : long ? 1.38 : 1,
        smile,
        true,
      );
    }
    if (gear === 0) {
      let x = flop ? -133 : -129,
        y = flop ? 72 : -55;
      tr(x, y, 1, 0.27 * sin(11 * t));
      oval(0, 0, 15, null, 13, K, 22);
      oval(0, 0, 15, null, 7, Y, 22);
      star(-10, 14, 10);
      end();
    }
    if (gear === 2) {
      tr(16, -111 + 4 * sin(10 * t), 1, 0.14);
      path("M-61 9L-83 -65L-36 -40L0 -95L36 -40L77 -69L61 9Z", Y, 7);
      path("M-57 -5L56 -5L59 -17L-63 -17Z", "#f08a20");
      path("M-13 -42L1 -62L15 -42L0 -22Z", R, 4);
      star(-58, -45, 15);
      end();
    }
    if (gear === 1) glasses();
    end();
  }

  function glasses() {
    tr(5, -71, 1, 0.14);
    path("M-134 31L-66 -17L-61 -3L-132 43Z", Y, 5);
    line(-2, -2, 77, -5, 17, K);
    line(-2, -2, 77, -5, 8, Y);
    for (let i = 0; i < 2; i++) {
      tr(i ? 87 : -11, i ? -3 : 0, i ? 0.78 : 1, -0.2, 1);
      oval(0, 0, 47, K, 9, K, 35);
      oval(0, 0, 45, grad(0, -35, 0, 35, "#423e66", "#0c0e20"), 7, Y, 32);
      path("M-38 -7Q-27 -28 9 -27L-23 10ZM-16 15L18 -23L26 -19Z", "#83cabc");
      path("M-40 -7Q-30 -27 2 -26L-26 -3Z", W);
      end();
    }
    end();
  }
  function shirt() {
    path(
      "M-77 -67L79 -56L102 0Q209 38 221 141L192 332H-189L-203 105Q-167 27 -92 5Z",
      grad(-142, 50, 156, 235, R, "#ce2234", "#78152a"),
      8,
    );
    path("M-78 -76L72 -70L88 18L11 133L-96 22Z", F, 8);
    path("M-77 -8L-11 30L-25 8L40 51L8 120Z", V);
    for (let i of [-1, 1]) {
      tr(0, 0, i, 0, 1);
      path("M64 35L104 29L78 328H33Z", W, 5);
      path("M88 43L95 39L68 330H57Z", R);
      path("M66 -1L122 -21L158 74L79 62L12 139Z", Y, 8);
      path("M111 -10L146 60L71 49L30 105L72 -1Z", R);
      path("M115 157L203 102L172 139L195 132L100 202Z", "#801228");
      end();
    }
    for (let y of [160, 217, 274]) oval(8, y, 7, Y, 4);
  }
  function paw(x, y, a, z = 1) {
    tr(x, y, z, a);
    oval(0, 4, 42, F, 6, K, 35);
    for (let j = 0; j < 3; j++) {
      tr(-23 + j * 21, -12 + Math.abs(j - 1) * 6, 1, 0.13);
      oval(0, 0, 14, V, 4, K, 29);
      path("M-10 -7Q-7 -27 7 -24L-6 -16Z", "#9a6174");
      oval(2, 16, 10, "#ebbf85", 2, K, 11);
      end();
    }
    end();
  }
  function cue(x, y, a, z = 1) {
    tr(x, y, z, a);
    path(
      "M-10 0L-22 805L22 805L10 0Z",
      grad(-18, 0, 18, 0, "#ae5731", W, accent),
      5,
    );
    rect(-10, 0, 20, 15, M);
    rect(-10, 14, 20, 10, K);
    for (let i = 0; i < 11; i++)
      rect(-17, 385 + i * 24, 34, 19, i % 2 ? K : accent);
    end();
  }
  function flecks(x, y, n, u, color) {
    for (let i = 0; i < n; i++) {
      let a = rng(i * 7) * A,
        d = (100 + 500 * rng(i + 41)) * u;
      tr(x + cos(a) * d, y + sin(a) * d + u * u * 195, 1, a);
      rect(
        0,
        0,
        3 + 25 * rng(i) * Math.max(0, 1 - u),
        2 + 3 * rng(i + 63),
        i % 3 ? color : W,
      );
      end();
    }
  }
  function ball(x, y, r, black, angle = 0, shadow = true) {
    tr(x, y, r / 80);
    if (shadow) oval(6, 66, 88, "#01071999", 0, K, 25);
    let j = g.createRadialGradient(-26, -44, 1, 0, -12, 98);
    (black
      ? ["#51526c", "#26263e", "#09091c", "#080815", "#485562"]
      : ["#fffef2", "#fff7da", "#ffdf9c", "#ac5732", "#fcb84b"]
    ).forEach((v, i) => j.addColorStop([0, 0.38, 0.74, 0.93, 1][i], v));
    oval(0, 0, 80, j, 4, K);
    tr(0, 0, 1, angle);
    if (black) {
      oval(3, 9, 37, W, 2);
      txt("8", 3, 12, 65, K, 0, K, "Lilita One");
    } else oval(0, 36, 5, R);
    end();
    oval(-31, -50, 20, "#fffce7dd", 0, K, 7, -0.45);
    path("M-75 -15Q-58 -78 13 -76Q-52 -84 -75 -15Z", W);
    path("M75 -4Q65 54 27 64Q76 57 75 -4Z", M);
    end();
  }
  function hero(chalk, u) {
    let rise = chalk ? e(1.44, 1.64) : e(5.2, 5.61);
    let bob =
      sin(t * 6) * 4 +
      (face === 2 || breed === 6 ? 18 * sin(t * 15) : 0) +
      (breed === 7 ? 6 * sin(t * 58) : 0);
    tr(
      264,
      407 + 180 * (1 - rise) + bob,
      chalk ? 1.14 : 1.25,
      chalk ? -0.08 : 0.05,
    );
    tr(0, 30, 1, 0, chalk ? 1 : 1.55);
    shirt();
    end();
    let k = chalk ? sm(2.11, 2.37) : 0;
    tr(
      4 + 13 * rise,
      -39 - 13 * rise,
      1.02,
      chalk ? 0.14 - 0.33 * k : -0.18 + 0.13 * (1 - rise) + 0.024 * sin(6 * t),
    );
    head(
      1 - sm(5.89, 5.95) * sm(6.07, 5.95),
      chalk ? -14 + 22 * k : 9,
      0.3 + 0.7 * (chalk ? k : rise),
      0.06 * sin(12 * t),
    );
    end();
    if (chalk) {
      let y = 36 + 6 * sin(t * 27) + 110 * k;
      cue(-52, y, 0.17);
      path("M-212 245Q-217 161 -109 146L-56 209L-137 278Z", F, 9);
      paw(-82, 190, 0.32, 1.27);
      tr(-54 + 300 * k, 20 - 165 * k, 1, 0.13 * sin(t * 27));
      path(
        "M40 -20Q226 -2 241 118Q242 206 197 208Q160 210 149 144Q130 88 13 44Z",
        F,
        8,
      );
      path("M51 7Q189 26 213 156L178 105L189 133Q132 45 50 26Z", V);
      rect(-19, -18, 39, 38, K);
      rect(-15, -15, 31, 30, "#29dfdc");
      rect(-12, -11, 23, 8, W);
      paw(43, -20, 1.13, 1.03);
      end();
      if (t < 2.2) flecks(-55, 31, 25, ((t - 1.44) * 3) % 1, M);
    } else {
      let a =
        -1.5 +
        1.27 * rise +
        0.045 * sin(6 * t) +
        (face === 2 ? 0.22 * sin(t * 12) : 0);
      // cue pivot held near the shoulder
      cue(-136 + 188 * sin(a), 93 - 188 * cos(a), a);
      path("M-180 269Q-231 228 -167 78L-98 104L-97 267Z", F, 9);
      path("M-187 225L-149 142L-162 197L-146 188Z", V);
      paw(-136, 97, 0.63, 1.38);
      star(93, -147, 37 * Math.max(0, 1 - Math.abs(t - 6.34) * 4), W, 1.5 * t);
    }
    end();
  }
  function shoot() {
    const duck = e(2.36, 2.97),
      pull = sm(2.84, 3.39),
      hit = s(3.39, 3.6) ** 3;
    burst(254, 565, false, 0.13);
    // overhead pool hall light
    oval(270, 1, 310, K, 8, Y, 91);
    oval(270, 48, 287, "#175655", 8, K, 60);
    oval(270, 69, 263, "#ffe393", 7, K, 36);
    path("M22 76L-180 795H750L516 76Z", "#ffe99415");
    tr(222, 350 + 82 * duck, 1.25, -0.32);
    tr(0, -12, 1, 0, 0.78);
    shirt();
    end();
    end();
    rect(
      0,
      635,
      540,
      340,
      grad(0, 635, 0, 930, "#082029", "#198472", "#052537"),
    );
    line(0, 635, 540, 635, 10, Y);
    for (let i = 0; i < 14; i++)
      line(i * 72 - 240, 960, 270 + (i * 72 - 510) * 0.48, 648, 1, "#54ecbd40");
    path("M384 458Q531 436 560 601L463 680L263 699L211 604Z", K, 10);
    path("M418 427Q516 412 572 580L427 603L373 512Z", R, 9);
    path("M411 453L564 563L453 565Z", "#a21626");
    tr(218 + 44 * duck, 292 + 137 * duck, 1.2, -0.25 + 0.35 * duck);
    head(0.72 + 0.25 * hit, 15, 0.01, -0.1 * pull);
    end();
    // bridge, sliding shaft and back paw
    oval(289, 686, 114, "#051625aa", 0, K, 27);
    paw(274, 649, -0.16, 1.74);
    let q = -93 * pull + 163 * hit;
    tr(319, 687, 1, 0.32);
    cue(q, 0, Math.PI / 2, 0.93);
    paw(q - 204, 0, 0.98, 1.04);
    end();
    ball(457 + 450 * s(3.6, 3.71), 733 + 154 * s(3.6, 3.71), 74, false);
    if (t >= 3.6) flecks(387, 708, 85, s(3.6, 3.85), Y);
  }
  function felt() {
    rect(
      -100,
      -200,
      810,
      1600,
      grad(0, 0, 510, 850, "#062d38", "#158979", "#0b4949"),
    );
    for (let i = 0; i < 3; i++)
      oval(270, 500, 154 + i * 12, null, i === 1 ? 7 : 2, "#06182c3d");
    txt("BP", 270, 512, 218, "#06182c3d");
    for (let x of [0, 540]) {
      rect(x - 46, -50, 92, 1250, K);
      rect(x - 36, -50, 72, 1250, "#9f432f");
      rect(x - 30, -50, 60, 1250, "#331c29");
      for (let i = 0; i < 8; i++) star(x ? 521 : 19, 140 * i + 60, 12, Y);
    }
  }
  function pocket() {
    path("M-10 -20H550V173H376L334 144H206L162 173H-10Z", K);
    path("M-10 19H550V130H360L331 105H209L180 130H-10Z", "#86382b");
    rect(0, 36, 540, 61, "#3a1e2a");
    line(0, 114, 540, 114, 5, Y);
    for (let x of [94, 446]) star(x, 66, 19, W);
    oval(270, 146, 101, K, 10, Y, 71);
    oval(270, 150, 87, "#01020c", 4, "#552a33", 53);
    path(
      "M0 132H166L192 152L164 185H0ZM540 132H374L348 152L376 185H540Z",
      "#1b9576",
      6,
    );
  }
  const ink = [
    "#bb86ff",
    "#79eeff",
    "#ff5667",
    "#ffe269",
    "#8efde1",
    "#ff9949",
    "#ffd488",
    "#ef82ff",
  ][id];
  const night = [
    "#391a78",
    "#125a88",
    "#631937",
    "#74402d",
    "#136475",
    "#90351f",
    "#572743",
    "#371353",
  ][id];
  const punch = (
    en
      ? [
          "OPEN WIDE!",
          "BREAK THE ICE!",
          "NICE PULL!",
          "TRIPLE!",
          "BANK IT!",
          "PAID IN FULL!",
          "LIGHTS ON!",
          "LIFTOFF!",
        ]
      : [
          "ABRE AÍ!",
          "QUEBRA O GELO!",
          "PUXA MAIS!",
          "VALE TRÊS!",
          "DE TABELA!",
          "TÁ PAGO!",
          "ACENDE A LUZ!",
          "DECOLOU!",
        ]
  )[id];
  function shard(x, y, z, a) {
    tr(x, y, z, a);
    path("M-29 21L-18 -30L3 -57L32 -20L22 36Z", ink, 4);
    path("M-18 -30L3 -57L2 21L-29 21Z", W);
    path("M2 21L32 -20L22 36Z", night);
    end();
  }
  function coin(x, y, z, a) {
    tr(x, y, z, a);
    oval(0, 3, 35, "#b65a23", 5);
    oval(0, -3, 33, Y, 3);
    oval(0, -3, 25, null, 3, "#b65a23");
    txt("$", 0, -1, 46, "#8f351f");
    star(-21, -23, 9);
    end();
  }
  function magnet(x, y, z, a) {
    tr(x, y, z, a);
    path(
      "M-79 -70V15A79 79 0 0 0 79 15V-70H31V15A31 31 0 0 1 -31 15V-70Z",
      "#fa354c",
      8,
    );
    for (let i of [-55, 55]) {
      rect(i - 21, -67, 42, 34, W);
      line(i - 13, -18, i - 13, 18, 6, "#ff9677");
    }
    end();
  }
  function rival(x, y, z, tilt, ko) {
    tr(x, y, z, tilt);
    const blink = sin(8 * t);
    if (id === 0) {
      for (let j = 0; j < 3; j++)
        oval(0, 0, 186 + j * 14, null, 6, ink, 54 + j * 8, t * 2 + j * 0.13);
      path(
        "M-159 79Q-133 -183 53 -173L32 -139Q139 -118 163 89L87 58L-29 160Z",
        night,
        9,
        K,
      );
    } else if (id === 1) {
      for (let j = -3; j <= 3; j++)
        shard(44 * j, -80 + 8 * j * j, 1.9 + 0.35 * cos(j * 4), j * 0.27);
    } else if (id === 2) magnet(0, -36, 1.96, Math.PI);
    else if (id === 3 || id === 5) {
      path("M-104 -60L-132 -184H118L92 -60Z", K, 7, ink);
      rect(-108, -125, 210, 38, ink);
      line(-154, -82, 154, -82, 26, K);
      line(-154, -88, 154, -88, 6, ink);
      if (id === 5) coin(0, -126, 1, 0);
      else txt("×3", 0, -130, 69, Y, 6);
    } else if (id === 4) {
      for (let j = 0; j < 10; j++) {
        tr(0, 0, 1, (j * A) / 10 + t * 0.4);
        shard(0, -128, 1.13, 0);
        end();
      }
    } else if (id === 6) {
      tr(0, 0, 1, t * 0.42);
      for (let j = 0; j < 18; j++) {
        g.rotate(A / 18);
        path("M-26 -128L16 -209L25 -117Z", Y, 5);
      }
      end();
    } else {
      for (let j = 0; j < 4; j++)
        oval(0, 0, 210, null, 7, j % 2 ? ink : W, 63, t + j * 0.83);
    }
    oval(0, 0, 133, K, 8, ink, 120);
    path("M-109 21Q0 -15 109 21L90 72Q0 40 -90 72Z", night);
    for (let side of [-1, 1]) {
      tr(53 * side, -24, side, 0, 1);
      if (ko) {
        for (let k of [-1, 1]) line(-20, -21 * k, 20, 21 * k, 12, W);
      } else {
        path("M-40 8L52 -25Q38 35 -11 26Z", ink);
        oval(6, 12, 10, K, 0, K, 14);
        oval(11, 8, 4, W);
        if (id === 4) path("M-47 -5L60 -22L47 34H-29Z", "#76e9ee80", 5, W);
        if (id === 3 && side === 1) {
          oval(0, 3, 47, "#b4eafa33", 6, Y);
          line(44, 25, 66, 101, 4, Y);
        }
        line(-34, -2, 46, -34 + blink * 5, 6, W);
      }
      end();
    }
    if (ko) oval(0, 65, 29, K, 7, W, 33);
    else path("M-68 37Q-12 66 70 29Q-3 114 -68 37Z", W, 5);
    if (id === 5)
      path(
        "M0 33Q-58 74 -97 39Q-66 100 0 59Q78 96 97 36Q52 73 0 33Z",
        "#bc5724",
        4,
      );
    if (id === 7) oval(0, 35, 184, null, 8, W, 33, -0.26);
    end();
  }
  function challenge() {
    burst(270, 360, false, 0.35);
    rect(0, 0, 540, 960, night + "99");
    rival(
      270,
      394 + 14 * sin(10 * t),
      0.8 + 0.44 * e(0, 0.38),
      0.13 * sin(6 * t),
      false,
    );
    tr(270, 701, 1, -0.07);
    path("M-300 -70L270 -80L300 65L-280 78Z", K, 7, ink);
    txt(bossLabel.split(" / ")[0], 0, 2, 99, ink);
    end();
  }
  function trick() {
    const u = s(4.04, 4.98),
      hit = s(3.7, 4.04),
      drop = sm(4.94, 5.12);
    rect(0, 0, 540, 960, grad(0, 0, 480, 900, K, night, K));
    for (let i = 0; i < 50; i++) {
      let v = (rng(i) * 1000 + 170 * t) % 1000;
      line(540 * rng(i + 91), v, 540 * rng(i + 91), v + 24, 3, ink + "44");
    }
    const fly = e(4.89, 5.2);
    rival(
      270 + fly * [0, -275, 352, 286, -312, 260, 0, 0][id],
      169 - 322 * fly + 9 * sin(t * 20),
      0.73 * (1 - (id === 0 || id === 7 ? fly : 0)),
      0.08 * sin(8 * t) + [7, -3, 1, 4, -2, 3, 0, 12][id] * fly,
      u > 0.58,
    );
    path(
      "M51 980L100 329H440L489 980Z",
      grad(0, 329, 0, 960, night, "#0b1528"),
      10,
      ink,
    );
    oval(270, 334, 87, K, 8, ink, 47);
    let x = 270,
      y = 698 - 364 * u,
      size = 53;
    if (id === 0) {
      for (let k of [-1, 1]) {
        const h = 270 + k * (95 + 50 * cos(8 * t));
        oval(h, 511, 67, K, 6, ink, 48);
        line(h - 28, 489, h + 28, 533, 12, R);
        line(h + 28, 489, h - 28, 533, 12, R);
      }
      x += 111 * sin(A * u);
      size *= 1 - 0.83 * sin(Math.PI * u) ** 8;
      for (let i = 0; i < 6; i++)
        oval(
          270,
          512,
          58 + i * 7,
          null,
          3,
          ink + "99",
          17 + i * 6,
          4 * t + i * 0.1,
        );
    } else if (id === 1) {
      for (let k = -3; k <= 3; k++) {
        const v = s(0.41, 0.99, u);
        shard(
          270 + 55 * k + v * 93 * k,
          545 + v * (rng(k + 4) * 430 - 340),
          1.42 - v * 0.8,
          k * 0.1 + v * k * 4,
        );
      }
      if (u > 0.41) flecks(270, 540, 43, s(0.41, 0.94, u), ink);
    } else if (id === 2) {
      magnet(54, 520, 0.8, Math.PI / 2);
      for (let j = 0; j < 4; j++)
        oval(
          143,
          513,
          70 + ((j * 33 + 210 * t) % 135),
          null,
          3,
          ink + "99",
          103 + j * 27,
        );
      x -= 103 * sin(Math.PI * u);
      y -= 39 * sin(A * u);
      path("M138 449L203 426L176 467L242 442L154 513L168 475Z", Y, 4);
    } else if (id === 3) {
      for (let j = 0; j < 10; j++) {
        let a = (j * A) / 10 + 3 * t;
        coin(
          270 + (136 + 115 * u) * cos(a),
          512 + 166 * sin(a) - 85 * u,
          0.73,
          a,
        );
      }
      for (let k = 1; k <= 3; k++)
        if (u > k * 0.21) {
          tr(93 + k * 89, 644 - k * 69, 1, -0.1);
          txt("×" + k, 0, 0, 69, Y, 7);
          end();
        }
      x += 64 * sin(A * u);
    } else if (id === 4) {
      oval(270, 513, 52, ink, 6, K);
      oval(270, 513, 41, night, 6, W);
      x += 122 * (1 - Math.abs(2 * u - 1));
      if (u > 0.1 && u < 0.91) {
        g.globalAlpha = 0.55;
        ball(540 - x, y, size, true, -u * 8, false);
        g.globalAlpha = 1;
      }
      star(446, 513, 78 * Math.max(0, 1 - Math.abs(u - 0.5) * 8), W);
    } else if (id === 5) {
      const q = e(0.39, 0.91, u);
      tr(270 - 572 * q, 515 - 87 * q, 1, -0.09 - 2 * q);
      path(
        "M-170 -62H170V65L136 46L105 65L70 46L42 65L11 46L-27 65L-62 46L-97 65L-131 46L-170 65Z",
        W,
        6,
      );
      txt(en ? "TAX  $1" : "TAXA  $1", 0, 1, 69, R);
      end();
      if (u > 0.35)
        for (let j = 0; j < 12; j++)
          coin(
            270 + q * (rng(j) * 620 - 310),
            500 - q * 480 * rng(j) + q * q * 395,
            0.85,
            j + q * 7,
          );
    } else if (id === 6) {
      const a = sm(0.48, 0.98, u);
      oval(270, 525, 148, Y, 10, W);
      oval(270 - 332 * a, 525, 150, K);
      if (a > 0)
        for (let i = 0; i < 22; i++) {
          let v = (i * A) / 22;
          line(
            270 + 155 * cos(v),
            525 + 155 * sin(v),
            270 + (155 + a * 135) * cos(v),
            525 + (155 + a * 135) * sin(v),
            5,
            Y,
          );
        }
      star(391, 431, 57 * a, W);
    } else {
      oval(270, 524, 92, K, 6, ink);
      for (let i = 0; i < 6; i++)
        oval(270, 524, 186, null, 4, i % 2 ? ink : W, 62, 5 * t + i * 0.17);
      x += 149 * sin(1.5 * A * u);
      y = 516 + 182 * cos(1.5 * A * u);
      size *= 0.84 + 0.21 * cos(A * u);
    }
    ball(270, 920 - 115 * hit + 130 * u, 52, false, hit * 4);
    if (drop < 1) oval(x, y, (size + 3) * (1 - drop), ink);
    if (drop < 1) ball(x, y, size * (1 - drop), true, u * 7 - 0.4, false);
    if (t > 4.04 && t < 4.28) flecks(270, 752, 26, s(4.04, 4.28), Y);
    if (u > 0.86) flecks(270, 334, 63, s(4.85, 5.2), ink);
    if (t > 4.13) {
      tr(270, 848 + 120 * (1 - e(4.13, 4.3)), 1, -0.08);
      path("M-280 -49L280 -62L263 52L-260 61Z", K, 6, ink);
      txt(punch, 0, 6, 73, W);
      end();
    }
  }
  function finish() {
    const u = s(5.39, 5.73),
      r = 1 - (1 - u) ** 3 + 0.09 * sin(u * Math.PI);
    burst(333, 285, true, 0.15);
    rect(0, 0, 540, 960, night + "77");
    for (let i = 0; i < 55; i++) {
      let y = ((rng(i + 55) * 1260 + 280 * (t - 5.2)) % 1260) - 100;
      tr(rng(i) * 540 + 22 * sin(t * 5 + i), y, 1, i + t * 3);
      rect(-4, -10, 9, 19, [Y, M, W, R][i % 4]);
      end();
    }
    hero(false, t - 5.2);
    tr(270, 688 + 300 * (1 - u), r, -0.085);
    path("M-310 -101L303 -92L279 96L-298 109Z", K, 7, Y);
    path("M-310 -79L-61 -96L-310 -91ZM62 94L278 75L298 86Z", R);
    txt(en ? "BOSS" : "CHEFE", 0, -52, 91, Y, 8);
    txt(en ? "DEFEATED!" : "DERROTADO!", 0, 44, 107, "#a23424", 7);
    txt(en ? "DEFEATED!" : "DERROTADO!", 0, 37, 107, W, 4);
    end();
    if (t > 5.72) {
      tr(270, 850, 1, -0.085);
      rect(-151, -22, 302, 44, ink);
      txt(
        bossLabel,
        0,
        2,
        Math.min(24, 425 / bossLabel.length),
        K,
        0,
        K,
        "Lilita One",
      );
      end();
    }
    star(500, 678, 39 * Math.max(0, 1 - Math.abs(t - 5.87) * 4), W, t * 2);
  }
  // The eight stalls on the lip, springs out and lands on the player.
  function defeat() {
    if (t < 1.54) {
      felt();
      pocket();
      let roll = 1 - (1 - s(0, 0.82)) ** 2,
        jump = s(1.13, 1.54);
      const x = 270 + 8 * sin(t * 34) * s(0.72, 0.86) * (1 - jump);
      ball(
        x,
        714 - 529 * roll + 125 * jump,
        70 + 390 * jump ** 3,
        true,
        -4 + 4 * roll + 5 * jump,
      );
      if (t < 1.13) {
        tr(270, 790, 1, -0.075);
        path("M-245 -55H250L229 51H-250Z", K, 5, Y);
        txt(en ? "GO IN..." : "CAI, VAI...", 0, 6, 83, W);
        end();
      } else {
        flecks(270, 195, 53, jump, Y);
        txt("BOING!", 270, 675 - 73 * jump, 124, Y, 12);
      }
      return;
    }
    let drop = s(1.54, 1.98),
      bounce = s(1.98, 2.79);
    let squash = sin(Math.PI * s(1.98, 2.3)),
      slump = sm(2.32, 2.86),
      recover = sm(3.42, 3.76);
    let wobble = sin(29 * (t - 1.98)) * (1 - s(1.98, 2.77)) * Number(t >= 1.98);
    burst(255, 365, false, 0.26);
    const y = 411 + 69 * squash + 76 * slump - 48 * recover;
    tr(257, y + 102, 1.07, 0.04);
    shirt();
    end();
    tr(
      247 + 16 * wobble,
      y,
      1.1 + 0.15 * squash,
      0.13 * wobble + 0.17 * slump - 0.25 * recover,
      1.1 - 0.29 * squash,
    );
    head(1, -19 + 32 * recover, 0, -0.42 * squash + 0.16 * sin(9 * t));
    end();
    rect(0, 718, 540, 242, grad(0, 718, 0, 960, "#117e70", "#042634"));
    line(0, 721, 540, 721, 10, Y);
    for (let i of [-1, 1])
      paw(270 + i * 169, 700 + 9 * slump - 39 * squash, 0.19 * i, 1.47);
    if (t < 2.79)
      ball(
        270 + 400 * bounce,
        -98 +
          271 * drop ** 2 -
          208 * sin(Math.PI * bounce) +
          233 * bounce * bounce,
        81,
        true,
        6 * t,
        false,
      );
    if (t >= 1.98 && t < 2.52) {
      flecks(265, 224, 83, s(1.98, 2.52), Y);
      tr(263, 144, 1, -0.13);
      txt(en ? "BONK!" : "TOC!", 0, 0, 146, Y, 14);
      end();
    }
    if (t >= 2.28) {
      let fade = 1 - sm(3.44, 3.88);
      for (let i = 0; i < 5; i++) {
        let a = t * 5 + (i * A) / 5;
        star(
          255 + 181 * cos(a),
          221 + 41 * sin(a),
          fade * (26 + 10 * sin(a)),
          i % 2 ? W : Y,
          a,
        );
      }
    }
    if (t > 2.69) {
      const u = e(2.69, 2.98);
      tr(270, 817 + 260 * (1 - u), 1, -0.065);
      path("M-295 -80L268 -94L296 77L-288 89Z", K, 7, Y);
      txt(en ? "BEST OF THREE?" : "MELHOR DE TRÊS?", 0, 4, 77, W, 4);
      end();
    }
    if (t > 3.48) {
      tr(268, 113, e(3.48, 3.74), 0.08);
      rect(-158, -28, 316, 56, M);
      txt(bossLabel, 0, 3, 28, K, 0, K, "Lilita One");
      end();
    }
  }
  function draw(time) {
    t = time;
    g.setTransform(c.width / 540, 0, 0, c.height / 960, 0, 0);
    g.lineJoin = g.lineCap = "round";
    rect(0, 0, 540, 960, K);
    if (mode === "loss") defeat();
    else if (t < 0.68) challenge();
    else if (t < 1.44) {
      burst(103, 443, true, 0.52);
      tr(93 + 57 * e(0.68, 0.93), 461, 2.38 + 0.38 * (t - 0.68), -0.19);
      head(0.06 + 0.94 * e(0.74, 0.91), -16 + 31 * sm(0.87, 1.13), 0.4, 0.1);
      end();
      path("M-2 -2H542V196L-2 306ZM-2 753L542 623V965H-2Z", K, 7, Y);
      star(
        180 + 168 * s(1, 1.41),
        460,
        61 * Math.max(0, 1 - Math.abs(t - 1.21) * 6),
        W,
        0.12,
      );
    } else if (t < 2.36) {
      burst(208, 485, false, 0.18);
      if (breed === 4) {
        let hop = sm(1.55, 1.83),
          lift = sm(1.82, 2.04);
        tr(264, 606, 0.96);
        for (let x of [-94, 94]) {
          line(x, 0, 1.25 * x, 130, 27, K);
          line(x, 0, 1.25 * x, 130, 15, "#cf6330");
        }
        line(-134, 0, 134, 0, 52, K);
        line(-130, -4, 130, -4, 38, Y);
        line(-128, 1, 128, 1, 14, "#bc4b29");
        end();
        tr(
          266 - 237 * (1 - hop),
          437 - 142 * hop - 113 * sin(hop * 3.14) + 6 * sin(lift * 3.14),
          0.72,
          -0.15 * (1 - lift),
        );
        for (let x of [-65, 65]) {
          line(x, 208, x, 373, 61, K);
          line(x, 208, x, 373, 46, F);
          paw(x, 381, 0, 1.08);
        }
        tr(92, 278, 1, 0.45 * sin(t * 18));
        path("M-20 -8Q103 85 185 -37Q149 105 -30 36Z", F, 8);
        end();
        path(
          "M-131 248L121 248L103 342L17 342L2 317L-12 344L-106 344Z",
          "#20344a",
          9,
        );
        path(
          "M-110 296L-26 316L-71 309L-81 330L-98 330ZM105 295L101 326L36 326Z",
          "#081728",
        );
        tr(0, 52, 0.79, 0, 0.72);
        g.save();
        g.clip(
          new Path2D(
            "M-110 -40Q-194 47 -152 295Q0 363 148 295Q186 44 125 -42Z",
          ),
        );
        shirt();
        end();
        path(
          "M-110 -40Q-194 47 -152 295Q0 363 148 295Q186 44 125 -42",
          null,
          11,
        );
        path("M-152 283Q0 350 147 283", null, 9, Y);
        end();
        for (let side of [-1, 1]) {
          tr(side * 109, 106, side, 0, 1);
          path("M-28 -29Q101 -50 96 97Q80 131 8 110L-3 39Z", R, 8);
          path("M-1 52L93 42L95 74L2 83Z", Y, 5);
          path("M10 73Q54 58 82 76L85 127Q21 171 -1 113Z", F, 8);
          end();
        }

        tr(0, 0, 1.07, 0.24 - 0.48 * lift);
        head(1, 4, 0.6, 0.25 * sin(hop * 3.14));
        end();
        cue(-238 + 30 * lift, -122, -0.14);
        paw(-193, 170, 0.18, 1.33);
        paw(174, 171, 0.15, 1.19);
        end();
        if (t > 1.82 && t < 2.11) flecks(270, 572, 21, s(1.82, 2.11) * 0.46, Y);
      } else hero(true, t - 1.44);
      path("M0 699L540 782V960H0Z", K, 5, Y);
      tr(260, 797, 1, 0.12);
      txt(
        breed === 4
          ? en
            ? "ONE STEP UP."
            : "SÓ UM DEGRAU."
          : breed === 7
            ? en
              ? "NO SHAKING!"
              : "SEM TREMER!"
            : face === 1
              ? en
                ? "LOCKED IN."
                : "NA MIRA."
              : face === 2
                ? en
                  ? "HERE GOES!"
                  : "LÁ VAI!"
                : en
                  ? "STEADY."
                  : "SEM TREMER.",
        0,
        10,
        breed === 4 ? 78 : 89,
        W,
        6,
      );
      end();
    } else if (t < 3.7) shoot();
    else if (t < 5.2) trick();
    else finish();
    for (let cut of mode === "loss" ? [] : [0.68, 1.44, 2.36, 5.2]) {
      if (Math.abs(t - cut) < 0.1) {
        tr(270 + (t - cut) * 7900, 480, 1, 0.23);
        rect(-255, -800, 510, 1600, K);
        rect(-182, -800, 50, 1600, R);
        rect(144, -800, 12, 1600, Y);
        end();
      }
    }
    for (let cut of mode === "loss" ? [] : [3.6, 4.04, 5.13])
      if (t >= cut && t < cut + 0.095) {
        g.globalAlpha = 0.82 * (1 - s(cut, cut + 0.095));
        rect(0, 0, 540, 960, W);
        g.globalAlpha = 1;
      }
    let edge = g.createRadialGradient(270, 453, 244, 270, 453, 610);
    edge.addColorStop(0, "#07041700");
    edge.addColorStop(1, "#06052065");
    rect(0, 0, 540, 960, edge);
    g.globalAlpha = 0.71;
    rect(0, 0, 540, 960, texture);
    g.globalAlpha = 1;
  }

  return draw;
}
