import { paintPortrait, type Profile } from "./portrait";
import { aimTravel, cueRate } from "./controls";
import { pullPower } from "./stroke";
import type { Sound } from "./audio";
import "./lesson.css";

const felt = `<svg viewBox="0 0 320 236" aria-hidden="true">
 <defs>
 <radialGradient id="cloth"><stop stop-color="#239c83"/><stop offset="1" stop-color="#0c544f"/></radialGradient>
 <radialGradient id="ivory" cx=".32" cy=".23" r=".8"><stop stop-color="white"/><stop offset=".58" stop-color="#fff4cf"/><stop offset="1" stop-color="#baa68c"/></radialGradient>
 <radialGradient id="cherry" cx=".27" cy=".2" r=".8"><stop stop-color="#ff9074"/><stop offset=".5" stop-color="#ef303e"/><stop offset="1" stop-color="#840e29"/></radialGradient>
 <pattern id="grain" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#031c29" opacity=".24"/></pattern>
 </defs>
 <rect width="320" height="236" rx="13" fill="#46211c"/>
 <rect x="5" y="5" width="310" height="247" rx="9" fill="#a55a34" stroke="#ffce82" stroke-width="2"/>
 <path d="M15 16H305V240H15Z" fill="url(#cloth)" stroke="#082e32" stroke-width="6"/>
 <path d="M16 16H304V240H16Z" fill="url(#grain)"/>
 <path d="M80 10h45m70 0h45M9 68v74m302 0V68" stroke="#ffd079" stroke-dasharray="3 19" stroke-width="3"/>
 <g fill="#0c0a19" stroke="#ffc962" stroke-width="3"><circle cx="18" cy="18" r="13"/><circle cx="302" cy="18" r="13"/><circle cx="160" cy="17" r="18"/></g>
 <path d="M160 82V31" stroke="#ffdd79" stroke-dasharray="4 4" stroke-width="2"/>
 <path d="M152 43L160 34L168 43" fill="none" stroke="#ffdd79" stroke-width="3"/>
 <g class="lessonAim"><path d="M160 150V101" stroke="#fff" stroke-width="2.4"/><circle cx="160" cy="102" r="12" stroke="#fff" stroke-width="1.8" fill="none"/>
 <g class="lessonCue"><path d="M160 282V179" stroke="#1e243d" stroke-width="10"/><path d="M160 285V181" stroke="#ffce7d" stroke-width="7"/><path d="M160 228V180" stroke="#fff1c2" stroke-width="4"/><path d="M160 184V178" stroke="#44cfff" stroke-width="5"/></g></g>
 <g class="lessonRed"><circle cx="162" cy="81" r="13" fill="#052c35" opacity=".6"/><circle cx="160" cy="78" r="12" fill="url(#cherry)"/><circle cx="160" cy="78" r="6.6" fill="#fff2cb"/><text x="160" y="82" text-anchor="middle" font-size="11" font-weight="900" fill="#271325">3</text></g>
 <g class="lessonWhite"><circle cx="162" cy="163" r="13" fill="#052c35" opacity=".6"/><circle cx="160" cy="160" r="12" fill="url(#ivory)"/></g>
 </svg>`;

