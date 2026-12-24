// Gmail's own dark theme already darkens the frame; only opened emails stay white.
(() => {
  const NATIVE_CLASS = "darkly-native-dark";
  const root = document.documentElement;

  function isDark(color) {
    const [r, g, b, a = 1] = (color.match(/[\d.]+/g) || []).map(Number);
    if (r === undefined || a === 0) return null;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.4;
  }

  function check() {
    if (!document.body) return;
    const dark = isDark(getComputedStyle(document.body).backgroundColor);
    if (dark === null || dark === root.classList.contains(NATIVE_CLASS)) return;
    root.classList.toggle(NATIVE_CLASS, dark);
    localStorage.setItem(NATIVE_CLASS, dark ? "1" : "0");
  }

  root.classList.toggle(NATIVE_CLASS, localStorage.getItem(NATIVE_CLASS) === "1");
  setInterval(check, 2000);
})();
