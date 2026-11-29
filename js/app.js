    // =====================================================
    // CONEXIÓN CON LA PÁGINA Y EVENTOS; Conexión con el DOM, envío del formulario, 
    // delegación de eventos para completar/eliminar y carga inicial al iniciar la página.
    // Tarea 4
    // =====================================================

    const taskManager = new TaskManager();
    const formulario = document.getElementById("formulario-tarea");
    const listaTareas = document.querySelector("#lista-tareas");
    const fechaInput = document.getElementById("fecha");

    if (fechaInput) {
    fechaInput.min = getTodayString();
    }

    async function refreshTasks() {
    try {
        const tasks = await taskManager.fetchAll();
        renderTaskList(tasks);
    } catch (error) {
        showErrors([error.message]);
    }
    }

    if (formulario) {
    formulario.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!validateTaskForm()) {
        return;
        }

        const nuevaTarea = {
        name: document.getElementById("nombre").value.trim(),
        description: document.getElementById("descripcion").value.trim(),
        assignedTo: document.getElementById("asignado").value.trim(),
        dueDate: document.getElementById("fecha").value || null,
        status: document.getElementById("estado").value
        };

        try {
        await taskManager.addTask(nuevaTarea);
        renderTaskList(taskManager.getAllTasks());
        formulario.reset();
        hideErrors();
        } catch (error) {
        showErrors([error.message]);
        }
    });
    }

    if (listaTareas) {
    listaTareas.addEventListener("click", async function (event) {
        const target = event.target;
        const taskElement = target.closest("[data-id]");
        if (!taskElement) return;

        const taskId = Number(taskElement.dataset.id);

        if (target.classList.contains("btn-completar")) {
        try {
            await taskManager.markAsDone(taskId);
            renderTaskList(taskManager.getAllTasks());
            hideErrors();
        } catch (error) {
            showErrors([error.message]);
        }
        }

        if (target.classList.contains("btn-eliminar")) {
        try {
            await taskManager.deleteTask(taskId);
            renderTaskList(taskManager.getAllTasks());
            hideErrors();
        } catch (error) {
            showErrors([error.message]);
        }
        }
    });
    }

    document.addEventListener("DOMContentLoaded", refreshTasks);