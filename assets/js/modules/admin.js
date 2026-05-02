const AdminModule = {
    currentUserFilters: {
        department: 'all',
        role: 'all'
    },
    currentTaskFilters: {
        status: 'all',
        priority: 'all',
        department: 'all',
        manager: 'all'
    },

    showDashboard() {
        this.showSystemAnalytics();
    },

    showUsers() {
        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">User Management</h2>
                <button onclick="AdminModule.showAddUserForm()" class="btn btn-primary">
                    <i class="bi bi-person-plus"></i> Add User
                </button>
            </div>
        `;

        // Add filter controls
        const uniqueDepts = [...new Set(DataStore.employees.map(e => e.dept))].sort();
        html += `
            <div class="row g-3 mb-4 p-3 bg-light rounded border">
                <div class="col-md-6">
                    <label for="userDeptFilter" class="form-label fw-semibold">Department</label>
                    <select id="userDeptFilter" class="form-select" onchange="AdminModule.applyUserFilters()">
                        <option value="all">All Departments</option>
        `;
        uniqueDepts.forEach(dept => {
            html += `<option value="${dept}">${dept}</option>`;
        });
        html += `
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="userRoleFilter" class="form-label fw-semibold">Role</label>
                    <select id="userRoleFilter" class="form-select" onchange="AdminModule.applyUserFilters()">
                        <option value="all">All Roles</option>
                        <option value="employee">Employee</option>
                        <option value="manager">Manager</option>
                        <option value="accountant">Accountant</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
            </div>
        `;

        // Filter users based on current filters
        let filteredUsers = DataStore.employees;
        if (this.currentUserFilters.department !== 'all') {
            filteredUsers = filteredUsers.filter(e => e.dept === this.currentUserFilters.department);
        }
        if (this.currentUserFilters.role !== 'all') {
            filteredUsers = filteredUsers.filter(e => e.role === this.currentUserFilters.role);
        }

        if (filteredUsers.length === 0) {
            html += `<div class="alert alert-info">No users match the selected filters!</div>`;
        } else {
            html += `
                <div class="table-responsive">
                    <table class="table table-striped table-hover">
                        <thead class="table-dark">
                            <tr>
                                <th>Name</th>
                                <th>Department</th>
                                <th>Role</th>
                                <th>Salary</th>
                                <th>Join Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            filteredUsers.forEach(emp => {
                const roleColor = emp.role === "admin" ? "danger" : emp.role === "manager" ? "warning" : emp.role === "accountant" ? "info" : "success";
                html += `
                    <tr>
                        <td><strong>${emp.name}</strong></td>
                        <td><span class="badge bg-secondary">${emp.dept}</span></td>
                        <td><span class="badge bg-${roleColor}">${emp.role}</span></td>
                        <td>Rs. ${emp.salary.toLocaleString()}</td>
                        <td>${emp.joinDate}</td>
                        <td>
                            <div class="btn-group" role="group">
                                <button onclick="AdminModule.editUser(${emp.id})" class="btn btn-outline-primary btn-sm">
                                    <i class="bi bi-pencil"></i> Edit
                                </button>
                                <button onclick="AdminModule.deleteUser(${emp.id})" class="btn btn-outline-danger btn-sm">
                                    <i class="bi bi-trash"></i> Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            });

            html += `</tbody></table></div>`;
        }

        document.getElementById("content").innerHTML = html;

        // Set filter values
        document.getElementById("userDeptFilter").value = this.currentUserFilters.department;
        document.getElementById("userRoleFilter").value = this.currentUserFilters.role;
    },

    applyUserFilters() {
        this.currentUserFilters.department = document.getElementById("userDeptFilter").value;
        this.currentUserFilters.role = document.getElementById("userRoleFilter").value;
        this.showUsers();
    },

    showAddUserForm() {
        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Add New User</h2>
            </div>
            <div class="card">
                <div class="card-body">
                    <form onsubmit="AdminModule.addUser(event)">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <label for="newUserName" class="form-label">Name</label>
                                <input type="text" id="newUserName" class="form-control" required>
                            </div>
                            <div class="col-md-6">
                                <label for="userEmail" class="form-label">Email</label>
                                <input type="email" id="userEmail" class="form-control" required>
                            </div>
                            <div class="col-md-6">
                                <label for="userPassword" class="form-label">Password</label>
                                <input type="password" id="userPassword" class="form-control" required minlength="6">
                            </div>
                            <div class="col-md-6">
                                <label for="userDept" class="form-label">Department</label>
                                <select id="userDept" class="form-select" required>
                                    <option value="">-- Select Department --</option>
        `;

        DataStore.departments.forEach(dept => {
            html += `<option value="${dept.name}">${dept.name}</option>`;
        });

        html += `
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label for="userRole" class="form-label">Role</label>
                                <select id="userRole" class="form-select" required>
                                    <option value="employee">Employee</option>
                                    <option value="manager">Manager</option>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label for="userSalary" class="form-label">Salary (Rs.)</label>
                                <input type="number" id="userSalary" class="form-control" min="0" step="0.01" required>
                            </div>
                            <div class="col-md-6">
                                <label for="userJoinDate" class="form-label">Join Date</label>
                                <input type="date" id="userJoinDate" class="form-control" required>
                            </div>
                            <div class="col-12">
                                <button type="submit" class="btn btn-primary">
                                    <i class="bi bi-person-plus"></i> Add User
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.getElementById("content").innerHTML = html;
    },

    addUser(e) {
        e.preventDefault();

        const name = document.getElementById("newUserName").value.trim();
        const email = document.getElementById("userEmail").value.trim();
        const password = document.getElementById("userPassword").value.trim();
        const dept = document.getElementById("userDept").value.trim();
        const role = document.getElementById("userRole").value.trim();
        const salary = document.getElementById("userSalary").value.trim();
        const joinDate = document.getElementById("userJoinDate").value;

        const nameRegex = /^[A-Za-z ]{3,30}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const passwordRegex = /^.{6,}$/;
        const deptRegex = /^[A-Za-z ]{2,30}$/;
        const roleRegex = /^[A-Za-z ]{2,30}$/;
        const salaryRegex = /^\d+(\.\d{1,2})?$/;

        if (!nameRegex.test(name)) {
            alert("Invalid Name (Only letters, 3-30 characters)");
            return;
        }

        if (!emailRegex.test(email)) {
            alert("Invalid Email");
            return;
        }

        if (!passwordRegex.test(password)) {
            alert("Password must be at least 6 characters");
            return;
        }

        if (!deptRegex.test(dept)) {
            alert("Invalid Department");
            return;
        }

        if (!roleRegex.test(role)) {
            alert("Invalid Role");
            return;
        }

        if (!salaryRegex.test(salary) || parseFloat(salary) <= 0) {
            alert("Invalid Salary");
            return;
        }

        if (!joinDate) {
            alert("Please select joining date");
            return;
        }

        const newUser = {
            name,
            email,
            password,
            dept,
            role,
            salary: parseFloat(salary),
            joinDate
        };

        DataStore.addEmployee(newUser);
        this.showUsers();

        alert("User added successfully!");
    },
    editUser(userId) {
        const user = DataStore.getEmployee(userId);
        if (!user) return;

        const newSalary = prompt(`Edit salary for ${user.name}:\n\nCurrent: Rs. ${user.salary}`, user.salary);
        if (newSalary && !isNaN(newSalary)) {
            DataStore.updateEmployee(userId, { salary: parseFloat(newSalary) });
            this.showUsers();
        }
    },

    deleteUser(userId) {
        if (confirm("Are you sure you want to delete this user?")) {
            DataStore.deleteEmployee(userId);
            this.showUsers();
        }
    },

    showDepartments() {
        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Department Management</h2>
                <button onclick="AdminModule.showAddDepartmentForm()" class="btn btn-primary">
                    <i class="bi bi-building"></i> Add Department
                </button>
            </div>
        `;

        if (DataStore.departments.length === 0) {
            html += `<div class="alert alert-info">No departments yet!</div>`;
        } else {
            html += `<div class="row g-3">`;

            DataStore.departments.forEach(dept => {
                const deptEmps = DataStore.getEmployeesByDept(dept.name).length;

                html += `
                    <div class="col-md-6 col-lg-4">
                        <div class="card h-100">
                            <div class="card-body text-center">
                                <h5 class="card-title">${dept.name}</h5>
                                <p class="card-text">Members: <strong>${deptEmps}</strong></p>
                                <button onclick="AdminModule.deleteDepartment(${dept.id})" class="btn btn-outline-danger btn-sm">
                                    <i class="bi bi-trash"></i> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            });

            html += `</div>`;
        }

        document.getElementById("content").innerHTML = html;
    },

    showAddDepartmentForm() {
        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Add New Department</h2>
            </div>
            <div class="card">
                <div class="card-body">
                    <form onsubmit="AdminModule.addDepartment(event)">
                        <div class="row g-3">
                            <div class="col-12">
                                <label for="deptName" class="form-label">Department Name</label>
                                <input type="text" id="deptName" class="form-control" required>
                            </div>
                            <div class="col-12">
                                <button type="submit" class="btn btn-primary">
                                    <i class="bi bi-building"></i> Add Department
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.getElementById("content").innerHTML = html;
    },

    addDepartment(e) {
        e.preventDefault();
        const newDept = {
            name: document.getElementById("deptName").value
        };

        DataStore.addDepartment(newDept);
        this.showDepartments();
        alert("Department added successfully!");
    },

    deleteDepartment(deptId) {
        if (confirm("Delete this department? (Employees will not be removed)")) {
            DataStore.deleteDepartment(deptId);
            this.showDepartments();
        }
    },

    showAllTasks() {
        let html = `<div class="d-flex justify-content-between align-items-center mb-4"><h2 class="h4 mb-0">All System Tasks</h2></div>`;

        // Add filter controls
        const uniqueDepts = [...new Set(DataStore.employees.map(e => e.dept))].sort();
        const employees = DataStore.employees.filter(e => e.role === "employee");
        const managers = DataStore.getManagers();
        html += `
            <div class="row g-3 mb-4 p-3 bg-light rounded border">
                <div class="col-md-3">
                    <label for="taskStatusFilter" class="form-label fw-semibold">Status</label>
                    <select id="taskStatusFilter" class="form-select" onchange="AdminModule.applyTaskFilters()">
                        <option value="all">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>
                <div class="col-md-3">
                    <label for="taskPriorityFilter" class="form-label fw-semibold">Priority</label>
                    <select id="taskPriorityFilter" class="form-select" onchange="AdminModule.applyTaskFilters()">
                        <option value="all">All Priority</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>
                <div class="col-md-3">
                    <label for="taskDeptFilter" class="form-label fw-semibold">Department</label>
                    <select id="taskDeptFilter" class="form-select" onchange="AdminModule.applyTaskFilters()">
                        <option value="all">All Departments</option>
        `;
        uniqueDepts.forEach(dept => {
            html += `<option value="${dept}">${dept}</option>`;
        });
        html += `
                    </select>
                </div>
                <div class="col-md-3">
                    <label for="taskManagerFilter" class="form-label fw-semibold">Assigned By Manager</label>
                    <select id="taskManagerFilter" class="form-select" onchange="AdminModule.applyTaskFilters()">
                        <option value="all">All Managers</option>
        `;
        managers.forEach(manager => {
            html += `<option value="${manager.id}">${manager.name} (${manager.dept})</option>`;
        });
        html += `
                    </select>
                </div>
            </div>
        `;

        // Filter tasks based on current filters
        let filteredTasks = DataStore.tasks;
        if (this.currentTaskFilters.status !== 'all') {
            filteredTasks = filteredTasks.filter(t => t.status === this.currentTaskFilters.status);
        }
        if (this.currentTaskFilters.priority !== 'all') {
            filteredTasks = filteredTasks.filter(t => t.priority === this.currentTaskFilters.priority);
        }
        if (this.currentTaskFilters.department !== 'all') {
            filteredTasks = filteredTasks.filter(t => {
                const emp = DataStore.getEmployee(t.assignedTo);
                return emp && emp.dept === this.currentTaskFilters.department;
            });
        }
        if (this.currentTaskFilters.manager !== 'all') {
            filteredTasks = filteredTasks.filter(t => t.assignedBy == this.currentTaskFilters.manager);
        }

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
                            <p class="card-text"><strong>Assigned by:</strong> ${DataStore.getEmployee(t.assignedBy)?.name || "Unknown"} (${DataStore.getEmployee(t.assignedBy)?.dept || "Unknown"})</p>
                            <p class="card-text"><strong>Department:</strong> ${emp?.dept || "Unknown"}</p>
                            <p class="card-text"><strong>Status:</strong> <span class="badge bg-${statusColor}">${t.status}</span></p>
                            <p class="card-text"><strong>Due Date:</strong> ${t.dueDate}</p>
                            <p class="card-text"><strong>TAT:</strong> ${Helpers.getTurnaroundTime(t.dueDate)}</p>
                        </div>
                    </div>
                `;
            });
        }

        document.getElementById("content").innerHTML = html;

        // Set filter values
        document.getElementById("taskStatusFilter").value = this.currentTaskFilters.status;
        document.getElementById("taskPriorityFilter").value = this.currentTaskFilters.priority;
        document.getElementById("taskDeptFilter").value = this.currentTaskFilters.department;
        document.getElementById("taskManagerFilter").value = this.currentTaskFilters.manager;
    },

    applyTaskFilters() {
        this.currentTaskFilters.status = document.getElementById("taskStatusFilter").value;
        this.currentTaskFilters.priority = document.getElementById("taskPriorityFilter").value;
        this.currentTaskFilters.department = document.getElementById("taskDeptFilter").value;
        this.currentTaskFilters.manager = document.getElementById("taskManagerFilter").value;
        this.showAllTasks();
    },

    showSystemAnalytics() {
        const totalEmps = DataStore.employees.length;
        const totalTasks = DataStore.tasks.length;
        const completedTasks = DataStore.tasks.filter(t => t.status === "Completed").length;
        const totalExpenses = DataStore.getTotalExpenses();
        const totalPayroll = DataStore.getTotalPayroll();

        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>System Analytics Dashboard</h2>
            </div>
            <div class="row g-4">
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-body text-center">
                            <h3 class="card-title">Total Employees</h3>
                            <p class="display-4 text-primary">${totalEmps}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-body text-center">
                            <h3 class="card-title">Total Tasks</h3>
                            <p class="display-4 text-info">${totalTasks}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-body text-center">
                            <h3 class="card-title">Completed Tasks</h3>
                            <p class="display-4 text-success">${completedTasks}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-body text-center">
                            <h3 class="card-title">Total Expenses</h3>
                            <p class="display-4 text-danger">Rs. ${totalExpenses.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100">
                        <div class="card-body text-center">
                            <h3 class="card-title">Total Payroll</h3>
                            <p class="display-4 text-warning">Rs. ${totalPayroll.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div class="col-12">
                    <div class="card">
                        <div class="card-body text-center">
                            <h3 class="card-title">System Productivity</h3>
                            <p class="display-4 text-secondary">${totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById("content").innerHTML = html;
    }
};

function adminDashboard() { AdminModule.showDashboard(); }
function showUsers() { AdminModule.showUsers(); }
function showAddUser() { AdminModule.showAddUserForm(); }
function addNewUser(e) { AdminModule.addUser(e); }
function editUser(userId) { AdminModule.editUser(userId); }
function deleteUser(userId) { AdminModule.deleteUser(userId); }
function showDepartments() { AdminModule.showDepartments(); }
function showAddDepartment() { AdminModule.showAddDepartmentForm(); }
function addNewDepartment(e) { AdminModule.addDepartment(e); }
function deleteDepartment(deptId) { AdminModule.deleteDepartment(deptId); }
function showAllTasks() { AdminModule.showAllTasks(); }
function showSystemAnalytics() { AdminModule.showSystemAnalytics(); }
