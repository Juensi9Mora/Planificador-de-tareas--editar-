    // =====================================================
    // RENDERIZADO DE TARJETAS Y INTERFAZ; Creación de tarjetas HTML 
    // (createTaskCard) y pintado de la lista en el DOM (renderTaskList).
    // =====================================================

    function createTaskCard(task) {
    const col = document.createElement("div");
    col.className = "col-12 col-md-6 col-lg-4";

    const statusNormalized = String(task.status || "pending").toLowerCase();
    const estaHecha = statusNormalized === "done" || statusNormalized === "hecho";

    col.innerHTML = `
        <div class="card tarjeta-oscura h-100" data-id="${escapeHTML(task.id)}">
        <div class="card-body">
            <h5 class="card-title">${escapeHTML(task.name)}</h5>
            <p>${escapeHTML(task.description || "Sin descripción")}</p>
            <p class="mb-1">Asignado a: ${escapeHTML(task.assignedTo || "Sin asignar")}</p>
            <p class="mb-1">Fecha de entrega: ${escapeHTML(task.dueDate || "Sin fecha")}</p>
            <p class="mb-1">Estado: ${escapeHTML(task.status)}</p>

            <button type="button" class="btn btn-compania btn-sm mt-2 btn-completar" ${estaHecha ? "disabled" : ""}>
            ${estaHecha ? "Completada" : "Marcar como HECHO"}
            </button>
            <button type="button" class="btn btn-outline-light btn-sm mt-2 btn-eliminar">Eliminar</button>
        </div>
        </div>
    `;

    return col;
    }

    function renderTaskList(tasks, containerId = "lista-tareas") {
    const lista = document.getElementById(containerId);
    if (!lista) return;

    lista.innerHTML = "";
    for (const task of tasks) {
        lista.appendChild(createTaskCard(task));
    }

    if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
    }
    }