/* ============================================================
   Board View — Kanban renderer
   ============================================================ */

const BoardView = (() => {
  const STATUSES = ["backlog", "in-progress", "review", "done"];

  function render(tasks) {
    console.log("entered function BoardView.render");
    const team = DataStore.getTeam();
    const phases = DataStore.getPhases();
    const categories = DataStore.getCategories();

    STATUSES.forEach(status => {
      const container = document.querySelector(`[data-tasks="${status}"]`);
      const countEl = document.querySelector(`[data-count="${status}"]`);
      if (!container) return;

      const columnTasks = tasks.filter(t => t.status === status);
      countEl.textContent = columnTasks.length;

      if (columnTasks.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">${getEmptyIcon(status)}</div>
            <div class="empty-state-text">No tasks</div>
          </div>
        `;
        return;
      }

      container.innerHTML = columnTasks.map(task => renderCard(task, team, phases, categories)).join("");
    });

    // Attach click handlers
    document.querySelectorAll(".task-card").forEach(card => {
      card.addEventListener("click", () => {
        const id = card.dataset.taskId;
        if (id) TaskModal.open(id);
      });
    });
  }

  function renderCard(task, team, phases, categories) {
    const member = team.find(m => m.id === task.assignee);
    const phase = phases.find(p => p.id === task.phase);
    const category = categories.find(c => c.id === task.category);

    const priorityColor = getPriorityColor(task.priority);
    const memberInitial = member ? member.name.charAt(0).toUpperCase() : "?";
    const memberColor = member ? member.color : "#555";
    const memberName = member ? member.name : "Unassigned";

    return `
      <div class="task-card" data-task-id="${task.id}">
        <div class="task-card-header">
          <div class="task-priority-dot" style="background:${priorityColor}" title="${task.priority}"></div>
          <div class="task-card-title">${escapeHtml(task.title)}</div>
          <span class="task-card-id">${task.id}</span>
        </div>
        <div class="task-card-footer">
          <div class="task-card-tags">
            ${category ? `<span class="tag tag-category" style="border-color:${category.color}44; color:${category.color}">${category.name}</span>` : ""}
            ${phase ? `<span class="tag tag-phase" style="background:${phase.color}18; color:${phase.color}">${phase.name}</span>` : ""}
          </div>
          <div class="task-card-assignee">
            <div class="assignee-avatar" style="background:${memberColor}">${memberInitial}</div>
            <span class="assignee-name">${memberName}</span>
          </div>
        </div>
      </div>
    `;
  }

  function getEmptyIcon(status) {
    switch (status) {
      case "backlog": return "&#128203;";
      case "in-progress": return "&#9889;";
      case "review": return "&#128270;";
      case "done": return "&#9989;";
      default: return "&#128196;";
    }
  }

  function getPriorityColor(priority) {
    switch (priority) {
      case "critical": return "var(--priority-critical)";
      case "high": return "var(--priority-high)";
      case "medium": return "var(--priority-medium)";
      case "low": return "var(--priority-low)";
      default: return "var(--text-muted)";
    }
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  return { render };
})();
