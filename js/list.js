/* ============================================================
   List View — Table renderer
   ============================================================ */

const ListView = (() => {

  function render(tasks) {
    console.log("entered function ListView.render");
    const body = document.getElementById("list-body");
    if (!body) return;

    const team = DataStore.getTeam();
    const phases = DataStore.getPhases();

    const sorted = Filters.sort(tasks);

    if (sorted.length === 0) {
      body.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="empty-state">
              <div class="empty-state-icon">&#128203;</div>
              <div class="empty-state-text">No tasks match filters</div>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    body.innerHTML = sorted.map(task => {
      const member = team.find(m => m.id === task.assignee);
      const phase = phases.find(p => p.id === task.phase);

      return `
        <tr data-task-id="${task.id}">
          <td class="cell-id">${task.id}</td>
          <td>${escapeHtml(task.title)}</td>
          <td class="cell-status">
            <span class="status-badge status-${task.status}">
              <span class="status-dot"></span>
              ${formatStatus(task.status)}
            </span>
          </td>
          <td>
            <span class="priority-badge">
              <span class="priority-dot" style="background:${getPriorityColor(task.priority)}"></span>
              ${capitalize(task.priority)}
            </span>
          </td>
          <td>
            ${member ? `
              <div class="task-card-assignee">
                <div class="assignee-avatar" style="background:${member.color}">${member.name.charAt(0)}</div>
                <span class="assignee-name">${member.name}</span>
              </div>
            ` : '<span class="assignee-name">—</span>'}
          </td>
          <td>${phase ? `<span class="tag tag-phase" style="background:${phase.color}18; color:${phase.color}">${phase.name}</span>` : "—"}</td>
          <td>${task.due || "—"}</td>
        </tr>
      `;
    }).join("");

    // Row click handlers
    body.querySelectorAll("tr[data-task-id]").forEach(row => {
      row.addEventListener("click", () => {
        TaskModal.open(row.dataset.taskId);
      });
    });

    // Update sort indicators
    updateSortIndicators();
  }

  function updateSortIndicators() {
    const state = Filters.getState();
    document.querySelectorAll(".list-table th[data-sort]").forEach(th => {
      th.classList.remove("sorted");
      const arrow = th.querySelector(".sort-arrow");
      if (th.dataset.sort === state.sortField) {
        th.classList.add("sorted");
        arrow.innerHTML = state.sortDir === "asc" ? "&#9650;" : "&#9660;";
      } else {
        arrow.innerHTML = "&#9650;";
      }
    });
  }

  function formatStatus(status) {
    switch (status) {
      case "backlog": return "Backlog";
      case "in-progress": return "In Progress";
      case "review": return "Review";
      case "done": return "Done";
      default: return status;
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

  function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  return { render };
})();
