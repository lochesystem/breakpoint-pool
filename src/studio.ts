import "./studio.css";

let dismiss: (() => void) | undefined;

export function skipStudio() {
  if (!dismiss) return false;
  dismiss();
  return true;
}

export function showStudio(en: boolean, effects: number) {
  if (
    dismiss ||
    typeof HTMLDialogElement === "undefined" ||
    !("showModal" in HTMLDialogElement.prototype)
  )
    return;
  const dialog = document.createElement("dialog");
  dialog.id = "studioIntro";
  dialog.setAttribute("aria-label", "Twin Tails");
  dialog.innerHTML = `<video playsinline preload="auto" disablepictureinpicture aria-hidden="true"></video>
    <button class="skipIntro" autofocus>${en ? "Skip" : "Pular"} ›</button>
    <button class="introSound" hidden>${en ? "Enable sound" : "Ativar som"}</button>`;
  const video = dialog.querySelector("video")!;
  const sound = dialog.querySelector<HTMLButtonElement>(".introSound")!;
  video.volume = Math.max(0, Math.min(1, effects / 100));
  video.muted = !effects;
  video.src = video.canPlayType('video/mp4; codecs="avc1.640028, mp4a.40.2"')
    ? "./twin-tails.mp4"
    : "./twin-tails.webm";
  document.body.append(dialog);
  dialog.showModal();

  let timer = 0;
  let closing = false;
  const finish = () => {
    if (closing) return;
    closing = true;
    clearTimeout(timer);
    video.pause();
    dialog.classList.add("leaving");
    window.setTimeout(() => {
      dialog.close();
      dialog.remove();
      dismiss = undefined;
    }, 240);
  };
  dismiss = finish;
  dialog.oncancel = (e) => {
    e.preventDefault();
    finish();
  };
  dialog.onclick = (e) => {
    if (closing) return;
    if (e.target !== sound) finish();
    else {
      video.muted = false;
      sound.hidden = true;
      void video.play().catch(finish);
    }
  };
  video.onended = video.onerror = finish;
  // Never trap the player on the splash if the network or decoder stalls.
  timer = window.setTimeout(finish, 2800);
  video.onplaying = () => {
    if (closing) return;
    clearTimeout(timer);
    timer = window.setTimeout(finish, 6500);
  };
  void video.play().catch((error) => {
    if (closing) return;
    if (error.name !== "NotAllowedError" || video.muted) return finish();
    video.muted = true;
    sound.hidden = false;
    void video.play().catch(finish);
  });
}
