// Opening Google Voice. With the Dial Room helper extension installed (extension/ in this repo),
// it reuses the Google Voice tab you already have open. Without it, the browser opens a tab.

export const VOICE_HOME = "https://voice.google.com/u/0/calls";

/** True when the helper extension is installed in this browser. */
export function hasVoiceHelper(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.dialroomVoice === "1";
}

let seq = 0;

/** Dials in (or, with focusOnly, just brings forward) the open Google Voice tab. */
export function openVoice(url: string, opts: { focusOnly?: boolean } = {}): void {
  if (!hasVoiceHelper()) {
    window.open(url, "dialroom-voice");
    return;
  }
  const id = ++seq;
  let answered = false;
  const onDone = (e: MessageEvent) => {
    if (e.source !== window || e.data?.type !== "dialroom:voice-done" || e.data.id !== id) return;
    answered = true;
    window.removeEventListener("message", onDone);
    if (!e.data.ok) window.open(url, "dialroom-voice");
  };
  window.addEventListener("message", onDone);
  window.postMessage({ type: "dialroom:voice", id, url, focusOnly: !!opts.focusOnly }, "*");
  // Extension asleep or just updated: don't leave the click hanging
  setTimeout(() => {
    if (answered) return;
    window.removeEventListener("message", onDone);
    window.open(url, "dialroom-voice");
  }, 2000);
}
