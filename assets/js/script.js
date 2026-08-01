let uid = 4;
let tasks = [
  { id: 1, text: "Relire le rapport trimestriel", done: true, createdAt: "08:12" },
  { id: 2, text: "Appeler le fournisseur pour la commande", done: false, createdAt: "09:03" },
  { id: 3, text: "Préparer l'ordre du jour de la réunion", done: false, createdAt: "09:47" },
];
let filter = "toutes";
let editingId = null;

const listEl = document.getElementById("task-list");
const emptyEl = document.getElementById("empty-state");
const form = document.getElementById("add-form");
const input = document.getElementById("task-input");
const tallyEl = document.getElementById("tally-text");
const progressFill = document.getElementById("progress-fill");
const todayLabel = document.getElementById("today-label");

const today = new Date().toLocaleDateString("fr-FR", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
});
todayLabel.textContent = "Registre — " + today;

function pad(n) { return String(n).padStart(3, "0"); }

function nowTime() {
  return new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function getVisible() {
  if (filter === "encours") return tasks.filter(t => !t.done);
  if (filter === "terminees") return tasks.filter(t => t.done);
  return tasks;
}

function render() {
  const total = tasks.length;
  const remaining = tasks.filter(t => !t.done).length;

  document.querySelector('[data-count="toutes"]').textContent = `(${total})`;
  document.querySelector('[data-count="encours"]').textContent = `(${remaining})`;
  document.querySelector('[data-count="terminees"]').textContent = `(${total - remaining})`;

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });

  const visible = getVisible();
  listEl.innerHTML = "";

  if (visible.length === 0) {
    emptyEl.style.display = "block";
    emptyEl.textContent =
      filter === "terminees" ? "Rien de coché pour l'instant." :
      filter === "encours" ? "Tout est réglé. Le registre est à jour." :
      "Le registre est vide. Ajoutez une première entrée ci-dessus.";
  } else {
    emptyEl.style.display = "none";
  }

  visible.forEach((t, i) => {
    const row = document.createElement("div");
    row.className = "task-row";
    row.dataset.id = t.id;

    row.innerHTML = `
      <span class="task-num">${pad(i + 1)}</span>
      <button class="checkbox ${t.done ? "done" : ""}" aria-label="${t.done ? "Marquer comme à faire" : "Marquer comme terminée"}">
        <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
          <path d="M1 4.5L4 7.5L10 1" stroke="#FAF7EE" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <div class="task-body">
        ${editingId === t.id
          ? `<input type="text" class="task-edit-input" value="${escapeAttr(t.text)}" />`
          : `<p class="task-text ${t.done ? "done" : ""}">${escapeHtml(t.text)}</p>`
        }
        <span class="task-time">${t.createdAt}</span>
      </div>
      <span class="stamp ${t.done ? "show" : ""}">Fait</span>
      <div class="row-actions">
        <button class="icon-btn edit-btn" aria-label="Modifier la tâche">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>
        </button>
        <button class="icon-btn delete-btn" aria-label="Supprimer la tâche">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
        </button>
      </div>
    `;

    row.querySelector(".checkbox").addEventListener("click", () => toggleTask(t.id, row));
    row.querySelector(".edit-btn").addEventListener("click", () => startEdit(t.id));
    row.querySelector(".delete-btn").addEventListener("click", () => deleteTask(t.id));
    const textEl = row.querySelector(".task-text");
    if (textEl) textEl.addEventListener("dblclick", () => startEdit(t.id));
    const editInput = row.querySelector(".task-edit-input");
    if (editInput) {
      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") commitEdit(t.id, editInput.value);
        if (e.key === "Escape") { editingId = null; render(); }
      });
      editInput.addEventListener("blur", () => commitEdit(t.id, editInput.value));
    }

    listEl.appendChild(row);

    if (editInput) {
      editInput.focus();
      editInput.select();
    }
  });

  tallyEl.textContent =
    total === 0 ? "Aucune entrée" :
    remaining === 0 ? "Registre soldé — tout est terminé" :
    `${remaining} tâche${remaining > 1 ? "s" : ""} restante${remaining > 1 ? "s" : ""} sur ${total}`;

  progressFill.style.width = total ? `${((total - remaining) / total) * 100}%` : "0%";
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
function escapeAttr(str) {
  return String(str).replace(/"/g, "&quot;");
}

function toggleTask(id, row) {
  const t = tasks.find(t => t.id === id);
  const willBeDone = !t.done;
  t.done = willBeDone;
  render();
  if (willBeDone) {
    const stamp = document.querySelector(`.task-row[data-id="${id}"] .stamp`);
    if (stamp) {
      stamp.classList.add("pop");
      setTimeout(() => stamp.classList.remove("pop"), 350);
    }
  }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  render();
}

function startEdit(id) {
  editingId = id;
  render();
}

function commitEdit(id, value) {
  const text = value.trim();
  const t = tasks.find(t => t.id === id);
  if (text) t.text = text;
  editingId = null;
  render();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ id: uid++, text, done: false, createdAt: nowTime() });
  input.value = "";
  render();
  input.focus();
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    render();
  });
});

render();