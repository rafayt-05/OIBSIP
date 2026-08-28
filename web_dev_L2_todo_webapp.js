const STORAGE_KEY = "daymark-tasks";

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const formNote = document.querySelector("#form-note");
const pendingList = document.querySelector("#pending-list");
const completedList = document.querySelector("#completed-list");
const pendingCount = document.querySelector("#pending-count");
const completedCount = document.querySelector("#completed-count");
const todayLabel = document.querySelector("#today-label");

let tasks = loadTasks();

todayLabel.textContent = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
  year: "numeric"
}).format(new Date());

function loadTasks() {
  try {
    const storedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(storedTasks) ? storedTasks : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatTime(timestamp) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(timestamp));
}

function createTaskItem(task) {
  const item = document.createElement("article");
  item.className = `task-item${task.completed ? " is-complete" : ""}`;
  item.dataset.id = task.id;

  const toggle = document.createElement("input");
  toggle.className = "task-toggle";
  toggle.type = "checkbox";
  toggle.checked = task.completed;
  toggle.setAttribute("aria-label", `${task.completed ? "Mark pending" : "Mark complete"}: ${task.text}`);
  toggle.addEventListener("change", () => toggleTask(task.id));

  const content = document.createElement("div");
  content.className = "task-content";

  const text = document.createElement("div");
  text.className = "task-text";
  text.textContent = task.text;
  content.append(text);

  const meta = document.createElement("div");
  meta.className = "task-meta";
  meta.textContent = task.completed && task.completedAt
    ? `Added ${formatTime(task.createdAt)} · Done ${formatTime(task.completedAt)}`
    : `Added ${formatTime(task.createdAt)}`;
  content.append(meta);

  const actions = document.createElement("div");
  actions.className = "task-actions";
  actions.append(createActionButton("Edit", "edit", task.id));
  actions.append(createActionButton("Delete", "delete", task.id));

  item.append(toggle, content, actions);
  return item;
}

function createActionButton(label, action, taskId) {
  const button = document.createElement("button");
  button.className = "action-button";
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", () => {
    if (action === "edit") editTask(taskId);
    if (action === "delete") deleteTask(taskId);
  });
  return button;
}

function renderTasks() {
  const pendingTasks = tasks.filter((task) => !task.completed);
  const completedTasks = tasks.filter((task) => task.completed);

  pendingList.replaceChildren(...(pendingTasks.length
    ? pendingTasks.map(createTaskItem)
    : [createEmptyState("Nothing waiting here. Add a task to begin.")]));
  completedList.replaceChildren(...(completedTasks.length
    ? completedTasks.map(createTaskItem)
    : [createEmptyState("Finished tasks will find their way here.")]));

  pendingCount.textContent = `${pendingTasks.length} pending`;
  completedCount.textContent = `${completedTasks.length} completed`;
}

function createEmptyState(message) {
  const emptyState = document.createElement("p");
  emptyState.className = "empty-state";
  emptyState.textContent = message;
  return emptyState;
}

function addTask(text) {
  tasks.unshift({
    id: crypto.randomUUID(),
    text,
    completed: false,
    createdAt: Date.now(),
    completedAt: null
  });
  saveTasks();
  renderTasks();
}

function toggleTask(taskId) {
  tasks = tasks.map((task) => task.id === taskId
    ? { ...task, completed: !task.completed, completedAt: task.completed ? null : Date.now() }
    : task);
  saveTasks();
  renderTasks();
}

function editTask(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  const item = document.querySelector(`[data-id="${taskId}"]`);
  const textElement = item.querySelector(".task-text");
  const editor = document.createElement("input");
  editor.className = "task-editor";
  editor.type = "text";
  editor.maxLength = 140;
  editor.value = task.text;
  editor.setAttribute("aria-label", "Edit task");
  textElement.replaceWith(editor);
  editor.focus();
  editor.select();

  const finishEditing = () => {
    const updatedText = editor.value.trim();
    if (updatedText) {
      task.text = updatedText;
      saveTasks();
    }
    renderTasks();
  };

  editor.addEventListener("blur", finishEditing, { once: true });
  editor.addEventListener("keydown", (event) => {
    if (event.key === "Enter") editor.blur();
    if (event.key === "Escape") {
      editor.value = task.text;
      editor.blur();
    }
  });
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    formNote.textContent = "Give your task a little name first.";
    taskInput.focus();
    return;
  }

  addTask(text);
  taskInput.value = "";
  formNote.textContent = "Added to your day.";
  window.setTimeout(() => { formNote.textContent = ""; }, 1800);
});

renderTasks();
