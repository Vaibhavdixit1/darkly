(() => {
  const CACHE_KEY = "darkly-settings";
  const root = document.documentElement;
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  const app = detectApp();
  const fileId = darklyFileId(location.href);
  let settings = readCache();

  function detectApp() {
    if (location.hostname === "mail.google.com") return "gmail";
    return location.pathname.startsWith("/spreadsheets") ? "sheets" : "docs";
  }

  // A copy kept in the page lets the first paint use real settings, so nothing flashes.
  function readCache() {
    try {
      return { ...DARKLY_DEFAULTS, ...JSON.parse(localStorage.getItem(CACHE_KEY)) };
    } catch {
      return { ...DARKLY_DEFAULTS };
    }
  }

  function writeCache() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(settings));
    } catch {}
  }

  function isActive() {
    if (!settings.enabled || !settings[app]) return false;
    if (fileId && settings.excludedFiles.includes(fileId)) return false;
    return darklyScheduleActive(settings, new Date(), systemDark.matches);
  }

  function applyActive() {
    root.classList.toggle("darkly-off", !isActive());
  }

  function apply() {
    const { level, restore } = darklyFilterVars(settings.darkness);
    applyActive();
    root.classList.toggle("darkly-raw-media", !settings.keepMedia);
    root.style.setProperty("--darkly-level", level);
    root.style.setProperty("--darkly-restore", restore);
  }

  function load() {
    chrome.storage.sync.get(DARKLY_DEFAULTS, (stored) => {
      settings = stored;
      writeCache();
      apply();
    });
  }

  apply();
  load();
  chrome.storage.onChanged.addListener((_, area) => {
    if (area === "sync") load();
  });
  systemDark.addEventListener("change", applyActive);
  setInterval(applyActive, 60_000);
})();
