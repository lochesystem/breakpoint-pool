import type { Sound } from "./audio";

// Composite immediately after WebGL renders. No screen, microphone or UI capture.
export function recordShot(
  layers: HTMLCanvasElement[],
  audio: Sound,
  finish: (file?: File) => void,
) {
  const source = layers[0];
  const film = document.createElement("canvas");
  const scale = Math.min(
    1280 / Math.max(source.width, source.height),
    720 / Math.min(source.width, source.height),
  );
  film.width = Math.round((source.width * scale) / 4) * 4;
  film.height = Math.round((source.height * scale) / 4) * 4;
  const ctx = film.getContext("2d", { alpha: false })!;
  const stream = film.captureStream(30);
  const sound = audio.ctx?.createMediaStreamDestination?.();
  if (sound) stream.addTrack(sound.stream.getAudioTracks()[0]);
  const formats = sound
    ? [
        "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ]
    : ["video/mp4;codecs=avc1.42E01F", "video/webm"];
  const chunks: Blob[] = [];
  let cancelled = false,
    failed = false;
  const clear = () => {
    if (audio.capture === sound) audio.capture = undefined;
    stream.getTracks().forEach((track) => track.stop());
    document.removeEventListener("visibilitychange", hidden);
  };
  const hidden = () => {
    if (document.hidden && recorder.state === "recording") {
      failed = true;
      recorder.stop();
    }
  };
  let recorder: MediaRecorder;
  try {
    const mimeType = formats.find((m) => MediaRecorder.isTypeSupported(m));
    if (!mimeType) throw Error("no encoder");
    recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 2800000,
    });
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onerror = () => {
      failed = true;
    };
    recorder.onstop = () => {
      clear();
      if (cancelled) return;
      const ext = mimeType.includes("mp4") ? "mp4" : "webm";
      finish(
        failed || !chunks.length
          ? undefined
          : new File(chunks, "Breakpoint-Replay." + ext, {
              type: "video/" + ext,
            }),
      );
    };
    audio.capture = sound;
    recorder.start();
    document.addEventListener("visibilitychange", hidden);
  } catch (e) {
    clear();
    throw e;
  }
  const w = film.width,
    h = film.height;
  const frame = () => {
    ctx.fillStyle = "#0e1426";
    ctx.fillRect(0, 0, w, h);
    const k = Math.min(w / source.width, h / source.height);
    const dx = source.width * k,
      dy = source.height * k;
    for (const layer of layers)
      ctx.drawImage(layer, (w - dx) / 2, (h - dy) / 2, dx, dy);
    const size = Math.round(Math.min(w, h) * 0.045);
    ctx.font = size + "px Bangers";
    ctx.fillStyle = "#101426db";
    ctx.fillRect(0, 0, size * 6.2, size * 1.42);
    ctx.fillStyle = "#ffdb73";
    ctx.fillText("BREAKPOINT", size * 0.38, size * 1.1);
  };
  return {
    frame,
    stop(cancel = false) {
      cancelled = cancel;
      if (recorder.state !== "inactive") recorder.stop();
    },
  };
}
