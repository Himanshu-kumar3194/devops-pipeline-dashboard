class ChartManager {
    constructor() {
        this.deploymentChart = null;
        this.successRateChart = null;
        this.durationChart = null;
        this.resizeObserver = null;
        this.chartContainers = new Map();
    }

    initDeploymentChart(period = 7) {
        const canvas = document.getElementById('deploymentChart');
        if (!canvas) return;
        
        // Clear previous chart
        if (this.deploymentChart) {
            this.deploymentChart.destroy();
            this.deploymentChart = null;
        }
        
        // Reset canvas dimensions
        const ctx = canvas.getContext('2d');
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
        
        const data = this.generateDeploymentData(period);
        
        this.deploymentChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Deployments',
                    data: data.values,
                    borderColor: '#0D9488',
                    backgroundColor: 'rgba(13, 148, 136, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true, // Changed to true
                aspectRatio: 2, // Fixed aspect ratio
                resizeDelay: 100,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0,0,0,0.05)',
                            drawBorder: true
                        },
                        ticks: {
                            stepSize: 5
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                layout: {
                    padding: {
                        left: 10,
                        right: 10,
                        top: 10,
                        bottom: 10
                    }
                }
            }
        });
        
        // Setup resize observer for this chart
        this.setupResizeObserver('deploymentChart', this.deploymentChart);
    }

    initSuccessRateChart() {
        const canvas = document.getElementById('successRateChart');
        if (!canvas) return;
        
        if (this.successRateChart) {
            this.successRateChart.destroy();
            this.successRateChart = null;
        }
        
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
        
        this.successRateChart = new Chart(canvas.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['Success', 'Failed', 'Running'],
                datasets: [{
                    data: [85, 10, 5],
                    backgroundColor: ['#10B981', '#EF4444', '#3B82F6'],
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                aspectRatio: 1.5,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${percentage}%`;
                            }
                        }
                    }
                },
                cutout: '60%',
                layout: {
                    padding: 10
                }
            }
        });
        
        this.setupResizeObserver('successRateChart', this.successRateChart);
    }

    initDurationChart() {
        const canvas = document.getElementById('durationChart');
        if (!canvas) return;
        
        if (this.durationChart) {
            this.durationChart.destroy();
            this.durationChart = null;
        }
        
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
        
        this.durationChart = new Chart(canvas.getContext('2d'), {
            type: 'bar',
            data: {
                labels: ['Build', 'Test', 'Deploy', 'Security'],
                datasets: [{
                    label: 'Duration (minutes)',
                    data: [3.2, 2.1, 1.5, 2.8],
                    backgroundColor: '#0D9488',
                    borderRadius: 8,
                    barPercentage: 0.7,
                    categoryPercentage: 0.8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                aspectRatio: 1.6,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.parsed.y} minutes`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Minutes',
                            font: {
                                size: 12
                            }
                        },
                        grid: {
                            color: 'rgba(0,0,0,0.05)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                layout: {
                    padding: {
                        left: 10,
                        right: 10,
                        top: 10,
                        bottom: 10
                    }
                }
            }
        });
        
        this.setupResizeObserver('durationChart', this.durationChart);
    }

    setupResizeObserver(chartId, chartInstance) {
        // Clean up previous observer
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }
        
        // Use ResizeObserver for modern browsers
        if (window.ResizeObserver) {
            const container = document.getElementById(chartId)?.parentElement;
            if (container && !this.chartContainers.has(chartId)) {
                const observer = new ResizeObserver(this.debounce(() => {
                    if (chartInstance && chartInstance.canvas) {
                        chartInstance.resize();
                        chartInstance.update('none'); // Update without animation
                    }
                }, 150));
                
                observer.observe(container);
                this.chartContainers.set(chartId, observer);
                this.resizeObserver = observer;
            }
        }
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    generateDeploymentData(days) {
        const labels = [];
        const values = [];
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            values.push(Math.floor(Math.random() * 20) + 5);
        }
        return { labels, values };
    }

    updateAllCharts() {
        if (this.deploymentChart && this.deploymentChart.canvas) {
            const newData = this.generateDeploymentData(7);
            this.deploymentChart.data.labels = newData.labels;
            this.deploymentChart.data.datasets[0].data = newData.values;
            this.deploymentChart.update('none'); // Update without animation
        }
        
        if (this.successRateChart && this.successRateChart.canvas) {
            this.successRateChart.update('none');
        }
        
        if (this.durationChart && this.durationChart.canvas) {
            this.durationChart.update('none');
        }
    }

    // Force resize all charts
    forceResize() {
        if (this.deploymentChart) this.deploymentChart.resize();
        if (this.successRateChart) this.successRateChart.resize();
        if (this.durationChart) this.durationChart.resize();
    }

    // Clean up all charts and observers
    destroy() {
        if (this.deploymentChart) {
            this.deploymentChart.destroy();
            this.deploymentChart = null;
        }
        if (this.successRateChart) {
            this.successRateChart.destroy();
            this.successRateChart = null;
        }
        if (this.durationChart) {
            this.durationChart.destroy();
            this.durationChart = null;
        }
        
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
            this.resizeObserver = null;
        }
        
        this.chartContainers.forEach(observer => {
            if (observer) observer.disconnect();
        });
        this.chartContainers.clear();
    }
}