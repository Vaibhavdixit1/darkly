async function initFileToggle(settings) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const fileId = tab?.url ? darklyFileId(tab.url) : null;
  if (!fileId) return;

  const input = document.getElementById("file");
  const isSheet = tab.url.includes("/spreadsheets/");
  document.getElementById("file-label").textContent = isSheet ? "This spreadsheet" : "This document";
  document.getElementById("file-name").textContent = (tab.title || "").replace(/ - Google (Docs|Sheets)$/, "");
  input.checked = !settings.excludedFiles.includes(fileId);
  document.getElementById("file-row").hidden = false;

  input.addEventListener("change", () => {
    const others = settings.excludedFiles.filter((id) => id !== fileId);
    settings.excludedFiles = input.checked ? others : [...others, fileId].slice(-DARKLY_MAX_EXCLUDED);
    chrome.storage.sync.set({ excludedFiles: settings.excludedFiles });
  });
}
