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
    lastAngle = targetAngle - 0.27;
    show(
      "goal",
      t("Primeira tacada", "First shot"),
      t(
        "Faça 600 pontos em até 5 tacadas. Comece pela bola 3.",
        "Here the goal is 600 points in 5 shots. Let's start with the 3 ball.",
      ),
      t("Mirar", "Aim"),
      aim,
    );
  };
  function aim() {
    show(
      "aim",
      t("Mire na 3", "Aim at the 3"),
      floating
        ? t(
            "Arraste devagar para a direita e segure. Solte quando a mira encaixar.",
            "Drag slowly to the right and hold. Release when the aim locks.",
          )
        : t(
            "Toque atrás da branca e gire o taco até alinhar com a 3.",
            "Touch behind the cue ball and rotate the cue toward the 3.",
          ),
      t("Alinhar", "Line up"),
      lock,
    );
  }
  function lock() {
    if (second) {
      armed();
      return;
    }
    align();
    show(
      "ready",
      t("Na mira!", "Lined up!"),
      t(
        "Toque em Bater. Depois puxe para baixo sobre a mesa e solte.",
        "Tap Shoot. Then drag down on the table and release.",
      ),
    );
  }
  function armed() {
    align();
    show(
      "ready",
      t("Tudo ou nada", "All or nothing"),
      t(
        "Especial ativo! Toque em Bater e encaçape a 6 com força média.",
        "Power armed! Tap Shoot and pot the 6 at medium power.",
      ),
    );
  }
  start();
  return {
    armed,
    get step() {
      return step;
    },
    update(angle: number) {
      if (step !== "aim") return;
      const old = lastAngle;
      lastAngle = angle;
      if (
        Math.abs(angle - targetAngle) < 0.016 ||
        (old < targetAngle && angle > targetAngle && angle - old < 0.2)
      )
        lock();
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
