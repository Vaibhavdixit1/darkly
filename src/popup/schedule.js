function initSchedule(settings) {
  const times = document.getElementById("schedule-times");
  const hint = document.getElementById("schedule-hint");
  const systemDark = matchMedia("(prefers-color-scheme: dark)");

  function formatTime(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  function render() {
    times.hidden = settings.schedule !== "custom";
    const activeNow = darklyScheduleActive(settings, new Date(), systemDark.matches);
    hint.hidden = activeNow;
    hint.textContent = settings.schedule === "system"
      ? "Off right now: your system is in light mode."
      : `Off right now: turns on at ${formatTime(settings.scheduleFrom)}.`;
  }

  function save(key, value) {
    settings[key] = value;
    chrome.storage.sync.set({ [key]: value });
    render();
  }

  for (const option of document.querySelectorAll('input[name="schedule"]')) {
    option.checked = option.value === settings.schedule;
    option.addEventListener("change", () => save("schedule", option.value));
  }

  for (const [id, key] of [["schedule-from", "scheduleFrom"], ["schedule-to", "scheduleTo"]]) {
    const input = document.getElementById(id);
    input.value = settings[key];
    input.addEventListener("change", () => input.value && save(key, input.value));
  }

  systemDark.addEventListener("change", render);
  render();
}
