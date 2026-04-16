class PipelineManager {
    constructor(storage) {
        this.storage = storage;
        this.pipelines = this.storage.getPipelines();
    }

    renderPipelineBoard(filter = 'all') {
        const board = document.getElementById('pipelineBoard');
        if (!board) return;

        let filteredPipelines = this.pipelines;
        if (filter !== 'all') {
            filteredPipelines = this.pipelines.filter(p => p.status === filter);
        }

        board.innerHTML = filteredPipelines.map(pipeline => `
            <div class="pipeline-item" data-id="${pipeline.id}" style="border-left-color: ${this.getStatusColor(pipeline.status)}">
                <div class="pipeline-info">
                    <h4>${pipeline.name}</h4>
                    <div class="pipeline-meta">
                        <span><i class="fas fa-code-branch"></i> ${pipeline.commit}</span>
                        <span><i class="fas fa-clock"></i> ${pipeline.time}</span>
                        <span><i class="fas fa-hourglass-half"></i> ${pipeline.duration}</span>
                    </div>
                </div>
                <div class="pipeline-status status-${pipeline.status}">
                    <i class="fas ${this.getStatusIcon(pipeline.status)}"></i>
                    ${pipeline.status.toUpperCase()}
                </div>
            </div>
        `).join('');

        // Add click handlers
        document.querySelectorAll('.pipeline-item').forEach(item => {
            item.addEventListener('click', () => this.showPipelineDetails(item.dataset.id));
        });
    }

    getStatusColor(status) {
        const colors = {
            success: '#10B981',
            running: '#3B82F6',
            failed: '#EF4444',
            pending: '#F59E0B'
        };
        return colors[status] || '#6B7280';
    }

    getStatusIcon(status) {
        const icons = {
            success: 'fa-check-circle',
            running: 'fa-sync-alt fa-spin',
            failed: 'fa-times-circle',
            pending: 'fa-clock'
        };
        return icons[status] || 'fa-circle';
    }

    showPipelineDetails(id) {
        const pipeline = this.pipelines.find(p => p.id == id);
        if (pipeline) {
            alert(`Pipeline: ${pipeline.name}\nStatus: ${pipeline.status}\nCommit: ${pipeline.commit}\nDuration: ${pipeline.duration}`);
        }
    }

    addPipeline(pipeline) {
        pipeline.id = Date.now();
        this.pipelines.unshift(pipeline);
        this.storage.savePipelines(this.pipelines);
        this.renderPipelineBoard();
    }

    updatePipeline(id, updates) {
        const index = this.pipelines.findIndex(p => p.id == id);
        if (index !== -1) {
            this.pipelines[index] = { ...this.pipelines[index], ...updates };
            this.storage.savePipelines(this.pipelines);
            this.renderPipelineBoard();
        }
    }

    updateStats() {
        const total = this.pipelines.length;
        const success = this.pipelines.filter(p => p.status === 'success').length;
        const failed = this.pipelines.filter(p => p.status === 'failed').length;
        const running = this.pipelines.filter(p => p.status === 'running').length;

        const successRate = total > 0 ? ((success / total) * 100).toFixed(1) : 0;
        
        document.getElementById('successRate').textContent = `${successRate}%`;
        document.getElementById('failedDeploys').textContent = failed;
        document.getElementById('activePipelines').textContent = running;
    }

    renderRecentPipelines() {
        const container = document.getElementById('recentPipelineList');
        if (!container) return;

        const recent = this.pipelines.slice(0, 3);
        container.innerHTML = recent.map(pipeline => `
            <div class="pipeline-item" style="padding: 12px; margin-bottom: 8px;">
                <div class="pipeline-info">
                    <strong>${pipeline.name}</strong>
                    <div class="pipeline-meta">${pipeline.time}</div>
                </div>
                <div class="pipeline-status status-${pipeline.status}">${pipeline.status}</div>
            </div>
        `).join('');
    }
}