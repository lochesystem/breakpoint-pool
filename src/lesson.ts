import type { Projection } from "./tapAim";
import "./lesson.css";
import { paintPortrait, type Profile } from "./portrait";
import { make, R } from "./physics";

// Aim at the contact point behind the 3 along the diagonal to the corner.
export const rackLesson = () => [make(-0.11, -0.2), make(-0.95, -0.475, 3)];
export const targetAngle = Math.atan2(
  -0.475 + (2 * R) / Math.sqrt(5) + 0.2,
  -0.95 + (4 * R) / Math.sqrt(5) + 0.11,
);
export function lessonTour(
  profile: Profile | null,
  en: boolean,
  floating: boolean,
  exit: () => void,
  align: () => void,
  retry: () => void,
  setupSecond: () => void,
  replay: () => void,
) {
  const t = (pt: string, eng: string) => (en ? eng : pt);
  const root = document.createElement("aside");
  function position() {
    const b = document
      .querySelector("#hud [data-act=pause]")
      ?.getBoundingClientRect();
    if (b) {
      root.style.setProperty("--pauseX", b.x + b.width / 2 - 24 + "px");
      root.style.setProperty("--pauseY", b.y + b.height / 2 - 21 + "px");
    }
  }
  const observer = new ResizeObserver(position);
  observer.observe(document.getElementById("hud")!);
  root.id = "lessonTour";
  root.innerHTML =
    '<div class="tip"><canvas></canvas><div aria-live="polite"><b></b><p></p></div><button class="next"></button></div><button class="skip">' +
    t("Pular ×", "Skip ×") +
    "</button>";
  const ring = document.createElement("i");
  ring.className = "tapRing";
  ring.setAttribute("aria-hidden", "true");
  root.append(ring);
  document.body.append(root);
  if (profile)
    void paintPortrait(root.querySelector("canvas")!, profile, true).catch(() =>
      root.querySelector("canvas")?.remove(),
    );
  const next = root.querySelector<HTMLButtonElement>(".next")!;
  root.querySelector<HTMLButtonElement>(".skip")!.onclick = exit;
  let step = "",
    lastAngle = 0,
    second = false;
  function show(
    id: string,
    title: string,
    body: string,
    action = "",
    fn = exit,
  ) {
    step = root.dataset.step = document.body.dataset.lesson = id;
    root.querySelector("b")!.textContent = title;
    root.querySelector("p")!.textContent = body;
    next.hidden = !action;
    next.textContent = action;
    next.onclick = fn;
  }
  const start = () => {
    lastAngle = targetAngle + Math.PI - 0.52;
    show(
      "goal",
      t("Primeira tacada", "First shot"),
      t(
        "Faça 600 pontos em até 5 tacadas. Comece pela bola 3.",
        "Here the goal is 600 points in 5 shots. Let's start with the 3 ball.",
      ),
      t("Mirar", "Aim"),
      () =>
        show(
          "tap",
          t("Vire o taco", "Turn the cue"),
          t(
            "Toque na bola 3, dentro do círculo. Se o caminho estiver livre, o taco vira direto para ela.",
            "Tap the circled 3 ball. If the path is clear, the cue turns toward it.",
          ),
        ),
    );
  };
  function fineHint(left: boolean) {
    root.dataset.direction = left ? "left" : "right";
    const arrow = left ? "‹" : "›";
    root.querySelector("p")!.textContent = t(
      "Toque aos poucos na seta " +
        arrow +
        " destacada. Ajuste até a bola apontar para a caçapa do canto.",
      "Tap the highlighted " +
        arrow +
        " arrow until the ball lines up with the corner pocket.",
    );
  }
  function lock() {
    align();
    show(
      "ready",
      second ? t("Tudo ou nada", "All or nothing") : t("Na mira!", "Lined up!"),
      second
        ? t(
            "Especial ativo! Toque em Bater e encaçape a 6 com força média.",
            "Power armed! Tap Shoot and pot the 6 at medium power.",
          )
        : t(
            "Toque em Bater. Depois puxe para baixo sobre a mesa e solte.",
            "Tap Shoot. Then drag down on the table and release.",
          ),
    );
  }
  function armed() {
    lastAngle = targetAngle - 0.65;
    root.dataset.direction = "drag";
    show(
      "aim",
      t("Agora, gire à mão", "Now turn by hand"),
      floating
        ? t(
            "Arraste para a direita no pano e segure até mirar na 6. Quanto mais longe do início, mais rápido o taco gira.",
            "Drag right on the felt and hold until you aim at the 6. Drag farther to turn faster.",
          )
        : t(
            "Toque atrás da branca e arraste a ponta de trás do taco até mirar na 6.",
            "Touch behind the cue ball and drag the butt of the cue until you aim at the 6.",
          ),
    );
  }
  start();
  return {
    armed,
    get step() {
      return step;
    },
    tapped(angle: number) {
      lastAngle = angle;
      show("aim", t("Ajuste o corte", "Fine-tune the cut"), "");
      fineHint(true);
    },
    update(angle: number, ball: Projection | null) {
      if (step === "tap" && ball) {
        ring.style.left = ball.x + "px";
        ring.style.top = ball.y + "px";
        ring.style.width = Math.max(38, ball.radius * 3.8) + "px";
      }
      if (step !== "aim" || angle === lastAngle) return;
      const error = (v: number) =>
        Math.atan2(Math.sin(v - targetAngle), Math.cos(v - targetAngle));
      const delta = error(angle),
        old = error(lastAngle);
      lastAngle = angle;
      if (
        Math.abs(delta) < 0.0019 ||
        (delta * old <= 0 && Math.abs(delta - old) < 0.25)
      )
        lock();
      else if (
        root.dataset.direction !== "drag" &&
        root.dataset.direction !== (delta > 0 ? "left" : "right")
      )
        fineHint(delta > 0);
    },
    launch() {
      show("roll", "", "");
    },
    result(points: number, scratch: boolean, power: number, score: number) {
      if (points <= 0 || scratch) {
        show(
          "miss",
          scratch ? t("A branca caiu", "Scratch") : t("Quase lá!", "Almost!"),
          scratch
            ? t(
                "Use menos força para a branca ficar na mesa.",
                "Use less power to keep the cue ball on the table.",
              )
            : power < 20
              ? t(
                  "Faltou força. Puxe mais, até a barra chegar à metade.",
                  "Pull farther, about halfway up the power bar.",
                )
              : t(
                  "Tente de novo com força média. O treino não gasta suas tacadas.",
                  "Try again at medium power. Practice costs no shots.",
                ),
          t("Repetir", "Retry"),
          () => {
            retry();
            lock();
          },
        );
      } else if (second) {
        show(
          "won",
          t("Meta batida!", "Goal met!"),
          t(
            "Série de 1,5× e especial de 2×. Você fez " +
              score +
              " pontos! Na campanha, compre um refil na loja.",
            "1.5× streak and 2× special. You scored " +
              score +
              "! Buy one refill per run in the shop.",
          ),
          t("Concluir", "Finish"),
        );
        const again = document.createElement("button");
        again.textContent = t("▶ Rever tacada", "▶ Watch replay");
        again.className = "again";
        again.onclick = replay;
        root.querySelector(".tip")!.append(again);
      } else
        show(
          "score",
          "+" + points + " PTS",
          t(
            "Encaçape de novo para ganhar 1,5× na próxima tacada.",
            "Pot again to earn a 1.5× streak bonus.",
          ),
          t("Continuar", "Next"),
          () => {
            second = true;
            setupSecond();
            show(
              "gear",
              t("Dobre os pontos", "Double up"),
              t(
                "Toque em Itens lá em cima e ative o especial do taco. Você tem uma carga por campanha.",
                "Tap Items above and arm your cue power. You have one charge per run.",
              ),
            );
          },
        );
    },
    close() {
      observer.disconnect();
      root.remove();
      delete document.body.dataset.lesson;
    },
  };
}
