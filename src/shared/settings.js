const DARKLY_DEFAULTS = {
  enabled: true,
  docs: true,
  sheets: true,
  gmail: true,
  darkness: 90,
  keepMedia: true,
  schedule: "always",
  scheduleFrom: "19:00",
  scheduleTo: "07:00",
  excludedFiles: []
};

const DARKLY_MIN_DARKNESS = 80;
const DARKLY_MAX_DARKNESS = 100;
const DARKLY_MAX_EXCLUDED = 150;

// Inverse of invert(level): undoes the page filter so images keep true colors.
function darklyFilterVars(darkness) {
  const level = Math.min(Math.max(darkness, DARKLY_MIN_DARKNESS), DARKLY_MAX_DARKNESS) / 100;
  return { level, restore: 1 / (2 * level - 1) };
}

function darklyFileId(url) {
  try {
    return new URL(url).pathname.match(/^\/(?:document|spreadsheets)\/(?:u\/\d+\/)?d\/([\w-]+)/)?.[1] ?? null;
  } catch {
    return null;
  }
}
