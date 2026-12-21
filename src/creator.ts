import "@fontsource/bangers/latin-400.css";
import "./creator.css";
import { awards } from "./career";
import { coats, paintPortrait, type Profile } from "./portrait";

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
 <div class="tweaks"><div class="creatorLine"><span>${t("Pelagem", "Fur")}</span><div class="swatches">${coats.map((color, i) => '<button data-paint="' + i + '" style="--fur:' + color + '" aria-label="' + names[i] + '"></button>').join("")}</div></div>
 ${option(t("Rosto", "Face"), "face")}${option(t("Acessório", "Accessory"), "accessory")}
 </div>
 <button class="join">${saved ? t("Salvar", "Save") : t("Entrar", "Enter")}<i></i></button>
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
  const animals = root.querySelectorAll<HTMLButtonElement>("[data-animal]");
  animals.forEach((el, i) => {
    void avatar(
      el.querySelector("canvas")!,
      { ...p, dog: !!i, coat: i ? 3 : 0, face: 0, accessory: i ? 1 : 3 },
      true,
    );
    el.onclick = () => {
      if (p.dog === !!i) return;
      p.dog = !!i;
      if (!customName) p.name = p.dog ? "Lucky" : t("Sombra", "Shadow");
      if (!saved && !changedCoat) p.coat = p.dog ? 3 : 0;
      if (!saved && !changedAccessory) p.accessory = p.dog ? 1 : 0;
      update();
    };
  });
  let changedCoat = false,
    changedAccessory = false;
  const paint = root.querySelectorAll<HTMLButtonElement>("[data-paint]");
  paint.forEach(
    (button, i) =>
      (button.onclick = () => {
        p.coat = i;
        changedCoat = true;
        update();
      }),
  );
  root.querySelectorAll<HTMLButtonElement>("[data-step]").forEach(
    (button) =>
      (button.onclick = () => {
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
    paint.forEach((el, i) =>
      el.setAttribute("aria-pressed", String(i === p.coat)),
    );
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
