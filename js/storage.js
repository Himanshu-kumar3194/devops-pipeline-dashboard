class StorageManager {
    constructor() {
        this.STORAGE_KEYS = {
            TASKS: 'pipeline_tasks',
            SETTINGS: 'pipeline_settings',
            THEME: 'pipeline_theme',
            PIPELINES: 'pipeline_data'
        };
    }

    saveTasks(tasks) {
        localStorage.setItem(this.STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    }

    getTasks() {
        const tasks = localStorage.getItem(this.STORAGE_KEYS.TASKS);
        return tasks ? JSON.parse(tasks) : this.getDefaultTasks();
    }

    getDefaultTasks() {
        return [
            { id: 1, title: 'Setup CI/CD Pipeline', description: 'Configure GitHub Actions', status: 'todo', priority: 'high', assignee: 'Alex' },
            { id: 2, title: 'Write Unit Tests', description: 'Add test coverage for API', status: 'in-progress', priority: 'high', assignee: 'Sarah' },
            { id: 3, title: 'Deploy to Staging', description: 'Deploy latest build', status: 'done', priority: 'medium', assignee: 'Mike' },
            { id: 4, title: 'Optimize Docker Image', description: 'Reduce image size', status: 'todo', priority: 'medium', assignee: 'Alex' }
        ];
    }

    saveSettings(settings) {
        localStorage.setItem(this.STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    }

    getSettings() {
        const settings = localStorage.getItem(this.STORAGE_KEYS.SETTINGS);
        return settings ? JSON.parse(settings) : { autoRefresh: 30, showNotifications: true };
    }

    saveTheme(theme) {
        localStorage.setItem(this.STORAGE_KEYS.THEME, theme);
    }

    getTheme() {
        return localStorage.getItem(this.STORAGE_KEYS.THEME) || 'light';
    }

    savePipelines(pipelines) {
        localStorage.setItem(this.STORAGE_KEYS.PIPELINES, JSON.stringify(pipelines));
    }

    getPipelines() {
        const pipelines = localStorage.getItem(this.STORAGE_KEYS.PIPELINES);
        return pipelines ? JSON.parse(pipelines) : this.getDefaultPipelines();
    }

    getDefaultPipelines() {
        return [
            { id: 1, name: 'Frontend Build', status: 'success', duration: '2.3m', commit: 'a3f2e1', time: '2 hours ago' },
            { id: 2, name: 'Backend Tests', status: 'running', duration: '1.5m', commit: 'b4g3h2', time: '30 mins ago' },
            { id: 3, name: 'Deploy Production', status: 'failed', duration: '0.5m', commit: 'c5h4i3', time: '1 hour ago' },
            { id: 4, name: 'Security Scan', status: 'pending', duration: '-', commit: 'd6i5j4', time: 'Just now' }
        ];
    }

    clearAll() {
        Object.values(this.STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
    }

    exportData() {
        const data = {};
        Object.values(this.STORAGE_KEYS).forEach(key => {
            data[key] = localStorage.getItem(key);
        });
        return JSON.stringify(data, null, 2);
    }

    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            Object.keys(data).forEach(key => {
                localStorage.setItem(key, data[key]);
            });
            return true;
        } catch (e) {
            return false;
        }
    }
}