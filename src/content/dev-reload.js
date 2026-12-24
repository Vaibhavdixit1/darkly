// Unpacked installs only: lets a developer reload Darkly from the page with
// window.postMessage({ darkly: "dev-reload" }, "*").
(() => {
  if ("update_url" in chrome.runtime.getManifest()) return;
  window.addEventListener("message", (event) => {
    if (event.source === window && event.data?.darkly === "dev-reload") {
      chrome.runtime.sendMessage({ type: "dev-reload" });
    }
  });
})();
