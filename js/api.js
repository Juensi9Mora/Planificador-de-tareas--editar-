    // =====================================================
    // SERVICIO HTTP CENTRALIZADO (SPRING BOOT REST API); Peticiones fetch
    // (GET, POST, PUT, DELETE) contra http://localhost:8080/api/tasks y 
    // manejo de respuestas/errores HTTP.
    // Tarea 4
    // =====================================================

    const API_BASE_URL = "http://localhost:8080/api/tasks";

    async function request(url, options = {}) {
    let response;
    try {
        response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            ...(options.headers || {})
        }
        });
    } catch (_) {
        throw new Error("No fue posible conectar con el servidor. Verifica que Spring Boot esté activo en el puerto 8080.");
    }

    if (!response.ok) {
        let message = `Error HTTP ${response.status}`;
        try {
        const body = await response.json();
        message = body.message || body.error || (body.errors ? Object.values(body.errors).join(". ") : message);
        } catch (_) {
        // Respuesta sin cuerpo JSON
        }
        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
    }

    const TaskAPI = {
    getAll: () => request(API_BASE_URL),
    create: (taskPayload) => request(API_BASE_URL, {
        method: "POST",
        body: JSON.stringify(taskPayload)
    }),
    update: (id, taskPayload) => request(`${API_BASE_URL}/${id}`, {
        method: "PUT",
        body: JSON.stringify(taskPayload)
    }),
    remove: (id) => request(`${API_BASE_URL}/${id}`, {
        method: "DELETE"
    })
    };