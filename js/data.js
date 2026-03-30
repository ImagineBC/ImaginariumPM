/* ============================================================
   Data Layer — fetch, localStorage, import/export
   ============================================================ */

const DataStore = (() => {
  const STORAGE_KEY = "imaginarium-pm-data";
  let _data = null;
  let _originalData = null;

  async function load() {
    // Try localStorage first
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        _data = JSON.parse(stored);
        _originalData = _originalData || structuredClone(_data);
        return _data;
      } catch (e) {
        console.log("entered function load — localStorage parse failed, fetching JSON");
      }
    }

    // Fetch from JSON file
    try {
      const resp = await fetch("data/tasks.json");
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      _data = await resp.json();
      _originalData = structuredClone(_data);
      save();
      return _data;
    } catch (e) {
      console.log("entered function load — fetch failed, using empty state");
      _data = createEmptyState();
      _originalData = structuredClone(_data);
      return _data;
    }
  }

  function createEmptyState() {
    return {
      project: { name: "Imaginarium Town", subtitle: "Production Map Development", description: "", created: new Date().toISOString().slice(0, 10), version: "1.0.0" },
      team: [],
      phases: [],
      categories: [],
      tasks: [],
      notes: []
    };
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(_data));
  }

  function getData() {
    return _data;
  }

  function getTasks() {
    return _data ? _data.tasks : [];
  }

  function getTeam() {
    return _data ? _data.team : [];
  }

  function getPhases() {
    return _data ? _data.phases : [];
  }

  function getCategories() {
    return _data ? _data.categories : [];
  }

  function getProject() {
    return _data ? _data.project : {};
  }

  function findTask(id) {
    return _data ? _data.tasks.find(t => t.id === id) : null;
  }

  function addTask(task) {
    if (!task.id) {
      const maxNum = _data.tasks.reduce((max, t) => {
        const num = parseInt(t.id.replace("T-", ""), 10);
        return isNaN(num) ? max : Math.max(max, num);
      }, 0);
      task.id = `T-${String(maxNum + 1).padStart(3, "0")}`;
    }
    if (!task.created) task.created = new Date().toISOString().slice(0, 10);
    _data.tasks.push(task);
    save();
    return task;
  }

  function updateTask(id, updates) {
    const idx = _data.tasks.findIndex(t => t.id === id);
    if (idx === -1) return null;
    Object.assign(_data.tasks[idx], updates);
    save();
    return _data.tasks[idx];
  }

  function deleteTask(id) {
    const idx = _data.tasks.findIndex(t => t.id === id);
    if (idx === -1) return false;
    _data.tasks.splice(idx, 1);
    save();
    return true;
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(_data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `imaginarium-pm-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function importJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result);
          if (!imported.tasks || !Array.isArray(imported.tasks)) {
            reject(new Error("Invalid format: missing tasks array"));
            return;
          }
          _data = imported;
          save();
          resolve(_data);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error("File read failed"));
      reader.readAsText(file);
    });
  }

  function reset() {
    if (_originalData) {
      _data = structuredClone(_originalData);
      save();
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    return _data;
  }

  function getStats() {
    const tasks = getTasks();
    const total = tasks.length;
    const done = tasks.filter(t => t.status === "done").length;
    const inProgress = tasks.filter(t => t.status === "in-progress").length;
    const review = tasks.filter(t => t.status === "review").length;
    const backlog = tasks.filter(t => t.status === "backlog").length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, inProgress, review, backlog, pct };
  }

  // --- Notes CRUD ---
  function getNotes() {
    return _data && _data.notes ? _data.notes : [];
  }

  function findNote(id) {
    return _data && _data.notes ? _data.notes.find(n => n.id === id) : null;
  }

  function addNote(note) {
    if (!_data.notes) _data.notes = [];
    if (!note.id) {
      const maxNum = _data.notes.reduce((max, n) => {
        const num = parseInt(n.id.replace("N-", ""), 10);
        return isNaN(num) ? max : Math.max(max, num);
      }, 0);
      note.id = `N-${String(maxNum + 1).padStart(3, "0")}`;
    }
    if (!note.created) note.created = new Date().toISOString().slice(0, 10);
    _data.notes.push(note);
    save();
    return note;
  }

  function updateNote(id, updates) {
    if (!_data.notes) return null;
    const idx = _data.notes.findIndex(n => n.id === id);
    if (idx === -1) return null;
    Object.assign(_data.notes[idx], updates);
    save();
    return _data.notes[idx];
  }

  function deleteNote(id) {
    if (!_data.notes) return false;
    const idx = _data.notes.findIndex(n => n.id === id);
    if (idx === -1) return false;
    _data.notes.splice(idx, 1);
    save();
    return true;
  }

  return {
    load, getData, getTasks, getTeam, getPhases, getCategories, getProject,
    findTask, addTask, updateTask, deleteTask,
    getNotes, findNote, addNote, updateNote, deleteNote,
    exportJSON, importJSON, reset, getStats, save
  };
})();
