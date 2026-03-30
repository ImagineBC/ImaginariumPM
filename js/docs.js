/* ============================================================
   Docs — GitHub API document repository
   ============================================================ */

const DocsView = (() => {
  const REPO_API = "https://api.github.com/repos/ImagineBC/ImaginariumPM/contents/docs";
  let _docs = null;

  async function load() {
    console.log("entered function DocsView.load");
    try {
      const resp = await fetch(REPO_API);
      if (resp.status === 404) {
        _docs = [];
        return;
      }
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const items = await resp.json();
      _docs = items.filter(f => f.type === "file" && f.name !== ".gitkeep");
    } catch (e) {
      console.log("DocsView.load failed:", e.message);
      _docs = [];
    }
  }

  function render() {
    console.log("entered function DocsView.render");
    const container = document.getElementById("docs-list");
    if (!container) return;

    if (!_docs || _docs.length === 0) {
      container.innerHTML = `
        <div class="docs-empty">
          <div class="docs-empty-icon">&#128194;</div>
          <p>No documents yet</p>
          <p style="font-size:0.75rem; margin-top:4px;">
            Add files to the <code>docs/</code> folder in the repo to see them here.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = _docs.map(doc => {
      const icon = getFileIcon(doc.name);
      const size = formatSize(doc.size);
      const downloadUrl = doc.download_url || doc.html_url;

      return `
        <div class="doc-item">
          <span class="doc-icon">${icon}</span>
          <div class="doc-info">
            <div class="doc-name">${escapeHtml(doc.name)}</div>
            <div class="doc-size">${size}</div>
          </div>
          <a class="doc-download" href="${downloadUrl}" target="_blank" rel="noopener">&#11123; Download</a>
        </div>
      `;
    }).join("");
  }

  function getFileIcon(name) {
    const ext = name.split(".").pop().toLowerCase();
    switch (ext) {
      case "pdf": return "&#128459;";
      case "doc": case "docx": return "&#128196;";
      case "xls": case "xlsx": case "csv": return "&#128202;";
      case "ppt": case "pptx": return "&#128218;";
      case "png": case "jpg": case "jpeg": case "gif": case "svg": case "webp": return "&#128247;";
      case "zip": case "rar": case "7z": case "tar": case "gz": return "&#128230;";
      case "md": case "txt": return "&#128221;";
      case "json": case "js": case "ts": case "html": case "css": return "&#128187;";
      default: return "&#128196;";
    }
  }

  function formatSize(bytes) {
    if (!bytes || bytes === 0) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(1) + " MB";
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  return { load, render };
})();
