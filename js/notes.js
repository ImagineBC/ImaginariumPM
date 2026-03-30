/* ============================================================
   Notes View — renderer + simple markdown parser
   ============================================================ */

const NotesView = (() => {
  let _editingNoteId = null;

  function init() {
    console.log("entered function NotesView.init");

    // Note modal handlers
    document.getElementById("note-modal-close").addEventListener("click", closeNoteModal);
    document.getElementById("note-btn-cancel").addEventListener("click", closeNoteModal);
    document.getElementById("note-modal-overlay").addEventListener("click", (e) => {
      if (e.target === e.currentTarget) closeNoteModal();
    });
    document.getElementById("note-btn-save").addEventListener("click", saveNote);
    document.getElementById("btn-delete-note").addEventListener("click", () => {
      if (!_editingNoteId) return;
      App.confirm("Delete Note", "This note will be permanently removed. Continue?", () => {
        DataStore.deleteNote(_editingNoteId);
        closeNoteModal();
        App.refresh();
        App.toast("Note deleted");
      });
    });

    // New note button
    document.getElementById("btn-new-note").addEventListener("click", () => openNoteModal(null));

    // Note category filter
    let noteSearchTimer;
    document.getElementById("search-notes").addEventListener("input", (e) => {
      clearTimeout(noteSearchTimer);
      noteSearchTimer = setTimeout(() => render(), 200);
    });
    document.getElementById("filter-note-category").addEventListener("change", () => render());
  }

  function render() {
    console.log("entered function NotesView.render");
    const grid = document.getElementById("notes-grid");
    if (!grid) return;

    let notes = DataStore.getNotes();
    const team = DataStore.getTeam();

    // Filter by category
    const catFilter = document.getElementById("filter-note-category").value;
    if (catFilter) notes = notes.filter(n => n.category === catFilter);

    // Search
    const searchVal = document.getElementById("search-notes").value.toLowerCase();
    if (searchVal) {
      notes = notes.filter(n =>
        n.title.toLowerCase().includes(searchVal) ||
        (n.body && n.body.toLowerCase().includes(searchVal))
      );
    }

    // Sort: pinned first, then by updated date desc
    notes.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return (b.updated || b.created || "").localeCompare(a.updated || a.created || "");
    });

    if (notes.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1">
          <div class="empty-state-icon">&#128221;</div>
          <div class="empty-state-text">No notes yet</div>
        </div>
      `;
      return;
    }

    grid.innerHTML = notes.map(note => {
      const member = team.find(m => m.id === note.author);
      const authorName = member ? member.name : note.author || "Unknown";
      const catClass = `note-cat-${note.category || "reference"}`;
      const catLabel = formatCategory(note.category);
      const bodyPreview = note.body ? renderMarkdownInline(note.body) : "<em>No content</em>";

      return `
        <div class="note-card ${note.pinned ? "pinned" : ""}" data-note-id="${note.id}">
          <div class="note-card-header">
            <span class="note-card-title">${escapeHtml(note.title)}</span>
            ${note.pinned ? '<span class="note-card-pin">&#128204;</span>' : ""}
          </div>
          <div class="note-card-meta">
            <span class="note-category-badge ${catClass}">${catLabel}</span>
            <span class="note-card-author">${authorName}</span>
            <span class="note-card-date">${note.updated || note.created || ""}</span>
          </div>
          <div class="note-card-body note-rendered">${bodyPreview}</div>
        </div>
      `;
    }).join("");

    // Click handlers
    grid.querySelectorAll(".note-card").forEach(card => {
      card.addEventListener("click", () => openNoteModal(card.dataset.noteId));
    });
  }

  function openNoteModal(noteId) {
    console.log("entered function NotesView.openNoteModal");
    const overlay = document.getElementById("note-modal-overlay");
    const title = document.getElementById("note-modal-title");
    const deleteBtn = document.getElementById("btn-delete-note");

    // Populate author dropdown
    const authorSelect = document.getElementById("note-author");
    const team = DataStore.getTeam();
    authorSelect.innerHTML = team.map(m => `<option value="${m.id}">${m.name}</option>`).join("");

    if (noteId) {
      const note = DataStore.findNote(noteId);
      if (!note) return;
      _editingNoteId = noteId;
      title.textContent = "Edit Note";
      deleteBtn.style.display = "inline-flex";
      document.getElementById("note-title").value = note.title || "";
      document.getElementById("note-body").value = note.body || "";
      document.getElementById("note-category").value = note.category || "reference";
      document.getElementById("note-author").value = note.author || "";
      document.getElementById("note-pinned").checked = !!note.pinned;
    } else {
      _editingNoteId = null;
      title.textContent = "New Note";
      deleteBtn.style.display = "none";
      document.getElementById("note-title").value = "";
      document.getElementById("note-body").value = "";
      document.getElementById("note-category").value = "meeting";
      document.getElementById("note-author").value = team.length ? team[0].id : "";
      document.getElementById("note-pinned").checked = false;
    }

    overlay.classList.add("active");
    setTimeout(() => document.getElementById("note-title").focus(), 220);
  }

  function closeNoteModal() {
    document.getElementById("note-modal-overlay").classList.remove("active");
    _editingNoteId = null;
  }

  function saveNote() {
    console.log("entered function NotesView.saveNote");
    const titleVal = document.getElementById("note-title").value.trim();
    if (!titleVal) {
      document.getElementById("note-title").focus();
      return;
    }

    const noteData = {
      title: titleVal,
      body: document.getElementById("note-body").value,
      category: document.getElementById("note-category").value,
      author: document.getElementById("note-author").value,
      pinned: document.getElementById("note-pinned").checked,
      updated: new Date().toISOString().slice(0, 10)
    };

    if (_editingNoteId) {
      DataStore.updateNote(_editingNoteId, noteData);
      App.toast("Note updated");
    } else {
      noteData.created = new Date().toISOString().slice(0, 10);
      DataStore.addNote(noteData);
      App.toast("Note created");
    }

    closeNoteModal();
    App.refresh();
  }

  // Simple markdown to HTML
  function renderMarkdownInline(md) {
    let html = escapeHtml(md);
    // Headers
    html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
    html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
    html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");
    // Bold
    html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    // Italic
    html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");
    // Inline code
    html = html.replace(/`(.+?)`/g, "<code>$1</code>");
    // Unordered lists
    html = html.replace(/^- (.+)$/gm, "<li>$1</li>");
    html = html.replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`);
    // Line breaks
    html = html.replace(/\n/g, "<br>");
    // Clean up <br> around block elements
    html = html.replace(/<br>(<h[1-3]>)/g, "$1");
    html = html.replace(/(<\/h[1-3]>)<br>/g, "$1");
    html = html.replace(/<br>(<ul>)/g, "$1");
    html = html.replace(/(<\/ul>)<br>/g, "$1");
    return html;
  }

  function formatCategory(cat) {
    switch (cat) {
      case "meeting": return "Meeting";
      case "decision": return "Decision";
      case "reference": return "Reference";
      case "spec": return "Spec";
      default: return cat || "Note";
    }
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  return { init, render };
})();
