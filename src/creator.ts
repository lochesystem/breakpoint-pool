import { delivery } from "./export";
import "@fontsource/bangers/latin-400.css";
import "./creator.css";
import { awards } from "./career";
import {
  coats,
  palette,
  isSphynx,
  paintPortrait,
  type Profile,
} from "./portrait";

const glyphs = [
  "✦",
  "♨",
  "≋",
  "◈",
  "❖",
  "♛",
  "Ψ",
  "◎",
  "✿",
  "✷",
  "♔",
  "◐",
  "△",
  "✧",
  "★",
];
const colors = ["#147d7c", "#b63723", "#3a6596", "#62519a", "#286750"];
const pencil =
  '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="m3 16 12-12 5 5L8 21l-6 1zM16 3l2-2q1-1 2 0l3 3q1 1 0 2l-2 2z"/></svg>';
const badge = (i: number) =>
  '<i class="pin" style="--enamel:' +
  (colors[i % 5] ?? "#211824") +
  '"><b>' +
  (glyphs[i] ?? "") +
  "</b></i>";
export function profileButton(
  host: HTMLElement,
  p: Profile,
  en: boolean,
  edit: () => void,
) {
  const button = document.createElement("button");
  button.className = "profileSeal";
  button.setAttribute(
    "aria-label",
    (en ? "Edit profile" : "Editar perfil") + " · " + p.name,
  );
  button.innerHTML = "<canvas></canvas>" + pencil;
  button.onclick = edit;
  host.append(button);
  void paintPortrait(button.querySelector("canvas")!, p, true).catch(() =>
    button.classList.add("missing"),
  );
}

