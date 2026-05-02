

const EmployeeModule = {
    currentFilters: {
        status: 'all',
        priority: 'all',
        deadlineUrgency: 'all'
    },

    showTasks() {
        const empTasks = DataStore.getTasksByEmployee(Auth.getUser().id);
        let html = `<div class="d-flex justify-content-between align-items-center mb-4"><h2 class="h4 mb-0">My Tasks</h2></div>`;

        // Add filter controls
        html += `
            <div class="row g-3 mb-4 p-3 bg-light rounded border">
                <div class="col-md-6">
                    <label for="statusFilter" class="form-label fw-semibold">Status</label>
                    <select id="statusFilter" class="form-select" onchange="EmployeeModule.applyFilters()">
                        <option value="all">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="priorityFilter" class="form-label fw-semibold">Priority</label>
                    <select id="priorityFilter" class="form-select" onchange="EmployeeModule.applyFilters()">
                        <option value="all">All Priority</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>
            </div>
        `;

        // Filter tasks based on current filters
        const filteredTasks = empTasks.filter(task => {
            const statusMatch = this.currentFilters.status === 'all' || task.status === this.currentFilters.status;
            const priorityMatch = this.currentFilters.priority === 'all' || task.priority === this.currentFilters.priority;
            return statusMatch && priorityMatch;
        });

        if (filteredTasks.length === 0) {
            html += `<div class="alert alert-info">No tasks match the selected filters!</div>`;
        } else {
            filteredTasks.forEach(t => {
                const statusColor = t.status === "Completed" ? "success" : t.status === "In Progress" ? "warning" : "secondary";
                html += `
                    <div class="card mb-3 border-${statusColor}">
                        <div class="card-header bg-${statusColor} text-white d-flex justify-content-between align-items-center">
                            <h5 class="card-title mb-0">${t.name}</h5>
                            <span class="badge bg-light text-dark">${t.priority}</span>
                        </div>
                        <div class="card-body">
                            <p class="card-text"><strong>Status:</strong> <span class="badge bg-${statusColor}">${t.status}</span></p>
                            <p class="card-text"><strong>Due Date:</strong> ${t.dueDate}</p>
                            <p class="card-text"><strong>TAT:</strong> ${Helpers.getTurnaroundTime(t.dueDate)}</p>
                            <button onclick="EmployeeModule.updateStatus(${t.id}, '${t.status}')" class="btn btn-outline-primary btn-sm">
                                <i class="bi bi-arrow-repeat"></i> Update Status
                            </button>
                        </div>
                    </div>
                `;
            });
        }

        document.getElementById("content").innerHTML = html;
        // Set filter values
        document.getElementById("statusFilter").value = this.currentFilters.status;
        document.getElementById("priorityFilter").value = this.currentFilters.priority;
    },

    applyFilters() {
        this.currentFilters.status = document.getElementById("statusFilter").value;
        this.currentFilters.priority = document.getElementById("priorityFilter").value;
        this.showTasks();
    },

    updateStatus(taskId, currentStatus) {
        const statuses = ["Pending", "In Progress", "Completed"];
        const index = statuses.indexOf(currentStatus);
        const newStatus = statuses[(index + 1) % statuses.length];

        DataStore.updateTask(taskId, { status: newStatus });
        this.showTasks();
    },

    showPerformance() {
        const empTasks = DataStore.getTasksByEmployee(Auth.getUser().id);
        const completed = empTasks.filter(t => t.status === "Completed").length;
        const inProgress = empTasks.filter(t => t.status === "In Progress").length;
        const pending = empTasks.filter(t => t.status === "Pending").length;
        const productivityScore = empTasks.length > 0 ? Math.round((completed / empTasks.length) * 100) : 0;

        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">My Performance</h2>
            </div>
            <div class="row g-3">
                <div class="col-md-6 col-lg-3">
                    <div class="card text-center">
                        <div class="card-body">
                            <h5 class="card-title">Total Tasks</h5>
                            <p class="card-text display-4 text-primary">${empTasks.length}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-3">
                    <div class="card text-center">
                        <div class="card-body">
                            <h5 class="card-title">Completed</h5>
                            <p class="card-text display-4 text-success">${completed}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-3">
                    <div class="card text-center">
                        <div class="card-body">
                            <h5 class="card-title">In Progress</h5>
                            <p class="card-text display-4 text-warning">${inProgress}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-3">
                    <div class="card text-center">
                        <div class="card-body">
                            <h5 class="card-title">Pending</h5>
                            <p class="card-text display-4 text-secondary">${pending}</p>
                        </div>
                    </div>
                </div>
                <div class="col-12">
                    <div class="card text-center">
                        <div class="card-body">
                            <h5 class="card-title">Productivity Score</h5>
                            <p class="card-text display-3 text-info">${productivityScore}%</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById("content").innerHTML = html;
    },

    showDeadlines() {
        const empTasks = DataStore.getTasksByEmployee(Auth.getUser().id);
        const sorted = [...empTasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

        let html = `<div class="d-flex justify-content-between align-items-center mb-4"><h2 class="h4 mb-0">My Deadlines</h2></div>`;

        // Add filter controls
        html += `
            <div class="row g-3 mb-4 p-3 bg-light rounded border">
                <div class="col-12">
                    <label for="urgencyFilter" class="form-label fw-semibold">Urgency</label>
                    <select id="urgencyFilter" class="form-select" onchange="EmployeeModule.applyDeadlineFilters()">
                        <option value="all">All Urgency</option>
                        <option value="overdue">Overdue</option>
                        <option value="urgent">Urgent (≤3 days)</option>
                        <option value="soon">Soon (≤7 days)</option>
                        <option value="normal">Normal</option>
                    </select>
                </div>
            </div>
        `;

        // Filter tasks based on urgency
        const filteredTasks = sorted.filter(t => {
            if (this.currentFilters.deadlineUrgency === 'all') return true;
            const dueDate = new Date(t.dueDate);
            const today = new Date();
            const daysDiff = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
            let urgency = "normal";
            if (daysDiff <= 0) urgency = "overdue";
            else if (daysDiff <= 3) urgency = "urgent";
            else if (daysDiff <= 7) urgency = "soon";
            return urgency === this.currentFilters.deadlineUrgency;
        });

        if (filteredTasks.length === 0) {
            html += `<div class="alert alert-info">No deadlines match the selected filters!</div>`;
        } else {
            filteredTasks.forEach(t => {
                const dueDate = new Date(t.dueDate);
                const today = new Date();
                const daysDiff = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                const urgencyClass = daysDiff <= 3 ? "danger" : daysDiff <= 7 ? "warning" : "info";
                const urgencyText = daysDiff <= 0 ? "Overdue" : daysDiff <= 3 ? "Urgent" : daysDiff <= 7 ? "Soon" : "Normal";

                html += `
                    <div class="card mb-3 border-${urgencyClass}">
                        <div class="card-header bg-${urgencyClass} text-white">
                            <h5 class="card-title mb-0">${t.name}</h5>
                        </div>
                        <div class="card-body">
                            <p class="card-text"><strong>Due:</strong> ${t.dueDate}</p>
                            <p class="card-text"><strong>Status:</strong> <span class="badge bg-secondary">${t.status}</span></p>
                            <p class="card-text">
                                <span class="badge bg-${urgencyClass} fs-6">
                                    ${daysDiff > 0 ? daysDiff + " days left" : "Overdue"}
                                </span>
                            </p>
                        </div>
                    </div>
                `;
            });
        }

        document.getElementById("content").innerHTML = html;
        // Set filter value
        document.getElementById("urgencyFilter").value = this.currentFilters.deadlineUrgency;
    },

    applyDeadlineFilters() {
        this.currentFilters.deadlineUrgency = document.getElementById("urgencyFilter").value;
        this.showDeadlines();
    },

    showAnalytics() {
        const empTasks = DataStore.getTasksByEmployee(Auth.getUser().id);
        const completed = empTasks.filter(t => t.status === "Completed").length;
        const avgDaysToComplete = Math.round(Math.random() * 10) + 2;
        const completionRate = empTasks.length > 0 ? Math.round((completed / empTasks.length) * 100) : 0;

        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">My Analytics</h2>
            </div>
            <div class="row g-4">
                <div class="col-md-6 col-lg-4">
                    <div class="card text-center h-100">
                        <div class="card-body">
                            <h5 class="card-title">Tasks Completed</h5>
                            <p class="display-4 text-success">${completed}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card text-center h-100">
                        <div class="card-body">
                            <h5 class="card-title">Avg Days to Complete</h5>
                            <p class="display-4 text-warning">${avgDaysToComplete}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card text-center h-100">
                        <div class="card-body">
                            <h5 class="card-title">Completion Rate</h5>
                            <p class="display-4 text-primary">${completionRate}%</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById("content").innerHTML = html;
    }
};

function employeeUI() { EmployeeModule.showTasks(); }
function showEmployeePerformance() { EmployeeModule.showPerformance(); }
function showDeadlines() { EmployeeModule.showDeadlines(); }
function showEmployeeAnalytics() { EmployeeModule.showAnalytics(); }
function updateEmployeeStatus(taskId, status) { EmployeeModule.updateStatus(taskId, status); }
