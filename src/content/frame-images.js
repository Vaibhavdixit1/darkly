// Runs inside embedded frames; acts only when a Darkly page around it says it is inverted.
// Passes the state on to nested frames, since the page filter reaches them too.
(() => {
  if (window === window.top) return;
  const root = document.documentElement;
  let state = null;

  function relay() {
    for (let i = 0; i < window.frames.length; i++) window.frames[i].postMessage(state, "*");
  }

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (data?.darkly === "query" && state) {
      event.source?.postMessage(state, "*");
    } else if (data?.darkly === "state" && event.source === window.parent) {
      state = data;
      root.classList.toggle("darkly-restore-media", data.restore);
      root.style.setProperty("--darkly-restore", data.restoreValue);
      relay();
    }
  });

  window.parent.postMessage({ darkly: "query" }, "*");
})();
