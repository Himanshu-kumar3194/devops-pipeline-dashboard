// Initialize all managers
const storage = new StorageManager();
const pipelineManager = new PipelineManager(storage);
const chartManager = new ChartManager();

let tasks = [];
let currentView = 'dashboard';
let autoRefreshInterval = null;

// DOM Elements
const views = document.querySelectorAll('.view');
const navItems = document.querySelectorAll('.nav-item');
const themeSwitch = document.getElementById('themeSwitch');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskModal = document.getElementById('taskModal');
const closeModal = document.getElementById('closeModal');
const saveTaskBtn = document.getElementById('saveTask');
const exportDataBtn = document.getElementById('exportDataBtn');
const clearDataBtn = document.getElementById('clearDataBtn');
const autoRefreshInput = document.getElementById('autoRefresh');
const chartPeriod = document.getElementById('chartPeriod');
const pipelineFilter = document.getElementById('pipelineFilter');

// Initialize app
function init() {
    loadTasks();
    renderTasks();
    applyTheme();
    setupEventListeners();
    
    pipelineManager.renderPipelineBoard();
    pipelineManager.updateStats();
    pipelineManager.renderRecentPipelines();
    
    chartManager.initDeploymentChart();
    chartManager.initSuccessRateChart();
    chartManager.initDurationChart();
    
    startAutoRefresh();
    
    // Update contributor list
    updateContributors();
}

// Task Management
function loadTasks() {
    tasks = storage.getTasks();
}

function saveTasks() {
    storage.saveTasks(tasks);
}

function renderTasks() {
    const todoTasks = tasks.filter(t => t.status === 'todo');
    const progressTasks = tasks.filter(t => t.status === 'in-progress');
    const doneTasks = tasks.filter(t => t.status === 'done');
    
    renderTaskColumn('todoTasks', todoTasks);
    renderTaskColumn('progressTasks', progressTasks);
    renderTaskColumn('doneTasks', doneTasks);
    
    document.getElementById('todoCount').textContent = todoTasks.length;
    document.getElementById('progressCount').textContent = progressTasks.length;
    document.getElementById('doneCount').textContent = doneTasks.length;
}

function renderTaskColumn(containerId, tasksList) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = tasksList.map(task => `
        <div class="task-card priority-${task.priority}" draggable="true" data-id="${task.id}">
            <div class="task-title">${escapeHtml(task.title)}</div>
            <div class="task-desc">${escapeHtml(task.description.substring(0, 60))}</div>
            <div class="task-meta">
                <span><i class="fas fa-user"></i> ${task.assignee}</span>
                <span class="priority-${task.priority}">
                    <i class="fas fa-flag"></i> ${task.priority}
                </span>
            </div>
        </div>
    `).join('');
    
    // Add drag and drop listeners
    document.querySelectorAll(`#${containerId} .task-card`).forEach(card => {
        card.addEventListener('dragstart', handleDragStart);
        card.addEventListener('dragend', handleDragEnd);
    });
}

function addTask(task) {
    task.id = Date.now();
    tasks.push(task);
    saveTasks();
    renderTasks();
}

function updateTaskStatus(taskId, newStatus) {
    const task = tasks.find(t => t.id == taskId);
    if (task) {
        task.status = newStatus;
        saveTasks();
        renderTasks();
    }
}

// Drag and Drop
let draggedItem = null;

function handleDragStart(e) {
    draggedItem = this;
    e.dataTransfer.setData('text/plain', this.dataset.id);
    this.classList.add('dragging');
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    draggedItem = null;
}

// Setup drop zones
function setupDropZones() {
    const columns = document.querySelectorAll('.task-list');
    columns.forEach(column => {
        column.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        
        column.addEventListener('drop', (e) => {
            e.preventDefault();
            const taskId = e.dataTransfer.getData('text/plain');
            const newStatus = column.dataset.status;
            if (taskId && newStatus) {
                updateTaskStatus(taskId, newStatus);
            }
        });
    });
}

// Theme Management
function applyTheme() {
    const savedTheme = storage.getTheme();
    if (savedTheme === 'dark') {
        document.body.classList.add('dark');
        themeSwitch.checked = true;
    } else {
        document.body.classList.remove('dark');
        themeSwitch.checked = false;
    }
}

function toggleTheme() {
    if (themeSwitch.checked) {
        document.body.classList.add('dark');
        storage.saveTheme('dark');
    } else {
        document.body.classList.remove('dark');
        storage.saveTheme('light');
    }
}

