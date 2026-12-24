// Tells embedded Google frames (account menu, apps grid) whether the page around them is inverted.
(() => {
  const root = document.documentElement;

  function state() {
    const inverted = getComputedStyle(root).filter !== "none";
    return {
      darkly: "state",
      inverted,
      restore: inverted && !root.classList.contains("darkly-raw-media"),
      restoreValue: root.style.getPropertyValue("--darkly-restore") || "1.25"
    };
  }

  function broadcast() {
    const message = state();
    for (let i = 0; i < window.frames.length; i++) window.frames[i].postMessage(message, "*");
  }

  window.addEventListener("message", (event) => {
    if (event.data?.darkly === "query") event.source?.postMessage(state(), "*");
  });

  new MutationObserver(broadcast).observe(root, { attributes: true, attributeFilter: ["class", "style"] });
})();
