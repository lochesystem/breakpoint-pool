import { Capacitor, registerPlugin } from "@capacitor/core";
const native = Capacitor.getPlatform() === "android";
const files = registerPlugin<{
  send(options: { data: string; mime: string; save: boolean }): Promise<void>;
}>("PoolFiles");

export function delivery(host: HTMLElement, file: File, en: boolean) {
  const t = (pt: string, eng: string) => (en ? eng : pt);
  const canShare =
    native ||
    (typeof navigator.share === "function" &&
      navigator.canShare?.({ files: [file] }));
  host.innerHTML =
    '<div class="fileActions">' +
    (canShare
      ? '<button class="sendFile">' + t("Compartilhar", "Share") + "</button>"
      : "") +
    '<button class="saveFile">' +
    t("Baixar", "Download") +
    '</button></div><output role="status"></output>';
  const status = host.querySelector("output")!;
  async function send(save: boolean) {
    const keys = host.querySelectorAll("button");
    keys.forEach((k) => (k.disabled = true));
    status.textContent = "";
    try {
      if (native) {
        status.textContent = t("Preparando arquivo…", "Preparing file…");
        const data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1]);
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        });
        await files.send({ data, mime: file.type, save });
        status.textContent = "";
      } else if (!save) await navigator.share({ files: [file] });
      else {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(file);
        link.download = file.name;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        status.textContent = t(
          "Não foi possível enviar. Tente baixar o arquivo.",
          "Could not send. Try downloading the file.",
        );
    } finally {
      keys.forEach((k) => (k.disabled = false));
    }
  }
  const share = host.querySelector<HTMLButtonElement>(".sendFile");
  if (share) share.onclick = () => void send(false);
  host.querySelector<HTMLButtonElement>(".saveFile")!.onclick = () =>
    void send(true);
}
