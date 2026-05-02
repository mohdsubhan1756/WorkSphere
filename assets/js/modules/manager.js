
const ManagerModule = {
    currentFilters: {
        status: 'all',
        priority: 'all',
        employee: 'all'
    },

    showDashboard() {
        const deptTasks = DataStore.getTasksByDept(Auth.getUser().dept);
        let html = `<div class="d-flex justify-content-between align-items-center mb-4"><h2 class="h4 mb-0">Team Tasks</h2></div>`;

        // Add filter controls
        const deptEmps = DataStore.getEmployeesByDept(Auth.getUser().dept).filter(e => e.role === "employee");
        html += `
            <div class="row g-3 mb-4 p-3 bg-light rounded border">
                <div class="col-md-4">
                    <label for="statusFilter" class="form-label fw-semibold">Status</label>
                    <select id="statusFilter" class="form-select" onchange="ManagerModule.applyFilters()">
                        <option value="all">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>
                <div class="col-md-4">
                    <label for="priorityFilter" class="form-label fw-semibold">Priority</label>
                    <select id="priorityFilter" class="form-select" onchange="ManagerModule.applyFilters()">
                        <option value="all">All Priority</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>
                <div class="col-md-4">
                    <label for="employeeFilter" class="form-label fw-semibold">Employee</label>
                    <select id="employeeFilter" class="form-select" onchange="ManagerModule.applyFilters()">
                        <option value="all">All Employees</option>
        `;
        deptEmps.forEach(emp => {
            html += `<option value="${emp.id}">${emp.name}</option>`;
        });
        html += `
                    </select>
                </div>
            </div>
        `;

        // Filter tasks based on current filters
        const filteredTasks = deptTasks.filter(task => {
            const statusMatch = this.currentFilters.status === 'all' || task.status === this.currentFilters.status;
            const priorityMatch = this.currentFilters.priority === 'all' || task.priority === this.currentFilters.priority;
            const employeeMatch = this.currentFilters.employee === 'all' || task.assignedTo == this.currentFilters.employee;
            return statusMatch && priorityMatch && employeeMatch;
        });

        if (filteredTasks.length === 0) {
            html += `<div class="alert alert-info">No tasks match the selected filters!</div>`;
        } else {
            filteredTasks.forEach(t => {
                const emp = DataStore.getEmployee(t.assignedTo);
                const statusColor = t.status === "Completed" ? "success" : t.status === "In Progress" ? "warning" : "secondary";
                html += `
                    <div class="card mb-3 border-${statusColor}">
                        <div class="card-header bg-${statusColor} text-white d-flex justify-content-between align-items-center">
                            <h5 class="card-title mb-0">${t.name}</h5>
                            <span class="badge bg-light text-dark">${t.priority}</span>
                        </div>
                        <div class="card-body">
                            <p class="card-text"><strong>Assigned to:</strong> ${emp?.name || "Unknown"}</p>
                            <p class="card-text"><strong>Status:</strong> <span class="badge bg-${statusColor}">${t.status}</span></p>
                            <p class="card-text"><strong>Due Date:</strong> ${t.dueDate}</p>
                            <p class="card-text"><strong>TAT:</strong> ${Helpers.getTurnaroundTime(t.dueDate)}</p>
                            <div class="btn-group" role="group">
                                <button onclick="ManagerModule.editTask(${t.id})" class="btn btn-outline-primary btn-sm">
                                    <i class="bi bi-pencil"></i> Edit
                                </button>
                                <button onclick="ManagerModule.deleteTask(${t.id})" class="btn btn-outline-danger btn-sm">
                                    <i class="bi bi-trash"></i> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            });
        }

        document.getElementById("content").innerHTML = html;
        // Set filter values
        document.getElementById("statusFilter").value = this.currentFilters.status;
        document.getElementById("priorityFilter").value = this.currentFilters.priority;
        document.getElementById("employeeFilter").value = this.currentFilters.employee;
    },

    applyFilters() {
        this.currentFilters.status = document.getElementById("statusFilter").value;
        this.currentFilters.priority = document.getElementById("priorityFilter").value;
        this.currentFilters.employee = document.getElementById("employeeFilter").value;
        this.showDashboard();
    },

    showCreateForm() {
        const deptEmps = DataStore.getEmployeesByDept(Auth.getUser().dept).filter(e => e.role === "employee");

        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Create New Task</h2>
            </div>
            <div class="card">
                <div class="card-body">
                    <form onsubmit="ManagerModule.createTask(event)">
                        <div class="row g-3">
                            <div class="col-12">
                                <label for="taskName" class="form-label">Task Name</label>
                                <input type="text" id="taskName" class="form-control" required>
                            </div>
                            <div class="col-md-6">
                                <label for="assignTo" class="form-label">Assign to Employee</label>
                                <select id="assignTo" class="form-select" required>
                                    <option value="">-- Select Employee --</option>
        `;

        deptEmps.forEach(emp => {
            html += `<option value="${emp.id}">${emp.name}</option>`;
        });

        html += `
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label for="dueDate" class="form-label">Due Date</label>
                                <input type="date" id="dueDate" class="form-control" required>
                            </div>
                            <div class="col-md-6">
                                <label for="priority" class="form-label">Priority</label>
                                <select id="priority" class="form-select" required>
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </select>
                            </div>
                            <div class="col-12">
                                <button type="submit" class="btn btn-primary">
                                    <i class="bi bi-plus-circle"></i> Create Task
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.getElementById("content").innerHTML = html;
    },

    createTask(e) {
        e.preventDefault();
        const newTask = {
            name: document.getElementById("taskName").value,
            status: "Pending",
            assignedTo: parseInt(document.getElementById("assignTo").value),
            assignedBy: Auth.getUser().id,
            dueDate: document.getElementById("dueDate").value,
            priority: document.getElementById("priority").value
        };

        DataStore.addTask(newTask);
        this.showDashboard();
        alert("Task created successfully!");
    },

    editTask(taskId) {
        const task = DataStore.getTask(taskId);
        if (!task) return;

        const newStatus = prompt(`Update status for "${task.name}":\n\nCurrent: ${task.status}\n\nEnter: Pending, In Progress, or Completed`);
        if (newStatus && ["Pending", "In Progress", "Completed"].includes(newStatus)) {
            DataStore.updateTask(taskId, { status: newStatus });
            this.showDashboard();
        }
    },

    deleteTask(taskId) {
        if (confirm("Are you sure you want to delete this task?")) {
            DataStore.deleteTask(taskId);
            this.showDashboard();
        }
    },

    showTeamMembers() {
        const deptEmps = DataStore.getEmployeesByDept(Auth.getUser().dept);

        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">👥 Team Members</h2>
            </div>
            <div class="row g-4">
        `;

        deptEmps.forEach(emp => {
            const empTasks = DataStore.getTasksByEmployee(emp.id);
            const completed = empTasks.filter(t => t.status === "Completed").length;

            html += `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-body">
                            <h5 class="card-title">${emp.name}</h5>
                            <p class="card-text mb-1"><strong>ID:</strong> ${emp.id}</p>
                            <p class="card-text mb-1"><strong>Department:</strong> ${emp.dept}</p>
                            <p class="card-text mb-1"><strong>Join Date:</strong> ${emp.joinDate}</p>
                            <p class="card-text mb-1"><strong>Tasks Assigned:</strong> ${empTasks.length}</p>
                            <p class="card-text mb-0"><strong>Tasks Completed:</strong> ${completed}</p>
                        </div>
                    </div>
                </div>
            `;
        });

        html += `</div>`;
        document.getElementById("content").innerHTML = html;
    },

    showAnalytics() {
        const deptEmps = DataStore.getEmployeesByDept(Auth.getUser().dept);
        const deptTasks = DataStore.getTasksByDept(Auth.getUser().dept);

        const completed = deptTasks.filter(t => t.status === "Completed").length;
        const inProgress = deptTasks.filter(t => t.status === "In Progress").length;
        const pending = deptTasks.filter(t => t.status === "Pending").length;

        let productivity = deptTasks.length > 0 ? Math.round((completed / deptTasks.length) * 100) : 0;

        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Team Analytics</h2>
            </div>
            <div class="row g-4">
                <div class="col-md-6 col-lg-4">
                    <div class="card text-center h-100">
                        <div class="card-body">
                            <h5 class="card-title">Team Members</h5>
                            <p class="display-6">${deptEmps.length}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card text-center h-100">
                        <div class="card-body">
                            <h5 class="card-title">Total Tasks</h5>
                            <p class="display-6">${deptTasks.length}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card text-center h-100">
                        <div class="card-body">
                            <h5 class="card-title">Completed</h5>
                            <p class="display-6 text-success">${completed}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card text-center h-100">
                        <div class="card-body">
                            <h5 class="card-title">In Progress</h5>
                            <p class="display-6 text-warning">${inProgress}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card text-center h-100">
                        <div class="card-body">
                            <h5 class="card-title">Pending</h5>
                            <p class="display-6 text-secondary">${pending}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card text-center h-100">
                        <div class="card-body">
                            <h5 class="card-title">Team Productivity</h5>
                            <p class="display-6">${productivity}%</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById("content").innerHTML = html;
    }
};

function managerDashboard() { ManagerModule.showDashboard(); }
function showCreateTask() { ManagerModule.showCreateForm(); }
function createNewTask(e) { ManagerModule.createTask(e); }
function editTask(taskId) { ManagerModule.editTask(taskId); }
function deleteTask(taskId) { ManagerModule.deleteTask(taskId); }
function showTeamMembers() { ManagerModule.showTeamMembers(); }
function showTeamAnalytics() { ManagerModule.showAnalytics(); }
