(async () => {
  const settings = await chrome.storage.sync.get(DARKLY_DEFAULTS);
  const slider = document.getElementById("darkness");
  const sliderValue = document.getElementById("darkness-value");
  let saveTimer;

  function render() {
    const range = DARKLY_MAX_DARKNESS - DARKLY_MIN_DARKNESS;
    document.body.classList.toggle("is-off", !settings.enabled);
    sliderValue.textContent = `${settings.darkness}%`;
    slider.style.setProperty("--fill", `${((settings.darkness - DARKLY_MIN_DARKNESS) / range) * 100}%`);
    renderPreview(settings);
  }

  for (const key of ["enabled", "docs", "sheets", "keepMedia"]) {
    const input = document.getElementById(key);
    input.checked = settings[key];
    input.addEventListener("change", () => {
      settings[key] = input.checked;
      chrome.storage.sync.set({ [key]: input.checked });
      render();
    });
  }

  slider.value = settings.darkness;
  slider.addEventListener("input", () => {
    settings.darkness = Number(slider.value);
    render();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => chrome.storage.sync.set({ darkness: settings.darkness }), 150);
  });

  render();
  requestAnimationFrame(() => document.body.classList.add("ready"));

  const commands = await chrome.commands.getAll();
  const shortcut = commands.find((c) => c.name === "toggle-darkly")?.shortcut;
  document.getElementById("shortcut").textContent = shortcut
    ? `${shortcut} turns it on or off`
    : "No shortcut set";

  document.getElementById("change-shortcut").addEventListener("click", () => {
    chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
  });
})();
