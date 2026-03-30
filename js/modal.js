/* ============================================================
   Task Modal — Create / Edit / Delete
   ============================================================ */

const TaskModal = (() => {
  let _editingId = null;
  let _tags = [];

  function init() {
    console.log("entered function TaskModal.init");

    // Close handlers
    document.getElementById("modal-close").addEventListener("click", close);
    document.getElementById("btn-cancel").addEventListener("click", close);
    document.getElementById("modal-overlay").addEventListener("click", (e) => {
      if (e.target === e.currentTarget) close();
    });

    // Save
    document.getElementById("btn-save").addEventListener("click", save);

    // Delete
    document.getElementById("btn-delete-task").addEventListener("click", () => {
      if (!_editingId) return;
      App.confirm("Delete Task", "This task will be permanently removed. Continue?", () => {
        DataStore.deleteTask(_editingId);
        close();
        App.refresh();
        App.toast("Task deleted");
      });
    });

    // Tag input
    const tagInput = document.getElementById("tag-input");
    tagInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && tagInput.value.trim()) {
        e.preventDefault();
        addTag(tagInput.value.trim().toLowerCase());
        tagInput.value = "";
      }
      if (e.key === "Backspace" && !tagInput.value && _tags.length > 0) {
        _tags.pop();
        renderTags();
      }
    });

    // Click on tags container focuses input
    document.getElementById("tags-container").addEventListener("click", () => {
      tagInput.focus();
    });

    // Keyboard shortcut: Escape closes modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const overlay = document.getElementById("modal-overlay");
        if (overlay.classList.contains("active")) close();
        const confirm = document.getElementById("confirm-overlay");
        if (confirm.classList.contains("active")) {
          confirm.classList.remove("active");
        }
      }
    });
  }

  function open(taskId) {
    console.log("entered function TaskModal.open");
    const overlay = document.getElementById("modal-overlay");
    const title = document.getElementById("modal-title");
    const deleteBtn = document.getElementById("btn-delete-task");

    populateDropdowns();

    if (taskId) {
      // Edit mode
      const task = DataStore.findTask(taskId);
      if (!task) return;
      _editingId = taskId;
      title.textContent = `Edit ${task.id}`;
      deleteBtn.style.display = "inline-flex";
      fillForm(task);
    } else {
      // Create mode
      _editingId = null;
      title.textContent = "New Task";
      deleteBtn.style.display = "none";
      clearForm();
    }

    overlay.classList.add("active");
    // Focus title after animation
    setTimeout(() => document.getElementById("task-title").focus(), 220);
  }

  function close() {
    const overlay = document.getElementById("modal-overlay");
    overlay.classList.remove("active");
    _editingId = null;
    _tags = [];
  }

  function save() {
    console.log("entered function TaskModal.save");
    const titleVal = document.getElementById("task-title").value.trim();
    if (!titleVal) {
      document.getElementById("task-title").focus();
      return;
    }

    const taskData = {
      title: titleVal,
      description: document.getElementById("task-description").value.trim(),
      status: document.getElementById("task-status").value,
      priority: document.getElementById("task-priority").value,
      category: document.getElementById("task-category").value,
      assignee: document.getElementById("task-assignee").value,
      phase: document.getElementById("task-phase").value,
      due: document.getElementById("task-due").value,
      tags: [..._tags]
    };

    if (_editingId) {
      DataStore.updateTask(_editingId, taskData);
      App.toast("Task updated");
    } else {
      DataStore.addTask(taskData);
      App.toast("Task created");
    }

    close();
    App.refresh();
  }

  function populateDropdowns() {
    // Categories
    const catSelect = document.getElementById("task-category");
    const categories = DataStore.getCategories();
    catSelect.innerHTML = '<option value="">None</option>' +
      categories.map(c => `<option value="${c.id}">${c.name}</option>`).join("");

    // Assignees
    const assignSelect = document.getElementById("task-assignee");
    const team = DataStore.getTeam();
    assignSelect.innerHTML = '<option value="">Unassigned</option>' +
      team.map(m => `<option value="${m.id}">${m.name} — ${m.role}</option>`).join("");

    // Phases
    const phaseSelect = document.getElementById("task-phase");
    const phases = DataStore.getPhases();
    phaseSelect.innerHTML = '<option value="">None</option>' +
      phases.map(p => `<option value="${p.id}">${p.name}</option>`).join("");
  }

  function fillForm(task) {
    document.getElementById("task-title").value = task.title || "";
    document.getElementById("task-description").value = task.description || "";
    document.getElementById("task-status").value = task.status || "backlog";
    document.getElementById("task-priority").value = task.priority || "medium";
    document.getElementById("task-category").value = task.category || "";
    document.getElementById("task-assignee").value = task.assignee || "";
    document.getElementById("task-phase").value = task.phase || "";
    document.getElementById("task-due").value = task.due || "";
    _tags = task.tags ? [...task.tags] : [];
    renderTags();
  }

  function clearForm() {
    document.getElementById("task-title").value = "";
    document.getElementById("task-description").value = "";
    document.getElementById("task-status").value = "backlog";
    document.getElementById("task-priority").value = "medium";
    document.getElementById("task-category").value = "";
    document.getElementById("task-assignee").value = "";
    document.getElementById("task-phase").value = "";
    document.getElementById("task-due").value = "";
    _tags = [];
    renderTags();
  }

  function addTag(tag) {
    if (!_tags.includes(tag)) {
      _tags.push(tag);
      renderTags();
    }
  }

  function removeTag(tag) {
    _tags = _tags.filter(t => t !== tag);
    renderTags();
  }

  function renderTags() {
    const container = document.getElementById("tags-container");
    const input = document.getElementById("tag-input");
    // Clear tag items but keep the input
    container.querySelectorAll(".tag-item").forEach(el => el.remove());

    _tags.forEach(tag => {
      const el = document.createElement("span");
      el.className = "tag-item";
      el.innerHTML = `${tag} <span class="tag-remove" data-tag="${tag}">&times;</span>`;
      container.insertBefore(el, input);
    });

    // Attach remove handlers
    container.querySelectorAll(".tag-remove").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeTag(btn.dataset.tag);
      });
    });
  }

  return { init, open, close };
})();
