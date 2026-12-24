importScripts("shared/settings.js");

async function getSettings() {
  return chrome.storage.sync.get(DARKLY_DEFAULTS);
}

function updateBadge(enabled) {
  chrome.action.setBadgeBackgroundColor({ color: "#5B6478" });
  chrome.action.setBadgeText({ text: enabled ? "" : "off" });
}

chrome.runtime.onInstalled.addListener(async () => {
  const settings = await getSettings();
  await chrome.storage.sync.set(settings);
  updateBadge(settings.enabled);
});

chrome.runtime.onStartup.addListener(async () => {
  updateBadge((await getSettings()).enabled);
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-darkly") return;
  const { enabled } = await getSettings();
  await chrome.storage.sync.set({ enabled: !enabled });
});

chrome.runtime.onMessage.addListener((message) => {
  const unpacked = !("update_url" in chrome.runtime.getManifest());
  if (message?.type === "dev-reload" && unpacked) chrome.runtime.reload();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.enabled) updateBadge(changes.enabled.newValue);
});
