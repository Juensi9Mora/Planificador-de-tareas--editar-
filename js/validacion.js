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

    // Muestra los errores en el contenedor de alertas
    function showErrors(errores) {
    const divError = document.getElementById("mensaje-error");
    if (!divError) return;
    divError.innerHTML = errores.map(err => escapeHTML(err)).join("<br>");
    divError.classList.remove("d-none");
    }

    // Oculta el contenedor de alertas
    function hideErrors() {
    const divError = document.getElementById("mensaje-error");
    if (!divError) return;
    divError.innerHTML = "";
    divError.classList.add("d-none");
    }

    // Lee y valida los campos del formulario antes de enviar al backend
    function validateTaskForm() {
    const nombre = document.getElementById("nombre").value.trim();
    const descripcion = document.getElementById("descripcion").value.trim();
    const asignado = document.getElementById("asignado").value.trim();
    const fecha = document.getElementById("fecha").value;
    const estado = document.getElementById("estado").value;

    const errores = [];

    if (nombre.length <= 8) {
        errores.push("El nombre no puede estar en blanco y debe tener más de 8 caracteres.");
    }
    if (descripcion.length <= 15) {
        errores.push("La descripción no puede estar en blanco y debe tener más de 15 caracteres.");
    }
    if (asignado.length <= 8) {
        errores.push("El campo 'Asignado a' no puede estar en blanco y debe tener más de 8 caracteres.");
    }
    if (fecha === "") {
        errores.push("Debes seleccionar una fecha de entrega.");
    } else if (fecha < getTodayString()) {
        errores.push("La fecha de entrega no puede estar vencida: elige hoy o una fecha posterior.");
    }
    if (estado === "") {
        errores.push("Debes seleccionar un estado.");
    }

    if (errores.length > 0) {
        showErrors(errores);
        return false;
    }

    hideErrors();
    return true;
    }