export function lessonTour(
  profile: Profile | null,
  cfg: { en: boolean; floating: boolean; aim: number },
  audio: Sound,
  fromSettings = false,
) {
  if (document.getElementById("lessonTour")) return;
  const t = (pt: string, en: string) => (cfg.en ? en : pt);
  const root = document.createElement("dialog");
  root.id = "lessonTour";
  root.setAttribute("aria-labelledby", "lessonTitle");
  root.innerHTML = `<section>
 <header><span>${t("Escola de sinuca", "Pool school")}</span><button class="skip">${fromSettings ? t("Fechar", "Close") : t("Pular", "Skip")} ×</button></header>
 <div class="lessonStage"><div class="practice">${felt}</div><div class="prompt"></div><div class="demoHand" aria-hidden="true">↔</div><div class="meterDemo"><i></i></div></div>
 <div class="words"><div class="ticks"></div><h2 id="lessonTitle"></h2><p aria-live="polite"></p></div>
 <footer><button class="prev" aria-label="${t("Voltar", "Back")}">‹</button><button class="next"></button></footer>
 </section>`;
  document.body.append(root);
  const el = (q: string) => root.querySelector<HTMLElement>(q)!;
  const board = el(".lessonStage"),
    next = el(".next"),
    prev = el(".prev");
  let index = 0,
    angle = -0.48,
    locked = false,
    playing = false,
    pointer = -1,
    x = 0,
    y = 0,
    rate = 0,
    power = 0,
    raf = 0,
    time = 0,
    timer = 0;
  const pages = [
    [
      t("Sua primeira mesa", "Your first table"),
      t(
        "No Roguelike, encaçape bolas até atingir a meta. Aqui, você tem 5 tacadas para fazer 600 pontos.",
        "In Roguelike, pot balls to hit the target. Here you have 5 shots to score 600 points.",
      ),
      t("Vamos mirar", "Try aiming"),
    ],
    [
      t("Alinhe a mira", "Line up the shot"),
      cfg.floating
        ? t(
            "Deslize para a direita na mesa. Solte quando o círculo branco ficar logo abaixo da bola 3.",
            "Slide right on the table. Let go when the white circle is just below the 3 ball.",
          )
        : t(
            "Arraste por trás da branca até alinhar o taco com a bola 3.",
            "Drag behind the cue ball to line up the cue with the 3 ball.",
          ),
      t("Mostrar como", "Show me"),
    ],
    [
      t("Puxe e solte", "Pull and release"),
      t(
        "Arraste para baixo sobre a mesa e solte. Quanto mais puxar, mais forte a tacada. Volte ao início para cancelar.",
        "Drag down on the table and release. A longer pull hits harder. Slide back up to cancel.",
      ),
      t("Ver demonstração", "Watch demo"),
    ],
    [
      t("Na caçapa!", "In the pocket!"),
      t(
        "A bola 3 vale 130 pontos. Encaçape em tacadas seguidas para aumentar o multiplicador. Se a branca cair, a série acaba.",
        "The 3 ball is worth 130 points. Keep potting on consecutive shots to grow your multiplier. A scratch breaks the streak.",
      ),
      t("Próximo", "Next"),
    ],
    [
      t("Prepare o especial", "Use your special"),
      t(
        "Abra Itens para ativar o poder do taco. Você tem uma carga para a campanha e pode comprar um único refil na loja entre mesas.",
        "Open Items to activate your cue power. You have one charge for the run and can buy one refill in the shop between tables.",
      ),
      fromSettings
        ? t("Voltar aos ajustes", "Back to settings")
        : t("Ir ao menu", "Go to menu"),
    ],
  ];
  function release() {
    pointer = -1;
    rate = 0;
    cancelAnimationFrame(raf);
    board.classList.remove("holding");
  }
  function exit() {
    release();
    clearTimeout(timer);
    root.close();
    root.remove();
  }
  function paint() {
    el(".lessonAim").style.transform = "rotate(" + angle + "rad)";
  }
  function update() {
    release();
    clearTimeout(timer);
    playing = locked = false;
    angle = index === 1 ? -0.48 : 0;
    power = 0;
    board.className = "lessonStage";
    board.style.setProperty("--draw", "0px");
    board.style.setProperty("--pct", "0%");
    paint();
    root.dataset.step = String(index);
    const [title, copy, label] = pages[index];
    el("h2").textContent = title;
    el("p").textContent = copy;
    el(".ticks").innerHTML =
      pages
        .map((_, i) => '<i class="' + (i <= index ? "lit" : "") + '"></i>')
        .join("") +
      "<small>0" +
      (index + 1) +
      " / 05</small>";
    prev.hidden = index === 0;
    next.textContent = label;
    el(".demoHand").textContent = index === 2 ? "↓" : "↔";
    const prompt = el(".prompt");
    prompt.replaceChildren();
    if (index === 0 || index === 3) {
      prompt.innerHTML = `<div class="lessonScore"><b>${index ? 130 : 0} <small>/ 600</small></b><span>${index ? 4 : 5} ${t("tacadas", "shots")}</span><div><i style="width:${index ? 21.67 : 0}%"></i></div></div>`;
      if (index)
        prompt.insertAdjacentHTML(
          "beforeend",
          "<strong>+130 <small>PTS</small></strong>",
        );
    }
    if (index === 4) {
      prompt.innerHTML = `<canvas></canvas><strong>ϟ ${t("Itens", "Items")}</strong><span>${t("1 carga • 1 refil", "1 charge • 1 refill")}</span>`;
      if (profile)
        void paintPortrait(
          prompt.querySelector("canvas")!,
          profile,
          true,
        ).catch(() => {});
    }
  }
  function align() {
    release();
    angle = 0;
    paint();
    locked = true;
    board.classList.add("aligned");
    next.textContent = t("Bater", "Shoot");
    el("p").textContent = t(
      "Boa! Toque em Bater para travar a mira. Durante a partida, use as setas de Mira fina para pequenos ajustes.",
      "Nice! Tap Shoot to lock the aim. In a match, use the fine aim arrows for small adjustments.",
    );
    audio.tone(660, 0.08, 0.13, "sine");
  }
  function rotate(now: number) {
    if (pointer < 0 || index !== 1) return;
    angle = Math.max(
      -0.85,
      Math.min(0.85, angle + rate * Math.min(0.05, (now - time) / 1000)),
    );
    time = now;
    paint();
    if (Math.abs(angle) < 0.055) {
      align();
      return;
    }
    raf = requestAnimationFrame(rotate);
  }
  function draw(d: number) {
    power = pullPower(d, Math.min(130, board.clientHeight * 0.55));
    board.style.setProperty("--draw", power * 0.42 + "px");
    board.style.setProperty("--pct", power + "%");
  }
  function fire() {
    release();
    playing = true;
    board.classList.add("fired");
    audio.cueStrike(2, 0);
    timer = window.setTimeout(() => {
      audio.pot(1, 0, false);
      index = 3;
      update();
    }, 680);
  }
  board.onpointerdown = (e) => {
    if (playing || locked || pointer >= 0 || !(index === 1 || index === 2))
      return;
    pointer = e.pointerId;
    board.setPointerCapture(pointer);
    x = e.clientX;
    y = e.clientY;
    board.classList.add("holding");
    draw(0);
    if (index === 1) {
      time = performance.now();
      raf = requestAnimationFrame(rotate);
    }
  };
  board.onpointermove = (e) => {
    if (pointer !== e.pointerId) return;
    if (index === 1) {
      if (cfg.floating) rate = cueRate(aimTravel(e.clientX - x), cfg.aim);
      else {
        const rect = board.getBoundingClientRect();
        angle = Math.max(
          -0.85,
          Math.min(
            0.85,
            Math.atan2(
              rect.left + rect.width / 2 - e.clientX,
              Math.max(12, e.clientY - rect.top - rect.height * 0.68),
            ),
          ),
        );
        paint();
      }
    } else draw(e.clientY - y);
  };
  board.onpointerup = (e) => {
    if (pointer !== e.pointerId) return;
    if (index === 2) draw(e.clientY - y);
    release();
    if (index === 2 && power) fire();
    if (index === 1 && Math.abs(angle) < 0.1) align();
  };
  board.onpointercancel = board.onlostpointercapture = (e) => {
    if (pointer === e.pointerId) {
      release();
      draw(0);
    }
  };
  next.onclick = () => {
    if (playing) return;
    if (index === 1 && !locked) {
      align();
      return;
    }
    if (index === 2) {
      playing = true;
      board.classList.add("holding", "demo");
      draw(88);
      timer = window.setTimeout(fire, 550);
      return;
    }
    if (++index === pages.length) {
      exit();
      return;
    }
    update();
  };
  prev.onclick = () => {
    if (index > 0) {
      index--;
      update();
    }
  };
  el(".skip").onclick = exit;
  root.oncancel = (e) => {
    e.preventDefault();
    exit();
  };
  root.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next.click();
    }
    if (e.key === "ArrowLeft" && index) {
      e.preventDefault();
      prev.click();
    }
  };
  update();
  root.showModal();
  next.focus({ preventScroll: true });
}
