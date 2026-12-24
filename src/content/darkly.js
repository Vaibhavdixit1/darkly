(() => {
  function detectApp() {
    if (location.hostname === "mail.google.com") return "gmail";
    return location.pathname.startsWith("/spreadsheets") ? "sheets" : "docs";
  }

  const app = detectApp();
  const root = document.documentElement;

  function apply(settings) {
    const { level, restore } = darklyFilterVars(settings.darkness);
    root.classList.toggle("darkly-off", !(settings.enabled && settings[app]));
    root.classList.toggle("darkly-raw-media", !settings.keepMedia);
    root.style.setProperty("--darkly-level", level);
    root.style.setProperty("--darkly-restore", restore);
  }

  const load = () => chrome.storage.sync.get(DARKLY_DEFAULTS, apply);

  load();
  chrome.storage.onChanged.addListener((_, area) => {
    if (area === "sync") load();
  });
})();
