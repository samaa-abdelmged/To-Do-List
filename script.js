const sectionsDiv = document.getElementById("sections");
const addSectionBtn = document.getElementById("addSectionBtn");
const sectionNameInput = document.getElementById("sectionName");

const tasksDiv = document.getElementById("tasks");
const completedDiv = document.getElementById("completed-tasks");

const toggleThemeBtn = document.getElementById("toggleTheme");
const currentTitle = document.getElementById("currentSectionTitle");
const completedHeader = document.getElementById("completedHeader");
const toast = document.getElementById("toast");

let sections = JSON.parse(localStorage.getItem("sections")) || [];
let activeSectionIndex = null;

// --- Add character count elements ---
const sectionCharCounter = document.createElement("span");
sectionCharCounter.style.fontSize = "12px";
sectionCharCounter.style.opacity = "0.7";
sectionCharCounter.style.marginLeft = "10px";
sectionNameInput.parentNode.appendChild(sectionCharCounter);

sectionNameInput.addEventListener("input", () => {
  const remaining = 50 - sectionNameInput.value.length;
  sectionCharCounter.textContent = `Characters left: ${remaining}`;
});

// Save to localStorage
function save() {
  localStorage.setItem("sections", JSON.stringify(sections));
}

// Toast message
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");

  setTimeout(() => toast.classList.remove("show"), 2000);
}

// --- Theme Toggle with persistence ---
const savedTheme = localStorage.getItem("theme");
if (savedTheme) {
  document.body.classList.toggle("dark", savedTheme === "dark");
  toggleThemeBtn.textContent = savedTheme === "dark" ? "☀️" : "🌙";
} else {
  toggleThemeBtn.textContent = "🌙";
}

toggleThemeBtn.onclick = () => {
  const isDark = document.body.classList.toggle("dark");
  toggleThemeBtn.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("theme", isDark ? "dark" : "light");
};

// Create Add Task row
function createAddTaskRow() {
  const row = document.createElement("div");
  row.className = "new-task-row";

  const input = document.createElement("input");
  input.placeholder = "New Task";
  input.maxLength = 100;

  const charCounter = document.createElement("span");
  charCounter.style.fontSize = "12px";
  charCounter.style.opacity = "0.7";
  charCounter.style.marginLeft = "10px";

  input.addEventListener("input", () => {
    const remaining = 100 - input.value.length;
    charCounter.textContent = `Characters left: ${remaining}`;
  });

  const btn = document.createElement("button");
  btn.textContent = "Add";

  row.appendChild(input);
  row.appendChild(btn);
  row.appendChild(charCounter);

  const addTaskFunc = () => {
    if (activeSectionIndex === null) {
      showToast("Select Section first");
      return;
    }
    const name = input.value.trim();
    if (!name) {
      showToast("Task name required");
      return;
    }
    if (name.length > 100) {
      showToast("Task must be less than 100 characters");
      return;
    }
    const exists = sections[activeSectionIndex].tasks.some(
      (t) => t.name.toLowerCase() === name.toLowerCase(),
    );
    if (exists) {
      showToast("Task already exists");
      return;
    }
    sections[activeSectionIndex].tasks.push({
      name,
      completed: false,
      date: new Date().toLocaleString(),
    });
    save();
    input.value = "";
    charCounter.textContent = `Characters left: 100`;
    renderTasks();
  };

  btn.onclick = addTaskFunc;
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addTaskFunc();
  });

  return row;
}

// Render Sections
function renderSections() {
  sectionsDiv.innerHTML = "";
  sections.forEach((section, index) => {
    const div = document.createElement("div");
    div.className = "section-item";
    if (index === activeSectionIndex) {
      div.style.background = "var(--primary)";
      div.style.color = "white";
    }
    div.onclick = () => {
      activeSectionIndex = index;
      renderSections();
      renderTasks();
    };

    const name = document.createElement("span");
    name.textContent = "📂 " + section.name;

    const actions = document.createElement("div");
    actions.className = "section-actions";

    const edit = document.createElement("span");
    edit.className = "edit-icon";
    edit.textContent = "✏️";

    edit.onclick = (e) => {
      e.stopPropagation();
      const newName = prompt("Edit Section", section.name);
      if (!newName) return;
      if (newName.length > 50) {
        showToast("Section name must be less than 50 characters");
        return;
      }
      if (/\d/.test(newName)) {
        showToast("Section name cannot contain numbers");
        return;
      }
      const exists = sections.some(
        (s, i) => s.name.toLowerCase() === newName.toLowerCase() && i !== index,
      );
      if (exists) {
        showToast("Section already exists");
        return;
      }
      section.name = newName;
      save();
      renderSections();
    };

    const del = document.createElement("span");
    del.className = "section-delete";
    del.textContent = "🗑";

    del.onclick = (e) => {
      e.stopPropagation();
      if (confirm("Delete this section?")) {
        sections.splice(index, 1);
        save();
        activeSectionIndex = null;
        renderSections();
        renderTasks();
      }
    };

    actions.appendChild(edit);
    actions.appendChild(del);

    div.appendChild(name);
    div.appendChild(actions);

    sectionsDiv.appendChild(div);
  });
}

