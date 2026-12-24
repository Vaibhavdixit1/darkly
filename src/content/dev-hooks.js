// Unpacked installs only, for testing from the page:
// window.postMessage({ darkly: "dev-reload" }, "*") reloads Darkly,
// window.postMessage({ darkly: "dev-set", patch: { ... } }, "*") changes settings.
(() => {
  if ("update_url" in chrome.runtime.getManifest()) return;
  window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    if (event.data?.darkly === "dev-reload") chrome.runtime.sendMessage({ type: "dev-reload" });
    if (event.data?.darkly === "dev-set") chrome.storage.sync.set(event.data.patch);
  });
})();
