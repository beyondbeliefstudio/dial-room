// Finds the Google Voice tab you already have open, points it at the number and brings it forward.
// Only opens a new tab when there's no Google Voice tab at all.
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!msg || msg.type !== "voice" || typeof msg.url !== "string" || !msg.url.startsWith("https://voice.google.com/")) return;
  (async () => {
    const tabs = await chrome.tabs.query({ url: "https://voice.google.com/*" });
    const here = sender.tab ? sender.tab.windowId : -1;
    // Prefer a tab in the same window as Dial Room, then the one you used last
    tabs.sort((a, b) => Number(b.windowId === here) - Number(a.windowId === here) || (b.lastAccessed || 0) - (a.lastAccessed || 0));
    const tab = tabs[0];
    if (tab) {
      await chrome.tabs.update(tab.id, msg.focusOnly ? { active: true } : { url: msg.url, active: true });
      await chrome.windows.update(tab.windowId, { focused: true });
    } else {
      await chrome.tabs.create({ url: msg.url, active: true });
    }
    reply({ ok: true });
  })().catch((err) => reply({ ok: false, error: String(err) }));
  return true; // reply is async
});
