// On phones that only allow an orientation lock in fullscreen, offer that
// option in landscape. Never force fullscreen while the player is typing.
export function portraitLock(android: boolean, english: () => boolean) {
  const phone =
    android ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!phone) return;
  const orientation = screen.orientation as ScreenOrientation & {
    lock?: (key: "portrait") => Promise<void>;
  };
  const guard = document.createElement("dialog");
  guard.id = "portraitGuard";
  guard.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:none;background:radial-gradient(ellipse at top,#163531,#0b1021 80%);color:#fff0cc;margin:auto;text-align:center;padding:0";
  guard.innerHTML =
    '<div style="display:grid;place-content:center;justify-items:center;height:100%;gap:12px"><svg width="48" height="64" viewBox="0 0 48 64" fill="none" stroke="#74eacc" stroke-width="4"><rect x="6" y="3" width="36" height="58" rx="7"/><path d="M18 53h12"/></svg><strong style="font:32px Bangers;letter-spacing:1px"></strong><button style="background:#ffcb52;color:#101426;font:18px var(--paint)"></button></div>';
  document.body.append(guard);
  const button = guard.querySelector("button")!;
  const lock = async () => {
    try {
      await orientation?.lock?.("portrait");
    } catch {
      /* Browser needs a gesture or does not support locking. */
    }
  };
  const sync = () => {
    const input = document.activeElement?.matches(
      "input,textarea,[contenteditable=true]",
    );
    if (innerHeight >= innerWidth || input || document.hidden) {
      if (guard.open) guard.close();
      return;
    }
    if (guard.open) return;
    guard.querySelector("strong")!.textContent = english()
      ? "Turn your phone upright"
      : "Vire o celular para a vertical";
    button.textContent = english() ? "Try fullscreen" : "Tentar em tela cheia";
    button.hidden =
      android ||
      !document.fullscreenEnabled ||
      !!document.fullscreenElement ||
      !orientation?.lock;
    guard.showModal();
  };
  guard.oncancel = (e) => e.preventDefault();
  button.onclick = () => {
    document.documentElement
      .requestFullscreen()
      .catch(() => (button.hidden = true));
  };
  addEventListener("resize", sync);
  document.addEventListener("focusout", () => setTimeout(sync, 200));
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("fullscreenchange", () => {
    button.hidden = true;
    void lock();
    sync();
  });
  document.addEventListener("pointerup", () => void lock(), { once: true });
  void lock();
  sync();
}
