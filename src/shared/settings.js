const DARKLY_DEFAULTS = {
  enabled: true,
  docs: true,
  sheets: true,
  gmail: true,
  darkness: 90,
  keepMedia: true
};

const DARKLY_MIN_DARKNESS = 80;
const DARKLY_MAX_DARKNESS = 100;

// Inverse of invert(level): undoes the page filter so images keep true colors.
function darklyFilterVars(darkness) {
  const level = Math.min(Math.max(darkness, DARKLY_MIN_DARKNESS), DARKLY_MAX_DARKNESS) / 100;
  return { level, restore: 1 / (2 * level - 1) };
}
