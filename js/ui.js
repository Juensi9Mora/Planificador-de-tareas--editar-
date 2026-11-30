    // =====================================================
    // RENDERIZADO DE TARJETAS Y INTERFAZ; Creación de tarjetas HTML 
    // (createTaskCard) y pintado de la lista en el DOM (renderTaskList).
    // =====================================================

    function normalizeStatus(status) {
    const value = String(status || "pending").toLowerCase();
    if (value === "done" || value === "completada" || value === "hecho") return "done";
    if (value === "progress" || value === "en progreso") return "progress";
    return "pending";
    }

function getStatusLabel(statusKey) {
    if (statusKey === "done") return "Completada";
    if (statusKey === "progress") return "En progreso";
    return "Pendiente";
    }

function createTaskCard(task) {
    const article = document.createElement("article");
    const statusKey = normalizeStatus(task.status);
    const estaHecha = statusKey === "done";

    article.className = "task-card";
    article.dataset.id = String(task.id ?? "");
    article.dataset.status = statusKey;

    article.innerHTML = `
        <div class="task-accent" aria-hidden="true"></div>
        <div class="task-body">
            <div class="task-title-row">
                <h4 class="task-title">${escapeHTML(task.name)}</h4>
                <span class="status-badge ${statusKey}">${escapeHTML(getStatusLabel(statusKey))}</span>
            </div>
            <p class="task-description">${escapeHTML(task.description || "Sin descripción")}</p>
            <div class="task-meta">
                <span>Responsable: ${escapeHTML(task.assignedTo || "Sin asignar")}</span>
                <span>Entrega: ${escapeHTML(task.dueDate || "Sin fecha")}</span>
            </div>
        </div>
        <div class="task-actions">
            <button type="button" class="small-action btn-completar" ${estaHecha ? "disabled" : ""}>
                ${estaHecha ? "Completada" : "Completar"}
            </button>
            <button type="button" class="small-action delete btn-eliminar">Eliminar</button>
        </div>
    `;

    return article;
}

function renderTaskList(tasks, containerId = "taskList") {
    const lista = document.getElementById(containerId);
    const emptyState = document.getElementById("emptyState");
    if (!lista) return;

    lista.innerHTML = "";

    const safeTasks = Array.isArray(tasks) ? tasks : [];
    if (emptyState) {
        emptyState.hidden = safeTasks.length > 0;
        }

    for (const task of safeTasks) {
        lista.appendChild(createTaskCard(task));
        }

    updateStatsUI(safeTasks);

    if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
        }
}

function updateStatsUI(tasks) {
    const total = tasks.length;
    const pending = tasks.filter(t => normalizeStatus(t.status) === "pending").length;
    const progress = tasks.filter(t => normalizeStatus(t.status) === "progress").length;
    const done = tasks.filter(t => normalizeStatus(t.status) === "done").length;

    const setText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
        };

    setText("totalStat", total);
    setText("allCount", total);
    setText("pendingStat", pending);
    setText("progressStat", progress);
    setText("doneStat", done);
    setText("heroProgressText", `${done} de ${total} tareas`);

    const progressBar = document.getElementById("heroProgressBar");
    if (progressBar) {
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;
        progressBar.style.width = `${pct}%`;
        }
}