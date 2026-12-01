    // =====================================================
    // CONEXIÓN CON LA PÁGINA Y EVENTOS; Conexión con el DOM, envío del formulario, 
    // delegación de eventos para completar/eliminar y carga inicial al iniciar la página.
    // Tarea 4
    // =====================================================

    const taskManager = new TaskManager();

function revealVisibleSections() {
    const elements = document.querySelectorAll(".reveal");
    const triggerBottom = window.innerHeight * 0.95;

    elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerBottom || el.closest("#workspace")) {
            el.classList.add("visible");
        }
    });
}

async function refreshTasks() {
    try {
        const tasks = await taskManager.fetchAll();
        renderTaskList(tasks, "taskList");
        hideErrors();
    } catch (error) {
        renderTaskList(taskManager.getAllTasks(), "taskList");
        showErrors([error.message]);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    revealVisibleSections();

    const todayEl = document.getElementById("todayText");
    if (todayEl && typeof getTodayString === "function") {
        todayEl.textContent = `Hoy · ${getTodayString()}`;
    }

    const fechaInput = document.getElementById("taskDate");
    if (fechaInput && typeof getTodayString === "function") {
        fechaInput.min = getTodayString();
    }

    const formulario = document.getElementById("taskForm");
    const listaTareas = document.getElementById("taskList");

    if (formulario) {
        formulario.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (!validateTaskForm()) {
                return;
            }

            const nuevaTarea = {
                name: document.getElementById("taskName").value.trim(),
                assignedTo: document.getElementById("taskAssignee").value.trim(),
                description: document.getElementById("taskDescription").value.trim(),
                dueDate: document.getElementById("taskDate").value || null,
                status: document.getElementById("taskStatus").value
            };

            try {
                await taskManager.addTask(nuevaTarea);
                renderTaskList(taskManager.getAllTasks(), "taskList");
                formulario.reset();
                if (fechaInput && typeof getTodayString === "function") {
                    fechaInput.min = getTodayString();
                }
                hideErrors();
            } catch (error) {
                showErrors([error.message]);
            }
        });
    }

    if (listaTareas) {
        listaTareas.addEventListener("click", async function (event) {
            const target = event.target.closest("button");
            if (!target) return;

            const taskElement = target.closest("[data-id]");
            if (!taskElement) return;

            const taskId = Number(taskElement.dataset.id);
            if (!taskId) return;

            if (target.classList.contains("btn-completar")) {
                try {
                    await taskManager.markAsDone(taskId);
                    renderTaskList(taskManager.getAllTasks(), "taskList");
                    hideErrors();
                } catch (error) {
                    showErrors([error.message]);
                }
            }

            if (target.classList.contains("btn-eliminar")) {
                try {
                    await taskManager.deleteTask(taskId);
                    renderTaskList(taskManager.getAllTasks(), "taskList");
                    hideErrors();
                } catch (error) {
                    showErrors([error.message]);
                }
            }
        });
    }

    refreshTasks();
});

window.addEventListener("scroll", revealVisibleSections, { passive: true });