// View Management
function switchView(viewName) {
    currentView = viewName;
    
    views.forEach(view => {
        view.classList.remove('active');
    });
    
    const activeView = document.getElementById(`${viewName}-view`);
    if (activeView) {
        activeView.classList.add('active');
    }
    
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === viewName) {
            item.classList.add('active');
        }
    });
    
    // Refresh data when switching views
    if (viewName === 'dashboard') {
        pipelineManager.updateStats();
        chartManager.updateAllCharts();
    } else if (viewName === 'pipeline') {
        pipelineManager.renderPipelineBoard();
    }
}

// Auto Refresh
function startAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
    }
    
    const settings = storage.getSettings();
    const interval = (settings.autoRefresh || 30) * 1000;
    
    autoRefreshInterval = setInterval(() => {
        if (currentView === 'dashboard') {
            pipelineManager.updateStats();
            chartManager.updateAllCharts();
        } else if (currentView === 'pipeline') {
            pipelineManager.renderPipelineBoard();
        }
    }, interval);
}

// Export/Import Data
function exportData() {
    const data = storage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pipeline-backup-${new Date().toISOString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        storage.clearAll();
        location.reload();
    }
}

// Update Contributors
function updateContributors() {
    const contributors = [
        { name: 'Alex Johnson', commits: 47, avatar: 'AJ' },
        { name: 'Sarah Chen', commits: 38, avatar: 'SC' },
        { name: 'Mike Ross', commits: 29, avatar: 'MR' }
    ];
    
    const container = document.getElementById('contributorsList');
    if (container) {
        container.innerHTML = contributors.map(contrib => `
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
                <div style="width: 40px; height: 40px; background: var(--primary-color); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white;">
                    ${contrib.avatar}
                </div>
                <div style="flex: 1;">
                    <strong>${contrib.name}</strong>
                    <div style="font-size: 0.85rem; color: var(--text-secondary);">${contrib.commits} commits</div>
                </div>
            </div>
        `).join('');
    }
}

// Modal Management
function openModal() {
    taskModal.style.display = 'block';
}

function closeModalFn() {
    taskModal.style.display = 'none';
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDesc').value = '';
}

function saveNewTask() {
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDesc').value;
    const priority = document.getElementById('taskPriority').value;
    const assignee = document.getElementById('taskAssignee').value;
    
    if (!title) {
        alert('Please enter a task title');
        return;
    }
    
    addTask({
        title,
        description: description || 'No description',
        priority,
        assignee,
        status: 'todo'
    });
    
    closeModalFn();
}

// Settings
function saveSettings() {
    const settings = {
        autoRefresh: parseInt(autoRefreshInput.value) || 30,
        showNotifications: document.getElementById('showNotifications').checked
    };
    storage.saveSettings(settings);
    startAutoRefresh();
}

// Helper Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners
function setupEventListeners() {
    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            switchView(item.dataset.view);
        });
    });
    
    // Theme
    themeSwitch.addEventListener('change', toggleTheme);
    
    // Tasks
    if (addTaskBtn) addTaskBtn.addEventListener('click', openModal);
    if (closeModal) closeModal.addEventListener('click', closeModalFn);
    if (saveTaskBtn) saveTaskBtn.addEventListener('click', saveNewTask);
    
    // Data management
    if (exportDataBtn) exportDataBtn.addEventListener('click', exportData);
    if (clearDataBtn) clearDataBtn.addEventListener('click', clearAllData);
    
    // Settings
    if (autoRefreshInput) autoRefreshInput.addEventListener('change', saveSettings);
    if (chartPeriod) chartPeriod.addEventListener('change', (e) => {
        chartManager.initDeploymentChart(parseInt(e.target.value));
    });
    if (pipelineFilter) pipelineFilter.addEventListener('change', (e) => {
        pipelineManager.renderPipelineBoard(e.target.value);
    });
    
    // New pipeline button
    const newPipelineBtn = document.getElementById('newPipelineBtn');
    if (newPipelineBtn) {
        newPipelineBtn.addEventListener('click', () => {
            const name = prompt('Enter pipeline name:');
            if (name) {
                pipelineManager.addPipeline({
                    name,
                    status: 'pending',
                    duration: '0m',
                    commit: Math.random().toString(36).substring(7),
                    time: 'Just now'
                });
            }
        });
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === taskModal) {
            closeModalFn();
        }
    });
    
    // Setup drop zones
    setupDropZones();
}

// Start the app
document.addEventListener('DOMContentLoaded', init);