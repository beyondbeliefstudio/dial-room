// Runs on Dial Room. Lets the page know the helper is installed and passes Call clicks to background.js.
document.documentElement.dataset.dialroomVoice = "1";

window.addEventListener("message", (e) => {
  if (e.source !== window || !e.data || e.data.type !== "dialroom:voice") return;
  const { id, url, focusOnly } = e.data;
  chrome.runtime.sendMessage({ type: "voice", url, focusOnly }, (res) => {
    void chrome.runtime.lastError; // extension reloaded mid-call: the page falls back on its own
    window.postMessage({ type: "dialroom:voice-done", id, ok: !!(res && res.ok) }, "*");
  });
});
