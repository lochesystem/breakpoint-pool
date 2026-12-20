// All art uses the same local coordinates on the table and in the trophy case.
type Pen = CanvasRenderingContext2D;
export function crest(c: Pen, id: number, ink = "#08193344") {
  c.save();
  c.translate(210, 110);
  c.fillStyle = c.strokeStyle = ink;
  c.lineWidth = 6;
  const circle = (r: number) => {
    c.beginPath();
    c.arc(0, 0, r, 0, 2 * Math.PI);
    c.stroke();
  };
  const shape = (path: string) => c.fill(new Path2D(path), "evenodd");
  if (id === 5) {
    c.rotate(-0.28);
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(0, 0, 170 - i * 31, 45 - i * 10, i * 0.12, 0, Math.PI * 2);
      c.stroke();
    }
    shape(
      "M0 -87 L12 -12 L79 0 L12 12 L0 87 L-12 12 L-79 0 L-12 -12Z M-110 -74l5 17 17 5 -17 5 -5 17 -5 -17 -17 -5 17 -5Z M106 30l5 17 17 5 -17 5 -5 17 -5 -17 -17 -5 17 -5Z",
    );
  } else if (id === 0) {
    circle(79);
    circle(91);
    // Two silhouettes flank the centered eight, like an old club seal.
    shape(
      "M-191 -55 L-159 -36 Q-145 -42 -130 -36 L-99 -55 L-103 -6 Q-91 32 -145 53 Q-198 35 -187 -6Z M-179 -10 Q-158 -9 -152 6 Q-175 8 -179 -10Z M-111 -10 Q-132 -9 -138 6 Q-115 8 -111 -10Z M-153 17H-137L-145 26Z",
    );
    shape(
      "M109 -14 Q115 -53 157 -44 Q180 -42 190 -22 L202 18 Q195 38 179 29 L163 -12 Q172 28 151 45 L120 47 L123 27 Q100 27 96 13 L94 0 L109 -3Z M116 -15 Q122 -26 133 -17 Q128 -5 116 -15Z M95 3H108L100 12Z",
    );
    for (const x of [-145, 145]) {
      c.save();
      c.translate(x, 0);
      shape(
        "M0 -99 L5 -83L22 -78L5 -74L0 -58L-5 -74L-22 -78L-5 -83Z M0 60L5 72L33 76L5 80L0 91L-5 80L-33 76L-5 72Z",
      );
      c.restore();
    }
    // Both lobes span exactly 56 units from the origin. No font metrics or shear.
    shape(
      "M0 -56 C38 -56 45 -18 23 0 C48 17 39 56 0 56 C-39 56 -48 17 -23 0 C-45 -18 -38 -56 0 -56Z M0 -38 A14 14 0 1 0 0 -10 A14 14 0 1 0 0 -38 M0 10 A15 14 0 1 0 0 38 A15 14 0 1 0 0 10",
    );
  } else if (id === 1) {
    circle(66);
    circle(76);
    for (let i = 0; i < 8; i++) {
      shape(
        `M0 -${i % 2 ? 65 : 108} L18 -17 L0 0 L-18 -17 Z M0 -54 L0 -9 L10 -20Z`,
      );
      c.rotate(Math.PI / 4);
    }
  } else if (id === 2) {
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      shape(
        "M5 28 L180 -85 L91 19Z M7 33 L88 25 L47 59Z M5 40 L37 63 L4 99Z M6 19 L56 -60 L84 -31Z",
      );
      c.restore();
    }
    shape("M0 -74 L21 -36 L0 0 L-21 -36Z");
  } else if (id === 3) {
    shape(
      "M0 -100 L25 -50 L9 -58 V20 Q44 16 53 -25 L36 -19 L69 -72 L80 -13 L68 -22 Q66 23 10 42 L0 100 L-10 42 Q-66 23 -68 -22 L-80 -13 L-69 -72 L-36 -19 L-53 -25 Q-44 16 -9 20 V-58 L-25 -50Z",
    );
    for (let i = 0; i < 2; i++) {
      shape("M27 50 Q120 12 185 49 Q111 32 27 67Z");
      c.scale(-1, 1);
    }
  } else {
    shape(
      "M-86 -48 L-40 -6 L0 -74 L40 -6 L86 -48 L63 32 H-63Z M0 -33 L-16 0 L0 19 L16 0Z M-61 42 H61 V57 H-61Z",
    );
    for (let i = 0; i < 2; i++) {
      shape(
        "M78 65 Q138 23 116 -60 Q165 12 78 65Z M121 55 Q152 26 168 -22 Q172 30 121 55Z",
      );
      c.scale(-1, 1);
    }
  }
  c.restore();
}
// Felt, timber, inlay, enamel
export const themes = [
  ["#247cc2", "#964629", "#e4ab61", "#ffeca9"],
  ["#067d78", "#09403e", "#ffd78e", "#3af6df"],
  ["#952c50", "#441629", "#efb769", "#ff8975"],
  ["#284797", "#142954", "#daeaff", "#7adfff"],
  ["#513576", "#201834", "#ffc66b", "#ef97ff"],
];
export function trim(c: Pen, id: number) {
  const [, wood, metal, gem] = themes[id];
  c.fillStyle = wood;
  c.fillRect(0, 0, 1024, 128);
  for (let x = 0; x < 1024; x += 64) {
    c.save();
    c.translate(x + 32, 64);
    c.strokeStyle = metal;
    c.lineWidth = 3;
    const motif = [
      "",
      "M-32 0 Q0 -62 32 0 Q0 62 -32 0Z",
      "M0 -42 L32 0 L0 42 L-32 0Z M0 -28 L20 0 L0 28 L-20 0Z",
      "M-32 -36 L32 36 M-32 36 L32 -36 M0 -36 V36 M-32 0H32",
      "M0 -39 Q2 -4 31 0 Q3 4 0 39 Q-3 4 -31 0 Q-2 -4 0 -39Z",
    ][id];
    c.stroke(new Path2D(motif));
    c.fillStyle = gem;
    c.rotate(Math.PI / 4);
    c.fillRect(-7, -7, 14, 14);
    c.restore();
  }
  for (const y of [6, 16, 108, 118]) {
    c.fillStyle = metal;
    c.fillRect(0, y, 1024, 4);
  }
  const gloss = c.createLinearGradient(0, 0, 0, 128);
  gloss.addColorStop(0, "#0009");
  gloss.addColorStop(0.25, "#ffffff33");
  gloss.addColorStop(0.7, "#0001");
  gloss.addColorStop(1, "#000a");
  c.fillStyle = gloss;
  c.fillRect(0, 0, 1024, 128);
}
export function border(c: Pen, id: number) {
  c.save();
  c.strokeStyle = themes[id][2];
  c.globalAlpha = id ? 0.52 : 0.37;
  for (const a of [1, -1])
    for (const b of [1, -1]) {
      c.save();
      c.translate(a === 1 ? 0 : 2048, b === 1 ? 0 : 1024);
      c.scale(a, b);
      if (!id) {
        c.lineWidth = 3;
        c.stroke(
          new Path2D("M36 442 V166 L166 36 H913 M49 300 V185 L185 49 H650"),
        );
        c.fillStyle = themes[0][2];
        c.fill(
          new Path2D(
            "M103 103L146 91L120 120L91 146Z M111 145L147 110L135 135Z M182 48L221 64L187 58L153 79Z M48 182L64 221L58 187L79 153Z M639 49L665 42L690 49L665 56Z M49 291L56 310L49 328L42 310Z",
          ),
        );
        c.restore();
        continue;
      }
      c.lineWidth = 3;
      c.stroke(new Path2D("M40 461V160 L160 40 H916 M51 389V170 L170 51 H851"));
      c.translate(99, 99);
      c.rotate(-Math.PI / 4);
      c.lineWidth = 5;
      const path = [
        "",
        "M-85 20 Q0 125 85 20 Q0 75 -85 20Z",
        "M-90 21H-37L0 61L37 21H90 M-21 20L0 42L21 20Z",
        "M-88 24L0 61L88 24L0 37Z M0 21V83",
        "M-91 21Q-7 21 0 89 Q7 21 91 21 M-41 21Q0 73 41 21",
      ][id];
      c.stroke(new Path2D(path));
      c.restore();
    }
  c.restore();
}