// Render Tasks
function renderTasks() {
  tasksDiv.innerHTML = "";
  completedDiv.innerHTML = "";
  tasksDiv.appendChild(createAddTaskRow());

  if (activeSectionIndex === null) {
    currentTitle.textContent = "Select Section";
    return;
  }

  const section = sections[activeSectionIndex];
  currentTitle.textContent = "📂 " + section.name;

  section.tasks.forEach((task, i) => {
    const div = document.createElement("div");
    div.className = "task";
    div.draggable = true;

    div.addEventListener("dragstart", () => div.classList.add("dragging"));
    div.addEventListener("dragend", () => {
      div.classList.remove("dragging");
      const tasks = [...tasksDiv.querySelectorAll(".task:not(.completed)")];
      const newOrder = tasks.map((t) => t.querySelector("h3").textContent);
      section.tasks.sort(
        (a, b) => newOrder.indexOf(a.name) - newOrder.indexOf(b.name),
      );
      save();
    });

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.completed;
    check.onchange = () => {
      task.completed = check.checked;
      save();
      renderTasks();
    };

    const left = document.createElement("div");
    left.className = "task-left";

    const info = document.createElement("div");
    info.className = "task-info";

    const title = document.createElement("h3");
    title.textContent = task.name;

    const date = document.createElement("span");
    date.className = "task-date";
    date.textContent = task.date || "";

    info.appendChild(title);
    info.appendChild(date);
    left.appendChild(check);
    left.appendChild(info);

    const edit = document.createElement("button");
    edit.className = "edit-btn";
    edit.textContent = "Edit";

    edit.onclick = () => {
      const newName = prompt("Edit Task", task.name);
      if (!newName) return;
      if (newName.length > 100) {
        showToast("Task must be less than 100 characters");
        return;
      }
      const exists = section.tasks.some(
        (t, idx) => t.name.toLowerCase() === newName.toLowerCase() && idx !== i,
      );
      if (exists) {
        showToast("Task already exists");
        return;
      }
      task.name = newName;
      save();
      renderTasks();
    };

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.textContent = "Delete";

    del.onclick = () => {
      if (confirm("Delete this task?")) {
        section.tasks.splice(i, 1);
        save();
        renderTasks();
      }
    };

    const actions = document.createElement("div");
    actions.className = "task-actions";
    actions.appendChild(edit);
    actions.appendChild(del);

    div.appendChild(left);
    div.appendChild(actions);

    if (task.completed) {
      div.classList.add("completed");
      completedDiv.appendChild(div);
    } else {
      tasksDiv.appendChild(div);
    }
  });
}

// Add Section
addSectionBtn.onclick = () => {
  const name = sectionNameInput.value.trim();
  if (!name) {
    showToast("Enter Section Name");
    return;
  }
  if (name.length > 50) {
    showToast("Section name must be less than 50 characters");
    return;
  }
  if (/\d/.test(name)) {
    showToast("Section name cannot contain numbers");
    return;
  }
  const exists = sections.some(
    (s) => s.name.toLowerCase() === name.toLowerCase(),
  );
  if (exists) {
    showToast("Section already exists");
    return;
  }
  sections.push({ name, tasks: [] });
  save();
  sectionNameInput.value = "";
  renderSections();
};

// Add Section on Enter
sectionNameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addSectionBtn.click();
});

// Toggle completed tasks
completedHeader.onclick = () => completedDiv.classList.toggle("open");

// Drag & drop
tasksDiv.addEventListener("dragover", (e) => {
  e.preventDefault();
  const dragging = document.querySelector(".dragging");
  const afterElement = getDragAfterElement(tasksDiv, e.clientY);
  if (afterElement == null) {
    tasksDiv.appendChild(dragging);
  } else {
    tasksDiv.insertBefore(dragging, afterElement);
  }
});

function getDragAfterElement(container, y) {
  const elements = [...container.querySelectorAll(".task:not(.dragging)")];
  return elements.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    },
    { offset: Number.NEGATIVE_INFINITY },
  ).element;
}

// Initial render
renderSections();
renderTasks();
