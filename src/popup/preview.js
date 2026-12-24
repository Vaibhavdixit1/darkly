function renderPreview(settings) {
  const preview = document.querySelector(".preview");
  const { level, restore } = darklyFilterVars(settings.darkness);

  preview.style.setProperty("--level", level);
  preview.style.setProperty("--restore", restore);
  preview.classList.toggle("keep-media", settings.keepMedia);

  for (const paper of preview.querySelectorAll(".paper")) {
    paper.classList.toggle("is-dark", settings.enabled && settings[paper.dataset.app]);
  }
}
