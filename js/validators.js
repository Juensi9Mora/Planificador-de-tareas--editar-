    // =====================================================
    // FUNCIONES AUXILIARES Y VALIDACIÓN DE FORMULARIO; Validación 
    // de campos del formulario, formato de fecha actual (getTodayString), 
    // escape de HTML y mensajes de error. 
    // Tarea 1
    // =====================================================

    // Devuelve la fecha de hoy con formato AAAA-MM-DD (hora local)
function getTodayString() {
    const hoy = new Date();
    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, "0");
    const day = String(hoy.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Escapa caracteres HTML para evitar inyección en el DOM
function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text ?? "";
    return div.innerHTML;
}

function getErrorContainer() {
    return document.getElementById("formErrors") || document.getElementById("mensaje-error");
}

function showErrors(errores) {
    const divError = getErrorContainer();
    if (!divError) {
        console.warn("Errores de validación:", errores);
        return;
        }
    divError.innerHTML = errores.map(err => escapeHTML(err)).join("<br>");
    divError.hidden = false;
    divError.classList.remove("d-none");
}

function hideErrors() {
    const divError = getErrorContainer();
    if (!divError) return;
    divError.innerHTML = "";
    divError.hidden = true;
    divError.classList.add("d-none");
}

function validateTaskForm() {
    const nombre = (document.getElementById("taskName")?.value || "").trim();
    const asignado = (document.getElementById("taskAssignee")?.value || "").trim();
    const descripcion = (document.getElementById("taskDescription")?.value || "").trim();
    const fecha = document.getElementById("taskDate")?.value || "";
    const estado = document.getElementById("taskStatus")?.value || "";

    const errores = [];

    if (!nombre) {
        errores.push("El nombre de la tarea es obligatorio.");
        }
    if (fecha && fecha < getTodayString()) {
        errores.push("La fecha de entrega no puede ser anterior a hoy.");
        }
    if (!estado) {
        errores.push("Debes seleccionar un estado.");
        }

    if (errores.length > 0) {
        showErrors(errores);
        return false;
        }

    hideErrors();
    return true;
}