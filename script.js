"use strict";

/* ===== Configuration ===== */
const STORAGE_KEY = "responsive-todo-list";

/* ===== DOM References ===== */
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const dueDateInput = document.getElementById("dueDate");
const dueTimeInput = document.getElementById("dueTime");
const todoList = document.getElementById("todoList");
const errorMessage = document.getElementById("errorMessage");

/* ===== State ===== */
let tasks = [];

/* ===== Local Storage ===== */

/** Load tasks from localStorage. Returns an array. */
function loadTasks() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn("Failed to load tasks:", err);
    return [];
  }
}

/** Save tasks array to localStorage. */
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/* ===== Error Handling ===== */

/** Show an error message below the input. */
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add("show");
}

/** Hide the error message. */
function hideError() {
  errorMessage.textContent = "";
  errorMessage.classList.remove("show");
}

/* ===== Rendering ===== */

/** Render all tasks to the DOM. */
function renderTasks() {
  todoList.innerHTML = "";

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No tasks yet. Add one above to get started.";
    todoList.appendChild(empty);
    return;
  }

  for (const task of tasks) {
    const li = document.createElement("li");
    li.className = "todo-item" + (task.completed ? " completed" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as ${task.completed ? "incomplete" : "complete"}`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const content = document.createElement("div");
    content.className = "task-content";

    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text;

    content.appendChild(span);

    if (task.dueDate) {
      const dueEl = document.createElement("span");
      dueEl.className = "task-deadline";

      const hasTime = task.dueDate.includes("T");
      const deadline = hasTime ? new Date(task.dueDate).getTime() : new Date(`${task.dueDate}T23:59:59`).getTime();
      const now = Date.now();
      const isOverdue = !task.completed && deadline <= now;
      if (isOverdue) {
        dueEl.classList.add("overdue");
        li.classList.add("overdue");
      }

      const formatted = hasTime
        ? new Date(task.dueDate).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })
        : new Date(`${task.dueDate}T00:00`).toLocaleDateString([], { dateStyle: "medium" });

      dueEl.textContent = isOverdue
        ? `Overdue! Submit by ${formatted}`
        : `Submit by ${formatted}`;
      content.appendChild(dueEl);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    li.appendChild(checkbox);
    li.appendChild(content);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  }
}

/* ===== Actions ===== */

/** Add a new task from the input field. */
function addTask(event) {
  event.preventDefault();

  const text = todoInput.value.trim();

  if (!text) {
    showError("Please enter a task before adding it.");
    todoInput.focus();
    return;
  }

  hideError();

  const dateVal = dueDateInput.value;
  const timeVal = dueTimeInput.value;
  let dueDate = null;
  if (dateVal) {
    dueDate = timeVal ? new Date(`${dateVal}T${timeVal}`).toISOString() : dateVal;
  }

  tasks.unshift({
    id: Date.now(),
    text,
    completed: false,
    dueDate,
  });

  saveTasks();
  renderTasks();
  todoInput.value = "";
  dueDateInput.value = "";
  dueTimeInput.value = "";
  todoInput.focus();
}

/** Toggle the completed state of a task by its id. */
function toggleTask(id) {
  for (const task of tasks) {
    if (task.id === id) {
      task.completed = !task.completed;
      break;
    }
  }

  saveTasks();
  renderTasks();
}

/** Remove a task by its id. */
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

/* ===== Event Listeners ===== */
todoForm.addEventListener("submit", addTask);

todoInput.addEventListener("input", hideError);

/* ===== Initialisation ===== */
tasks = loadTasks();
renderTasks();
