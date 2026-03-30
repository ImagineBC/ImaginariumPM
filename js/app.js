/* ============================================================
   App Controller — state, routing, events, toast, confirm
   ============================================================ */

const App = (() => {
  let _currentView = "board";
  let _confirmCallback = null;

  async function init() {
    console.log("entered function App.init");

    // Load data
    await DataStore.load();

    // Init modules
    TaskModal.init();
    NotesView.init();

    // Load docs from GitHub API
    DocsView.load().then(() => {
      if (_currentView === "notes") DocsView.render();
    });

    // Populate filter dropdowns
    populateFilterDropdowns();

    // View toggle
    document.querySelectorAll(".view-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        setView(btn.dataset.view);
      });
    });

    // Filter events
    document.getElementById("filter-status").addEventListener("change", (e) => {
      Filters.setFilter("status", e.target.value);
      refresh();
    });
    document.getElementById("filter-assignee").addEventListener("change", (e) => {
      Filters.setFilter("assignee", e.target.value);
      refresh();
    });
    document.getElementById("filter-priority").addEventListener("change", (e) => {
      Filters.setFilter("priority", e.target.value);
      refresh();
    });
    document.getElementById("filter-phase").addEventListener("change", (e) => {
      Filters.setFilter("phase", e.target.value);
      refresh();
    });

    // Search (debounced)
    let searchTimer;
    document.getElementById("search-input").addEventListener("input", (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        Filters.setFilter("search", e.target.value);
        refresh();
      }, 200);
    });

    // Sort (list view headers)
    document.querySelectorAll(".list-table th[data-sort]").forEach(th => {
      th.addEventListener("click", () => {
        Filters.setSort(th.dataset.sort);
        refresh();
      });
    });

    // New task button
    document.getElementById("btn-new-task").addEventListener("click", () => {
      TaskModal.open(null);
    });

    // Export / Import / Reset
    document.getElementById("btn-export").addEventListener("click", () => {
      DataStore.exportJSON();
      toast("Exported — commit this file to update the repo");
    });

    document.getElementById("btn-import").addEventListener("click", () => {
      document.getElementById("import-input").click();
    });

    document.getElementById("import-input").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        await DataStore.importJSON(file);
        populateFilterDropdowns();
        refresh();
        toast("Data imported successfully");
      } catch (err) {
        toast("Import failed: " + err.message);
      }
      e.target.value = "";
    });

    document.getElementById("btn-reset").addEventListener("click", () => {
      confirm("Reset Data", "This will discard all changes and reload the original data. Continue?", () => {
        DataStore.reset();
        populateFilterDropdowns();
        refresh();
        toast("Data reset to defaults");
      });
    });

    // Logout
    document.getElementById("btn-logout").addEventListener("click", () => {
      confirm("Logout", "You'll need the password to access the tracker again. Continue?", () => {
        Auth.logout();
        location.reload();
      });
    });

    // Confirm dialog buttons
    document.getElementById("confirm-cancel").addEventListener("click", closeConfirm);
    document.getElementById("confirm-ok").addEventListener("click", () => {
      if (_confirmCallback) _confirmCallback();
      closeConfirm();
    });

    // Initial render — setView ensures proper display state
    setView("board");
  }

  function setView(view) {
    _currentView = view;

    // Toggle active button
    document.querySelectorAll(".view-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });

    // Toggle view containers
    const board = document.getElementById("board-view");
    const list = document.getElementById("list-view");
    const notes = document.getElementById("notes-view");

    // Toggle filter bars
    const taskFilters = document.getElementById("task-filters");
    const notesFilters = document.getElementById("notes-filters");
    const btnNewTask = document.getElementById("btn-new-task");
    const btnNewNote = document.getElementById("btn-new-note");

    board.classList.remove("active");
    board.style.display = "none";
    list.classList.remove("active");
    list.style.display = "none";
    notes.style.display = "none";
    taskFilters.style.display = "none";
    notesFilters.style.display = "none";
    btnNewTask.style.display = "none";
    btnNewNote.style.display = "none";

    if (view === "board") {
      board.classList.add("active");
      board.style.display = "";
      taskFilters.style.display = "";
      btnNewTask.style.display = "";
    } else if (view === "list") {
      list.classList.add("active");
      list.style.display = "";
      taskFilters.style.display = "";
      btnNewTask.style.display = "";
    } else if (view === "notes") {
      notes.style.display = "";
      notesFilters.style.display = "";
      btnNewNote.style.display = "";
    }

    refresh();
  }

  function refresh() {
    console.log("entered function App.refresh");
    const tasks = DataStore.getTasks();
    const filtered = Filters.apply(tasks);

    // Render task views
    BoardView.render(filtered);
    ListView.render(filtered);

    // Render notes & docs
    NotesView.render();
    DocsView.render();

    // Update stats
    renderStats();

    // Footer count
    const total = tasks.length;
    const showing = filtered.length;
    const noteCount = DataStore.getNotes().length;
    const footerCount = document.getElementById("footer-count");
    if (showing < total) {
      footerCount.textContent = `${showing} of ${total} tasks · ${noteCount} notes`;
    } else {
      footerCount.textContent = `${total} tasks · ${noteCount} notes`;
    }
  }

  function renderStats() {
    const stats = DataStore.getStats();
    const container = document.getElementById("header-stats");

    container.innerHTML = `
      <div class="stat-item">
        <span class="stat-value">${stats.total}</span>
        <span class="stat-label">Total</span>
      </div>
      <div class="stat-item">
        <span class="stat-value" style="color:var(--status-in-progress)">${stats.inProgress}</span>
        <span class="stat-label">Active</span>
      </div>
      <div class="stat-item">
        <span class="stat-value" style="color:var(--status-done)">${stats.done}</span>
        <span class="stat-label">Done</span>
      </div>
      <div class="progress-bar-container">
        <div class="progress-bar">
          <div class="progress-bar-fill" style="width:${stats.pct}%"></div>
        </div>
        <span class="progress-label">${stats.pct}% Complete</span>
      </div>
    `;
  }

  function populateFilterDropdowns() {
    // Assignees
    const assignSelect = document.getElementById("filter-assignee");
    const team = DataStore.getTeam();
    assignSelect.innerHTML = '<option value="">All Assignees</option>' +
      team.map(m => `<option value="${m.id}">${m.name}</option>`).join("");

    // Phases
    const phaseSelect = document.getElementById("filter-phase");
    const phases = DataStore.getPhases();
    phaseSelect.innerHTML = '<option value="">All Phases</option>' +
      phases.map(p => `<option value="${p.id}">${p.name}</option>`).join("");
  }

  // Toast notifications
  function toast(message, duration = 3000) {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);

    setTimeout(() => {
      el.classList.add("toast-out");
      setTimeout(() => el.remove(), 200);
    }, duration);
  }

  // Confirm dialog
  function confirm(title, message, callback) {
    const overlay = document.getElementById("confirm-overlay");
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-message").textContent = message;
    _confirmCallback = callback;
    overlay.classList.add("active");
  }

  function closeConfirm() {
    const overlay = document.getElementById("confirm-overlay");
    overlay.classList.remove("active");
    _confirmCallback = null;
  }

  return { init, refresh, toast, confirm, setView };
})();
