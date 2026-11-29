    // =====================================================
    // CLASE TaskManager (ESTADO EN MEMORIA + PERSISTENCIA API); 
    // Clase TaskManager y operaciones sobre la colección de tareas 
    // (getAllTasks, getTasksWithStatus, getTaskById, addTask, updateTask, deleteTask). 
    // Tarea 2
    // =====================================================

    class TaskManager {
    constructor() {
        this.tasks = [];
    }

    setTasks(tasksList) {
        this.tasks = Array.isArray(tasksList) ? tasksList : [];
    }

    getAllTasks() {
        return this.tasks;
    }

    getTasksWithStatus(status) {
        return this.tasks.filter(task => task.status === status);
    }

    getTaskById(taskId) {
        return this.tasks.find(task => Number(task.id) === Number(taskId)) || null;
    }

    async fetchAll() {
        const data = await TaskAPI.getAll();
        this.setTasks(data);
        return this.tasks;
    }

    async addTask(taskData) {
        const created = await TaskAPI.create(taskData);
        this.tasks.push(created);
        return created;
    }

    async updateTask(taskId, taskData) {
        const updated = await TaskAPI.update(taskId, taskData);
        this.tasks = this.tasks.map(t => (Number(t.id) === Number(taskId) ? updated : t));
        return updated;
    }

    async markAsDone(taskId) {
        const current = this.getTaskById(taskId);
        if (!current) return null;

        const payload = {
        name: current.name,
        description: current.description || "",
        assignedTo: current.assignedTo || "",
        dueDate: current.dueDate || null,
        status: "done"
        };

        return this.updateTask(taskId, payload);
    }

    async assignTask(taskId, assignee) {
        const current = this.getTaskById(taskId);
        if (!current) return null;

        const payload = {
        name: current.name,
        description: current.description || "",
        assignedTo: assignee,
        dueDate: current.dueDate || null,
        status: current.status || "pending"
        };

        return this.updateTask(taskId, payload);
    }

    async deleteTask(taskId) {
        await TaskAPI.remove(taskId);
        this.tasks = this.tasks.filter(t => Number(t.id) !== Number(taskId));
    }
    }