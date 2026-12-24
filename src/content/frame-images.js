// Runs inside embedded frames; acts only when a Darkly page around it says it is inverted.
// Passes the state on to nested frames, since the page filter reaches them too.
(() => {
  if (window === window.top) return;
  const root = document.documentElement;
  const LOGO_SOURCES = /\/gb\/images\/|\/productlogos\/|\/branding\//;
  const isGoogleMenu = location.hostname === "ogs.google.com";
  let state = null;
  let scanTimer;

  function relay() {
    for (let i = 0; i < window.frames.length; i++) window.frames[i].postMessage(state, "*");
  }

  // Sprite logos and blurred shadows come from stylesheets, so CSS selectors can't find them.
  function markLogos() {
    for (const el of document.querySelectorAll("span, div, a, i")) {
      const style = getComputedStyle(el);
      if (LOGO_SOURCES.test(style.backgroundImage)) el.classList.add("darkly-logo");
      if (/\d+px \d+px [1-9]\d*px/.test(style.boxShadow)) el.classList.add("darkly-flat");
    }
  }

  function watchLogos() {
    markLogos();
    new MutationObserver(() => {
      clearTimeout(scanTimer);
      scanTimer = setTimeout(markLogos, 300);
    }).observe(document, { childList: true, subtree: true });
  }

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (data?.darkly === "query" && state) {
      event.source?.postMessage(state, "*");
    } else if (data?.darkly === "state" && event.source === window.parent) {
      const first = !state;
      state = data;
      root.classList.toggle("darkly-inverted", Boolean(data.inverted));
      root.classList.toggle("darkly-restore-media", data.restore);
      root.style.setProperty("--darkly-restore", data.restoreValue);
      relay();
      if (first && isGoogleMenu) watchLogos();
    }
  });

  window.parent.postMessage({ darkly: "query" }, "*");
})();
