    // =====================================================
    // CLASE TaskManager (ESTADO EN MEMORIA + PERSISTENCIA API SPRING BOOT + RESPALDO localStorage); 
    // Clase TaskManager y operaciones sobre la colección de tareas 
    // (getAllTasks, getTasksWithStatus, getTaskById, addTask, updateTask, deleteTask). 
    // Mantiene el estado en memoria, sincroniza con /api/tasks
    // y respalda en localStorage si el backend no está disponible y sincroniza tareas locales pendientes..
    // Tarea 2
    // =====================================================

const STORAGE_TASKS_KEY = "synapse_tasks_v1";
const STORAGE_LOCAL_ID_KEY = "synapse_next_local_id_v1";

class TaskManager {
    constructor() {
        this.tasks = [];
        this.nextLocalId = this._loadNextLocalId();
        this.offlineMode = false;
    }

    _loadNextLocalId() {
        const saved = localStorage.getItem(STORAGE_LOCAL_ID_KEY);
        const parsed = Number(saved);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
    }

    _saveNextLocalId() {
        localStorage.setItem(STORAGE_LOCAL_ID_KEY, String(this.nextLocalId));
    }

    _saveToStorage() {
        try {
            localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(this.tasks));
            this._saveNextLocalId();
        } catch (error) {
            console.warn("No se pudo guardar el respaldo en localStorage:", error);
        }
    }

    _loadFromStorage() {
        try {
            const raw = localStorage.getItem(STORAGE_TASKS_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.warn("No se pudo leer el respaldo desde localStorage:", error);
            return [];
        }
    }

    setTasks(tasksList) {
        this.tasks = Array.isArray(tasksList) ? tasksList : [];
        this._saveToStorage();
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

    // sincroniza las tareas que quedan preguardadas en local para ubicarlas en MySQL
    async syncPendingLocalTasks() {
        const localTasks = this.tasks.filter(
            task => Number(task.id) < 0 || Boolean(task._localOnly)
        );

        if (localTasks.length === 0) {
            return { synced: 0, remaining: 0 };
        }

        let syncedCount = 0;

        for (const localTask of localTasks) {
            const payload = {
                name: localTask.name,
                description: localTask.description || "",
                assignedTo: localTask.assignedTo || "",
                dueDate: localTask.dueDate || null,
                status: localTask.status || "pending"
            };

            try {
                const createdInDb = await TaskAPI.create(payload);
                this.tasks = this.tasks.map(t =>
                    Number(t.id) === Number(localTask.id) ? createdInDb : t
                );
                syncedCount++;
            } catch (error) {
                this.offlineMode = true;
                this._saveToStorage();
                return {
                    synced: syncedCount,
                    remaining: this.tasks.filter(
                        t => Number(t.id) < 0 || Boolean(t._localOnly)
                    ).length
                };
            }
        }

        this.offlineMode = false;
        this._saveToStorage();

        return {
            synced: syncedCount,
            remaining: 0
        };
    }

    async fetchAll() {
        try {
            const data = await TaskAPI.getAll();
            this.offlineMode = false;
            this.setTasks(data);
            await this.syncPendingLocalTasks();
            return this.tasks;
        } catch (error) {
            this.offlineMode = true;
            this.tasks = this._loadFromStorage();
            return this.tasks;
        }
    }

    async addTask(taskData) {
        try {
            await this.syncPendingLocalTasks();
            const created = await TaskAPI.create(taskData);
            this.offlineMode = false;
            this.tasks.push(created);
            this._saveToStorage();
            return created;
        } catch (error) {
            this.offlineMode = true;
            const localTask = {
                id: -this.nextLocalId,
                name: taskData.name,
                description: taskData.description || "",
                assignedTo: taskData.assignedTo || "",
                dueDate: taskData.dueDate || null,
                status: taskData.status || "pending",
                _localOnly: true
            };
            this.nextLocalId++;
            this.tasks.push(localTask);
            this._saveToStorage();
            return localTask;
        }
    }

    async updateTask(taskId, taskData) {
        const current = this.getTaskById(taskId);
        const isLocalOnly = Number(taskId) < 0 || Boolean(current && current._localOnly);

        if (isLocalOnly) {
            this.offlineMode = true;
            const updatedLocal = {
                ...current,
                ...taskData,
                id: taskId,
                _localOnly: true
            };
            this.tasks = this.tasks.map(t => (Number(t.id) === Number(taskId) ? updatedLocal : t));
            this._saveToStorage();
            return updatedLocal;
        }

        try {
            const updated = await TaskAPI.update(taskId, taskData);
            this.offlineMode = false;
            this.tasks = this.tasks.map(t => (Number(t.id) === Number(taskId) ? updated : t));
            this._saveToStorage();
            return updated;
        } catch (error) {
            this.offlineMode = true;
            const fallbackUpdated = {
                ...current,
                ...taskData,
                id: taskId
            };
            this.tasks = this.tasks.map(t => (Number(t.id) === Number(taskId) ? fallbackUpdated : t));
            this._saveToStorage();
            return fallbackUpdated;
        }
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
        const current = this.getTaskById(taskId);
        const isLocalOnly = Number(taskId) < 0 || Boolean(current && current._localOnly);

        if (isLocalOnly) {
            this.tasks = this.tasks.filter(t => Number(t.id) !== Number(taskId));
            this._saveToStorage();
            return;
        }

        try {
            await TaskAPI.remove(taskId);
            this.offlineMode = false;
            this.tasks = this.tasks.filter(t => Number(t.id) !== Number(taskId));
            this._saveToStorage();
        } catch (error) {
            this.offlineMode = true;
            this.tasks = this.tasks.filter(t => Number(t.id) !== Number(taskId));
            this._saveToStorage();
        }
    }
}