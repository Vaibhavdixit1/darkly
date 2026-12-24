function darklyMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function darklyScheduleActive(settings, now, systemDark) {
  if (settings.schedule === "system") return systemDark;
  if (settings.schedule !== "custom") return true;

  const current = now.getHours() * 60 + now.getMinutes();
  const from = darklyMinutes(settings.scheduleFrom);
  const to = darklyMinutes(settings.scheduleTo);
  if (from === to) return true;
  return from < to ? current >= from && current < to : current >= from || current < to;
}
