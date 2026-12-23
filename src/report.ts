import { accuracy, clock, records, type Report, type Line } from "./matchStats";
import "./report.css";
export function addReport(
  host: Element,
  report: Report,
  mode: "run" | "orbit" | "cpu" | "local",
  en: boolean,
) {
  const t = (pt: string, english: string) => (en ? english : pt);
  const title = t("Estatísticas", "Statistics");
  const dual = mode === "cpu" || mode === "local";
  const label =
    mode === "run"
      ? t("Trilha", "Run")
      : mode === "orbit"
        ? t("Fase", "Stage")
        : t("Clássico", "Classic");
  const button = document.createElement("button");
  button.className = "matchReport";
  button.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><rect x="1" y="9" width="4" height="8" rx="1"/><rect x="7" y="2" width="4" height="15" rx="1"/><rect x="13" y="6" width="4" height="11" rx="1"/></svg>' +
    title;
  const key = "bp-records-" + mode;
  const self = report.players[0];
  let best = records({}, self),
    persisted = false;
  if (mode !== "local" && !report.partial) {
    try {
      best = records(JSON.parse(localStorage.getItem(key) || "{}") || {}, self);
      localStorage.setItem(key, JSON.stringify(best));
      persisted = true;
    } catch {
      /* Storage may be disabled. The current report still works. */
    }
  }
  button.onclick = () => {
    const dlg = document.createElement("dialog");
    dlg.className = "scoreSheet";
    dlg.setAttribute("aria-label", title);
    const lines = report.players.slice(0, dual ? 2 : 1);
    const row = (name: string, read: (l: Line) => number) =>
      '<div class="statRow"><span>' +
      name +
      "</span>" +
      lines.map((l) => "<b>" + read(l) + "</b>").join("") +
      "</div>";
    const streak = t("Melhor série", "Best streak"),
      balls = t("Encaçapadas", "Balls potted"),
      multi = t("Tacadas múltiplas", "Multi-pot shots");
    dlg.innerHTML = `<div class="sheetHead"><span>${label} &nbsp; / &nbsp; ${clock(report.seconds)}</span><button aria-label="${t("Fechar", "Close")}">×</button></div>
 <h2>${title}</h2>
 <div class="sheetPlayers">${lines.map((l, i) => `<div><div class="shotRing" style="--progress:${accuracy(l)}%"><b>${accuracy(l)}%</b></div><strong>${mode === "local" ? t("Jogador ", "Player ") + (i + 1) : i ? "CPU" : t("Você", "You")}</strong><small>${l.hits} / ${l.shots} ${t("tacadas", "shots")}</small></div>`).join("")}</div>
 <p>${t("Precisão", "Accuracy")} · ${t("Tacadas com ao menos uma bola válida.", "Shots with at least one valid pot.")}</p>
 <section>${row(balls, (l) => l.balls)}${row(streak, (l) => l.longest)}${row(multi, (l) => l.multi)}</section>
 ${persisted ? `<footer><strong>★ &nbsp;${t("Recordes pessoais", "Personal bests")}</strong><div>${[balls, streak, multi].map((k, i) => `<span><b>${[best.balls, best.longest, best.multi][i]}</b>${k}</span>`).join("")}</div></footer>` : ""}
 ${report.partial ? "<p>" + t("Dados desde a atualização.", "Data since the update.") + "</p>" : ""}`;
    dlg.querySelector("button")!.onclick = () => dlg.close();
    dlg.onclose = () => dlg.remove();
    dlg.addEventListener("keydown", (e) => e.stopPropagation());
    document.body.append(dlg);
    dlg.showModal();
  };
  const primary = host.querySelector(".primary,.launch");
  if (primary) primary.after(button);
  else host.append(button);
}
