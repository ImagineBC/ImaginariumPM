/* ============================================================
   Filters — filter, search, sort logic
   ============================================================ */

const Filters = (() => {
  let _state = {
    status: "",
    assignee: "",
    priority: "",
    phase: "",
    search: "",
    sortField: "id",
    sortDir: "asc"
  };

  function getState() {
    return { ..._state };
  }

  function setFilter(key, value) {
    _state[key] = value;
  }

  function setSort(field) {
    if (_state.sortField === field) {
      _state.sortDir = _state.sortDir === "asc" ? "desc" : "asc";
    } else {
      _state.sortField = field;
      _state.sortDir = "asc";
    }
  }

  function apply(tasks) {
    let filtered = [...tasks];

    // Status filter (for list view — board view handles its own columns)
    if (_state.status) {
      filtered = filtered.filter(t => t.status === _state.status);
    }

    // Assignee filter
    if (_state.assignee) {
      filtered = filtered.filter(t => t.assignee === _state.assignee);
    }

    // Priority filter
    if (_state.priority) {
      filtered = filtered.filter(t => t.priority === _state.priority);
    }

    // Phase filter
    if (_state.phase) {
      filtered = filtered.filter(t => t.phase === _state.phase);
    }

    // Search
    if (_state.search) {
      const q = _state.search.toLowerCase();
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.tags && t.tags.some(tag => tag.toLowerCase().includes(q)))
      );
    }

    return filtered;
  }

  function sort(tasks) {
    const field = _state.sortField;
    const dir = _state.sortDir === "asc" ? 1 : -1;

    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const statusOrder = { backlog: 0, "in-progress": 1, review: 2, done: 3 };

    return [...tasks].sort((a, b) => {
      let va, vb;
      switch (field) {
        case "priority":
          va = priorityOrder[a.priority] ?? 99;
          vb = priorityOrder[b.priority] ?? 99;
          break;
        case "status":
          va = statusOrder[a.status] ?? 99;
          vb = statusOrder[b.status] ?? 99;
          break;
        default:
          va = (a[field] || "").toString().toLowerCase();
          vb = (b[field] || "").toString().toLowerCase();
      }
      if (va < vb) return -1 * dir;
      if (va > vb) return 1 * dir;
      return 0;
    });
  }

  return { getState, setFilter, setSort, apply, sort };
})();