export function createPlayer(
  saved: Profile | null,
  counts: number[],
  en: boolean,
  done: (p: Profile) => void,
  stats: { pots: number; best: number },
) {
  if (document.getElementById("creator")) return;
  const t = (pt: string, english: string) => (en ? english : pt);
  const p: Profile = saved
    ? { ...saved, pins: [...saved.pins] }
    : {
        dog: false,
        coat: 0,
        face: 0,
        accessory: 0,
        name: t("Sombra", "Shadow"),
        pins: [],
      };
  const unlocked = awards
    .map(([, goal], i) => (counts[i] === goal ? i : -1))
    .filter((i) => i >= 0);
  p.pins = p.pins.filter((i) => unlocked.includes(i));
  const names = en
    ? ["Black", "Cream", "Ginger", "Cinnamon", "Grey", "Chocolate"]
    : ["Preto", "Creme", "Ruivo", "Canela", "Cinza", "Chocolate"];
  const breeds = [
    ["Original", "Maine Coon", "Sphynx", "Ragdoll"],
    [
      "Dachshund",
      t("Buldogue francês", "French Bulldog"),
      "Golden Retriever",
      "Chihuahua",
    ],
  ];
  const choices = {
    face: en
      ? ["Cheeky", "Focused", "Happy"]
      : ["Malandro", "Focado", "Alegre"],
    accessory: en
      ? ["Earring", "Shades", "Crown", "None"]
      : ["Brinco", "Óculos", "Coroa", "Nenhum"],
  };
  const root = document.createElement("dialog");
  root.id = "creator";
  root.setAttribute("aria-labelledby", "creationTitle");
  const arrow = (direction: number, key: string, label: string) =>
    '<button type="button" data-step="' +
    direction +
    '" data-key="' +
    key +
    '" aria-label="' +
    label +
    '"><svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3L6 10L13 17" stroke="currentColor" stroke-width="3.6" fill="none"/></svg></button>';
  const option = (label: string, key: string) =>
    '<div class="creatorLine"><span>' +
    label +
    '</span><div class="switcher">' +
    arrow(-1, key, label + t(" anterior", " previous")) +
    '<b id="' +
    key +
    'Value"></b>' +
    arrow(1, key, label + t(" seguinte", " next")) +
    "</div></div>";
  root.innerHTML = `
 <div class="maker">
 <h1 id="creationTitle" tabindex="-1" autofocus>${t("Criação", "Create")}</h1>
 <div class="species">
 <button data-animal="cat"><canvas></canvas>${t("Gato", "Cat")}</button>
 <button data-animal="dog"><canvas></canvas>${t("Cachorro", "Dog")}</button>
 </div>
 <div class="cardStage">
 <div class="collector">
 <canvas class="portrait" width="512" height="512"></canvas>
 <i class="eightSeal">8</i>
 <button class="nickname" aria-label="${t("Editar apelido", "Edit nickname")}"><span></span>${pencil}</button>
 <button class="pins" aria-label="${t("Escolher emblemas", "Select badges")}"></button>
 </div></div>
 <div class="tweaks">${option(t("Raça", "Breed"), "breed")}<div class="creatorLine"><span id="coatLabel">${t("Pelagem", "Fur")}</span><div class="swatches">${coats.map((color, i) => '<button data-paint="' + i + '" style="--fur:' + color + '" aria-label="' + names[i] + '"></button>').join("")}</div></div>
 ${option(t("Rosto", "Face"), "face")}${option(t("Acessório", "Accessory"), "accessory")}
 </div>
 ${saved ? '<div class="playerActions"><button class="myCard">' + t("Meu cartão", "My card") + "</button>" : ""}<button class="join">${saved ? t("Salvar", "Save") : t("Entrar", "Enter")}<i></i></button>${saved ? "</div>" : ""}
 </div>
 ${saved ? '<button class="leave" aria-label="' + t("Cancelar", "Cancel") + '">×</button>' : ""}
 <dialog class="profileSheet"></dialog>`;
  document.body.append(root);
  const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const sheet = find<HTMLDialogElement>(".profileSheet");
  const art = find<HTMLCanvasElement>(".portrait");
  const avatar = (canvas: HTMLCanvasElement, data: Profile, small = false) =>
    paintPortrait(canvas, data, small).catch(() => {
      canvas.replaceWith(
        Object.assign(document.createElement("span"), {
          textContent: t("Sem imagem", "Offline"),
        }),
      );
    });
  let customName = !!saved;
  const selected = [0, 0];
  selected[Number(p.dog)] = p.breed ?? 0;
  const coatByBreed = [
    [0, 4, 2, 5],
    [3, 4, 2, 3],
  ];
  coatByBreed[Number(p.dog)][p.breed ?? 0] = p.coat;
  function changeModel(i: number) {
    selected[Number(p.dog)] = i;
    if (i) p.breed = i;
    else delete p.breed;
    p.coat = coatByBreed[Number(p.dog)][i];
    update();
  }
  const animals = root.querySelectorAll<HTMLButtonElement>("[data-animal]");
  animals.forEach((el, i) => {
    void avatar(
      el.querySelector("canvas")!,
      {
        ...p,
        breed: 0,
        dog: !!i,
        coat: i ? 3 : 0,
        face: 0,
        accessory: i ? 1 : 3,
      },
      true,
    );
    el.onclick = () => {
      if (p.dog === !!i) return;
      p.dog = !!i;
      if (!customName) p.name = p.dog ? "Lucky" : t("Sombra", "Shadow");

      if (!saved && !changedAccessory) p.accessory = p.dog ? 1 : 0;
      changeModel(selected[i]);
    };
  });
  let changedAccessory = false;
  const paint = root.querySelectorAll<HTMLButtonElement>("[data-paint]");
  paint.forEach(
    (button, i) =>
      (button.onclick = () => {
        p.coat = i;
        coatByBreed[Number(p.dog)][p.breed ?? 0] = i;
        update();
      }),
  );
  root.querySelectorAll<HTMLButtonElement>("[data-step]").forEach(
    (button) =>
      (button.onclick = () => {
        if (button.dataset.key === "breed") {
          changeModel(((p.breed ?? 0) + Number(button.dataset.step) + 4) % 4);
          return;
        }
        const key = button.dataset.key as keyof typeof choices;
        if (key === "accessory") changedAccessory = true;
        const n = choices[key].length;
        p[key] = (p[key] + Number(button.dataset.step) + n) % n;
        update();
      }),
  );
  function update() {
    void avatar(art, p);
    animals.forEach((el, i) =>
      el.setAttribute("aria-pressed", String(p.dog === !!i)),
    );
    find("#breedValue").textContent = breeds[Number(p.dog)][p.breed ?? 0];
    find("#coatLabel").textContent = isSphynx(p)
      ? t("Pele", "Skin")
      : t("Pelagem", "Fur");
    paint.forEach((el, i) => {
      el.style.setProperty("--fur", palette(p)[i]);
      el.setAttribute(
        "aria-label",
        i === 2 && p.dog && p.breed === 2
          ? t("Dourado", "Gold")
          : isSphynx(p) && i === 2
            ? t("Rosado", "Pink")
            : names[i],
      );
      el.setAttribute("aria-pressed", String(i === p.coat));
    });
    find("#faceValue").textContent = choices.face[p.face];
    find("#accessoryValue").textContent = choices.accessory[p.accessory];
    const nick = find(".nickname span");
    nick.textContent = p.name;
    nick.style.fontSize =
      Math.min(14, 104 / Math.max(1, p.name.length)) + "cqw";
    const pins = p.pins.filter((id) => unlocked.includes(id));
    find(".pins").innerHTML = [0, 1, 2]
      .map((i) => badge(pins[i] ?? -1))
      .join("");
  }
  const closeLabel = t("Voltar", "Back");
  find(".nickname").onclick = () => {
    sheet.innerHTML =
      '<form><label for="playerName">' +
      t("Apelido", "Nickname") +
      '</label><input id="playerName" autocomplete="off" maxlength="14" required autofocus><div><button type="button">' +
      closeLabel +
      '</button><button type="submit">OK</button></div></form>';
    const input = find<HTMLInputElement>("#playerName");
    input.value = p.name;
    find(".profileSheet button").onclick = () => sheet.close();
    find("form").onsubmit = (e) => {
      e.preventDefault();
      if (!input.value.trim()) {
        input.value = "";
        input.reportValidity();
        return;
      }
      p.name = input.value.trim();
      customName = true;
      sheet.close();
      update();
    };
    sheet.showModal();
    input.focus();
    input.select();
  };
  find(".pins").onclick = () => {
    sheet.innerHTML =
      "<h2>" +
      t("Emblemas", "Badges") +
      "</h2><p>" +
      (unlocked.length
        ? t(
            "Escolha até três troféus para exibir.",
            "Pick up to three trophies to display.",
          )
        : t(
            "Encaçape uma bola no Roguelike para ganhar Polaris.",
            "Pot a ball in Roguelike to earn Polaris.",
          )) +
      '</p><div class="pinGrid">' +
      unlocked
        .map(
          (i) =>
            '<button data-pin="' +
            i +
            '">' +
            badge(i) +
            awards[i][4] +
            "</button>",
        )
        .join("") +
      '</div><button class="pinDone">OK</button>';
    const all = sheet.querySelectorAll<HTMLButtonElement>("[data-pin]");
    const sync = () =>
      all.forEach((el) => {
        const on = p.pins.includes(Number(el.dataset.pin));
        el.setAttribute("aria-pressed", String(on));
        el.disabled = !on && p.pins.length >= 3;
      });
    all.forEach(
      (el) =>
        (el.onclick = () => {
          const i = Number(el.dataset.pin);
          p.pins = p.pins.includes(i)
            ? p.pins.filter((v) => v !== i)
            : [...p.pins, i];
          sync();
          update();
        }),
    );
    sync();
    find(".pinDone").onclick = () => sheet.close();
    sheet.showModal();
  };
  const close = () => {
    root.close();
    root.remove();
  };
  if (saved)
    find(".myCard").onclick = async () => {
      sheet.innerHTML =
        '<canvas class="postcard" width="960" height="1560"></canvas><div class="delivery"></div><button class="dismiss">' +
        t("Voltar", "Back") +
        "</button>";
      find(".dismiss").onclick = () => sheet.close();
      sheet.showModal();
      const canvas = find<HTMLCanvasElement>(".postcard"),
        c = canvas.getContext("2d")!;
      const host = find(".delivery");
      const fill = (
        color: string,
        x: number,
        y: number,
        w: number,
        h: number,
      ) => {
        c.fillStyle = color;
        c.fillRect(x, y, w, h);
      };
      const ink = "#101426",
        gold = "#ffd46e",
        cream = "#fff0c9",
        mint = "#75efcc";
      const label = (
        text: string,
        x: number,
        y: number,
        size: number,
        color: string,
        max = 850,
        font = "Bangers",
      ) => {
        c.font = "400 " + size + 'px "' + font + '"';
        c.fillStyle = color;
        c.textAlign = "center";
        c.fillText(text, x, y, max);
      };
      try {
        const portrait = document.createElement("canvas");
        await Promise.all([paintPortrait(portrait, p), document.fonts.ready]);
        // Full square art with its own header and a separate printed nameplate.
        fill(ink, 0, 0, 960, 1560);
        c.drawImage(portrait, 32, 126, 896, 896);
        c.strokeStyle = gold;
        c.lineWidth = 8;
        c.strokeRect(28, 28, 904, 1504);
        label("BREAKPOINT", 298, 108, 82, gold, 492);
        label("ROGUE POOL", 747, 92, 39, cream, 314, "Lilita One");
        fill("#ec533d", 32, 118, 896, 8);
        fill("#ec533d", 32, 1022, 896, 9);
        fill(cream, 32, 1031, 896, 139);
        label(p.name, 480, 1147, 124, "#f9a354", 794);
        label(p.name, 480, 1140, 124, ink, 794);
        c.save();
        c.translate(0, 357);
        const pins = p.pins.length ? p.pins : unlocked.slice(-3);
        pins.forEach((id, i) => {
          const x = 480 + (i - (pins.length - 1) / 2) * 280;
          c.beginPath();
          c.arc(x, 882, 47, 0, Math.PI * 2);
          c.fillStyle = colors[id % 5];
          c.fill();
          c.stroke();
          label(glyphs[id], x, 902, 57, cream, 78, "sans-serif");
          label(awards[id][4], x, 975, 32, cream, 254, "Lilita One");
        });
        if (!pins.length) label(t("Estreante", "Rookie"), 480, 927, 70, gold);
        fill("#35425c", 62, 1003, 836, 3);
        [unlocked.length + "/" + awards.length, stats.pots, stats.best].forEach(
          (n, i) => {
            label(String(n), 201 + 279 * i, 1091, 79, i ? cream : mint, 244);
            label(
              [
                t("TROFÉUS", "TROPHIES"),
                t("BOLAS", "POTS"),
                t("RECORDE", "BEST"),
              ][i],
              201 + 279 * i,
              1142,
              31,
              gold,
              252,
              "Lilita One",
            );
          },
        );
        c.restore();
        canvas.toBlob((blob) => {
          if (blob)
            delivery(
              host,
              new File(
                [blob],
                "Breakpoint-" + p.name.replace(/[^\p{L}\d-]/gu, "_") + ".png",
                { type: "image/png" },
              ),
              en,
            );
        }, "image/png");
      } catch {
        host.textContent = t(
          "Erro ao criar o cartão.",
          "Could not create card.",
        );
      }
    };
  if (saved) find(".leave").onclick = close;
  root.oncancel = (e) => {
    e.preventDefault();
    if (saved) close();
  };
  find(".join").onclick = () => {
    close();
    done(p);
  };
  root.showModal();
  update();
}
