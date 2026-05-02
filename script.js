// ===================== STATE MANAGEMENT =====================
let currentRole = null;
let currentUser = null;

// Initialize data from localStorage
let employees = JSON.parse(localStorage.getItem("employees")) || [
    { id: 1, name: "John Doe", dept: "Engineering", role: "employee", salary: 50000, joinDate: "2023-01-15" },
    { id: 2, name: "Jane Smith", dept: "Engineering", role: "employee", salary: 52000, joinDate: "2023-02-20" },
    { id: 3, name: "Mike Johnson", dept: "Sales", role: "manager", salary: 70000, joinDate: "2022-06-10" }
];

let tasks = JSON.parse(localStorage.getItem("tasks")) || [
    { id: 1, name: "Design Homepage", status: "Pending", assignedTo: 1, dueDate: "2026-04-15", priority: "High" },
    { id: 2, name: "Database Setup", status: "In Progress", assignedTo: 2, dueDate: "2026-04-20", priority: "High" },
    { id: 3, name: "API Development", status: "Completed", assignedTo: 1, dueDate: "2026-03-25", priority: "Medium" }
];

let expenses = JSON.parse(localStorage.getItem("expenses")) || [
    { id: 1, date: "2026-03-20", category: "Office Supplies", amount: 150, description: "Printer paper and pens" },
    { id: 2, date: "2026-03-21", category: "Travel", amount: 500, description: "Client meeting travel" }
];

let payroll = JSON.parse(localStorage.getItem("payroll")) || [
    { id: 1, empId: 1, month: "March", salary: 50000, deductions: 5000, net: 45000 },
    { id: 2, empId: 2, month: "March", salary: 52000, deductions: 5200, net: 46800 }
];

let departments = JSON.parse(localStorage.getItem("departments")) || [
    { id: 1, name: "Engineering" },
    { id: 2, name: "Sales" },
    { id: 3, name: "HR" }
];

function saveData() {
    localStorage.setItem("employees", JSON.stringify(employees));
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("expenses", JSON.stringify(expenses));
    localStorage.setItem("payroll", JSON.stringify(payroll));
    localStorage.setItem("departments", JSON.stringify(departments));
}

// ===================== AUTHENTICATION =====================
function login() {
    const role = document.getElementById("role").value;

    if (!role) {
        alert("Please select a role!");
        return;
    }

    // Simulate user selection based on role
    if (role === "employee") {
        currentUser = employees.find(e => e.role === "employee");
    } else if (role === "manager") {
        currentUser = employees.find(e => e.role === "manager");
    } else if (role === "accountant") {
        currentUser = { id: 4, name: "Sarah Finance", dept: "Finance", role: "accountant" };
    } else if (role === "admin") {
        currentUser = { id: 5, name: "Admin User", dept: "Admin", role: "admin" };
    }

    currentRole = role;
    localStorage.setItem("currentRole", role);
    localStorage.setItem("currentUser", JSON.stringify(currentUser));

    document.getElementById("login").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");

    loadDashboard(role);
}

function logout() {
    currentRole = null;
    currentUser = null;
    localStorage.removeItem("currentRole");
    localStorage.removeItem("currentUser");
    location.reload();
}

// ===================== DASHBOARD LOADER =====================
function loadDashboard(role) {
    const roleEmoji = { employee: "👤", manager: "👨‍💼", accountant: "💰", admin: "🏢" };
    const roleNames = { employee: "Employee", manager: "Manager", accountant: "Accountant", admin: "Admin" };

    document.getElementById("roleDisplay").innerHTML = `${roleEmoji[role]} ${roleNames[role]}`;
    document.getElementById("userName").innerHTML = `Welcome, ${currentUser.name}`;

    // Load sidebar
    loadSidebar(role);

    // Load content
    if (role === "employee") employeeUI();
    else if (role === "manager") managerDashboard();
    else if (role === "accountant") accountantDashboard();
    else if (role === "admin") adminDashboard();
}

function loadSidebar(role) {
    let sidebarHTML = "";

    const menus = {
        employee: [
            { text: "📋 My Tasks", onclick: "employeeUI()" },
            { text: "📊 Performance", onclick: "showEmployeePerformance()" },
            { text: "⏰ Deadlines", onclick: "showDeadlines()" },
            { text: "📈 Analytics", onclick: "showEmployeeAnalytics()" }
        ],
        manager: [
            { text: "📋 All Tasks", onclick: "managerDashboard()" },
            { text: "➕ Create Task", onclick: "showCreateTask()" },
            { text: "👥 Team Members", onclick: "showTeamMembers()" },
            { text: "📊 Team Analytics", onclick: "showTeamAnalytics()" }
        ],
        accountant: [
            { text: "💰 Expenses", onclick: "showExpenses()" },
            { text: "💵 Payroll", onclick: "showPayroll()" },
            { text: "📊 Financial Reports", onclick: "showFinancialReports()" },
            { text: "📈 Financial Analytics", onclick: "showFinancialAnalytics()" }
        ],
        admin: [
            { text: "👥 Users", onclick: "showUsers()" },
            { text: "🏢 Departments", onclick: "showDepartments()" },
            { text: "📋 All Tasks", onclick: "showAllTasks()" },
            { text: "📊 System Analytics", onclick: "showSystemAnalytics()" }
        ]
    };

    const menu = menus[role] || [];
    menu.forEach(item => {
        sidebarHTML += `<button class="sidebar-btn" onclick="${item.onclick}">${item.text}</button>`;
    });

    document.getElementById("sidebar").innerHTML = sidebarHTML;
}

// ===================== EMPLOYEE FUNCTIONALITIES =====================
function employeeUI() {
    const empTasks = tasks.filter(t => t.assignedTo === currentUser.id);
    let html = `<div class="section-header"><h2>📋 My Tasks</h2></div>`;

    if (empTasks.length === 0) {
        html += `<div class="info-card">No tasks assigned yet!</div>`;
    } else {
        empTasks.forEach((t, i) => {
            const statusColor = t.status === "Completed" ? "completed" : t.status === "In Progress" ? "inprogress" : "pending";
            html += `
                <div class="task-card ${statusColor}">
                    <div class="task-header">
                        <h3>${t.name}</h3>
                        <span class="priority ${t.priority.toLowerCase()}">${t.priority}</span>
                    </div>
                    <p><strong>Status:</strong> ${t.status}</p>
                    <p><strong>Due Date:</strong> ${t.dueDate}</p>
                    <div class="task-actions">
                        <button onclick="updateEmployeeStatus(${t.id}, '${t.status}')" class="update-status-btn">Update Status</button>
                    </div>
                </div>
            `;
        });
    }

    document.getElementById("content").innerHTML = html;
}

function updateEmployeeStatus(taskId, currentStatus) {
    const statuses = ["Pending", "In Progress", "Completed"];
    const index = statuses.indexOf(currentStatus);
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = statuses[(index + 1) % statuses.length];
        saveData();
        employeeUI();
    }
}

function showEmployeePerformance() {
    const empTasks = tasks.filter(t => t.assignedTo === currentUser.id);
    const completed = empTasks.filter(t => t.status === "Completed").length;
    const inProgress = empTasks.filter(t => t.status === "In Progress").length;
    const pending = empTasks.filter(t => t.status === "Pending").length;
    const productivityScore = Math.round((completed / empTasks.length) * 100) || 0;

    let html = `
        <div class="section-header"><h2>📊 My Performance</h2></div>
        <div class="stats-grid">
            <div class="stat-card">
                <h3>Total Tasks</h3>
                <p class="stat-number">${empTasks.length}</p>
            </div>
            <div class="stat-card">
                <h3>Completed</h3>
                <p class="stat-number completed-text">${completed}</p>
            </div>
            <div class="stat-card">
                <h3>In Progress</h3>
                <p class="stat-number inprogress-text">${inProgress}</p>
            </div>
            <div class="stat-card">
                <h3>Pending</h3>
                <p class="stat-number pending-text">${pending}</p>
            </div>
            <div class="stat-card full-width">
                <h3>Productivity Score</h3>
                <p class="stat-number">${productivityScore}%</p>
            </div>
        </div>
    `;

    document.getElementById("content").innerHTML = html;
}

function showDeadlines() {
    const empTasks = tasks.filter(t => t.assignedTo === currentUser.id);
    const sorted = [...empTasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    let html = `<div class="section-header"><h2>⏰ My Deadlines</h2></div>`;

    if (sorted.length === 0) {
        html += `<div class="info-card">No deadlines!</div>`;
    } else {
        sorted.forEach(t => {
            const dueDate = new Date(t.dueDate);
            const today = new Date();
            const daysDiff = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
            const urgency = daysDiff <= 3 ? "urgent" : daysDiff <= 7 ? "soon" : "normal";

            html += `
                <div class="deadline-card ${urgency}">
                    <h3>${t.name}</h3>
                    <p><strong>Due:</strong> ${t.dueDate}</p>
                    <p><strong>Status:</strong> ${t.status}</p>
                    <span class="days-left">${daysDiff > 0 ? daysDiff + " days left" : "Overdue"}</span>
                </div>
            `;
        });
    }

    document.getElementById("content").innerHTML = html;
}

function showEmployeeAnalytics() {
    const empTasks = tasks.filter(t => t.assignedTo === currentUser.id);
    const completed = empTasks.filter(t => t.status === "Completed").length;
    const avgDaysToComplete = Math.round(Math.random() * 10) + 2;

    let html = `
        <div class="section-header"><h2>📈 My Analytics</h2></div>
        <div class="stats-grid">
            <div class="stat-card">
                <h3>Tasks Completed This Month</h3>
                <p class="stat-number">${completed}</p>
            </div>
            <div class="stat-card">
                <h3>Average Days to Complete</h3>
                <p class="stat-number">${avgDaysToComplete}</p>
            </div>
            <div class="stat-card">
                <h3>Task Completion Rate</h3>
                <p class="stat-number">${completed > 0 ? Math.round((completed / empTasks.length) * 100) : 0}%</p>
            </div>
        </div>
    `;

    document.getElementById("content").innerHTML = html;
}

// ===================== MANAGER FUNCTIONALITIES =====================
function managerDashboard() {
    const deptTasks = tasks.filter(t => {
        const emp = employees.find(e => e.id === t.assignedTo);
        return emp && emp.dept === currentUser.dept;
    });

    let html = `<div class="section-header"><h2>📋 Team Tasks</h2></div>`;

    if (deptTasks.length === 0) {
        html += `<div class="info-card">No tasks in your department!</div>`;
    } else {
        deptTasks.forEach(t => {
            const emp = employees.find(e => e.id === t.assignedTo);
            const statusColor = t.status === "Completed" ? "completed" : t.status === "In Progress" ? "inprogress" : "pending";

            html += `
                <div class="task-card ${statusColor}">
                    <div class="task-header">
                        <h3>${t.name}</h3>
                        <span class="priority ${t.priority.toLowerCase()}">${t.priority}</span>
                    </div>
                    <p><strong>Assigned to:</strong> ${emp?.name || "Unknown"}</p>
                    <p><strong>Status:</strong> ${t.status}</p>
                    <p><strong>Due Date:</strong> ${t.dueDate}</p>
                    <div class="task-actions">
                        <button onclick="editTask(${t.id})" class="edit-btn">Edit</button>
                        <button onclick="deleteTask(${t.id})" class="delete-btn">Delete</button>
                    </div>
                </div>
            `;
        });
    }

    document.getElementById("content").innerHTML = html;
}

function showCreateTask() {
    const deptEmps = employees.filter(e => e.dept === currentUser.dept && e.role === "employee");

    let html = `
        <div class="section-header"><h2>➕ Create New Task</h2></div>
        <form class="form-container" onsubmit="createNewTask(event)">
            <div class="form-group">
                <label>Task Name:</label>
                <input type="text" id="taskName" required>
            </div>
            <div class="form-group">
                <label>Assign to Employee:</label>
                <select id="assignTo" required>
                    <option value="">-- Select Employee --</option>
    `;

    deptEmps.forEach(emp => {
        html += `<option value="${emp.id}">${emp.name}</option>`;
    });

    html += `
                </select>
            </div>
            <div class="form-group">
                <label>Due Date:</label>
                <input type="date" id="dueDate" required>
            </div>
            <div class="form-group">
                <label>Priority:</label>
                <select id="priority" required>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                </select>
            </div>
            <button type="submit" class="primary-btn">Create Task</button>
        </form>
    `;

    document.getElementById("content").innerHTML = html;
}

function createNewTask(e) {
    e.preventDefault();
    const newTask = {
        id: Math.max(...tasks.map(t => t.id), 0) + 1,
        name: document.getElementById("taskName").value,
        status: "Pending",
        assignedTo: parseInt(document.getElementById("assignTo").value),
        dueDate: document.getElementById("dueDate").value,
        priority: document.getElementById("priority").value
    };

    tasks.push(newTask);
    saveData();
    managerDashboard();
    alert("Task created successfully!");
}

function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const newStatus = prompt(`Update status for "${task.name}":\n\nCurrent: ${task.status}\n\nEnter: Pending, In Progress, or Completed`);
    if (newStatus && ["Pending", "In Progress", "Completed"].includes(newStatus)) {
        task.status = newStatus;
        saveData();
        managerDashboard();
    }
}

function deleteTask(taskId) {
    if (confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveData();
        managerDashboard();
    }
}

function showTeamMembers() {
    const deptEmps = employees.filter(e => e.dept === currentUser.dept);

    let html = `<div class="section-header"><h2>👥 Team Members</h2></div>
    <div class="team-grid">
    `;

    deptEmps.forEach(emp => {
        const empTasks = tasks.filter(t => t.assignedTo === emp.id);
        const completed = empTasks.filter(t => t.status === "Completed").length;

        html += `
            <div class="team-member-card">
                <h3>${emp.name}</h3>
                <p><strong>ID:</strong> ${emp.id}</p>
                <p><strong>Department:</strong> ${emp.dept}</p>
                <p><strong>Join Date:</strong> ${emp.joinDate}</p>
                <p><strong>Tasks Assigned:</strong> ${empTasks.length}</p>
                <p><strong>Tasks Completed:</strong> ${completed}</p>
            </div>
        `;
    });

    html += `</div>`;
    document.getElementById("content").innerHTML = html;
}

function showTeamAnalytics() {
    const deptEmps = employees.filter(e => e.dept === currentUser.dept);
    const deptTasks = tasks.filter(t => {
        const emp = employees.find(e => e.id === t.assignedTo);
        return emp && emp.dept === currentUser.dept;
    });

    const completed = deptTasks.filter(t => t.status === "Completed").length;
    const inProgress = deptTasks.filter(t => t.status === "In Progress").length;
    const pending = deptTasks.filter(t => t.status === "Pending").length;

    let html = `
        <div class="section-header"><h2>📊 Team Analytics</h2></div>
        <div class="stats-grid">
            <div class="stat-card">
                <h3>Team Members</h3>
                <p class="stat-number">${deptEmps.length}</p>
            </div>
            <div class="stat-card">
                <h3>Total Tasks</h3>
                <p class="stat-number">${deptTasks.length}</p>
            </div>
            <div class="stat-card">
                <h3>Completed</h3>
                <p class="stat-number completed-text">${completed}</p>
            </div>
            <div class="stat-card">
                <h3>In Progress</h3>
                <p class="stat-number inprogress-text">${inProgress}</p>
            </div>
            <div class="stat-card">
                <h3>Pending</h3>
                <p class="stat-number pending-text">${pending}</p>
            </div>
            <div class="stat-card full-width">
                <h3>Team Productivity</h3>
                <p class="stat-number">${deptTasks.length > 0 ? Math.round((completed / deptTasks.length) * 100) : 0}%</p>
            </div>
        </div>
    `;

    document.getElementById("content").innerHTML = html;
}

// ===================== ACCOUNTANT FUNCTIONALITIES =====================
function accountantDashboard() {
    showExpenses();
}

function showExpenses() {
    let html = `
        <div class="section-header">
            <h2>💰 Expenses Management</h2>
            <button onclick="showAddExpense()" class="primary-btn">+ Add Expense</button>
        </div>
    `;

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    html += `
        <div class="summary-card">
            <h3>Total Expenses</h3>
            <p class="summary-value">$${totalExpenses.toLocaleString()}</p>
        </div>

        <table class="data-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Description</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    expenses.forEach(exp => {
        html += `
            <tr>
                <td>${exp.date}</td>
                <td>${exp.category}</td>
                <td>$${exp.amount}</td>
                <td>${exp.description}</td>
                <td>
                    <button onclick="deleteExpense(${exp.id})" class="delete-btn">Delete</button>
                </td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    document.getElementById("content").innerHTML = html;
}

function showAddExpense() {
    let html = `
        <div class="section-header"><h2>➕ Add New Expense</h2></div>
        <form class="form-container" onsubmit="addNewExpense(event)">
            <div class="form-group">
                <label>Date:</label>
                <input type="date" id="expDate" required>
            </div>
            <div class="form-group">
                <label>Category:</label>
                <select id="expCategory" required>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Travel">Travel</option>
                    <option value="Equipment">Equipment</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Other">Other</option>
                </select>
            </div>
            <div class="form-group">
                <label>Amount ($):</label>
                <input type="number" id="expAmount" min="0" step="0.01" required>
            </div>
            <div class="form-group">
                <label>Description:</label>
                <textarea id="expDescription" required></textarea>
            </div>
            <button type="submit" class="primary-btn">Add Expense</button>
        </form>
    `;

    document.getElementById("content").innerHTML = html;
}

function addNewExpense(e) {
    e.preventDefault();
    const newExpense = {
        id: Math.max(...expenses.map(e => e.id), 0) + 1,
        date: document.getElementById("expDate").value,
        category: document.getElementById("expCategory").value,
        amount: parseFloat(document.getElementById("expAmount").value),
        description: document.getElementById("expDescription").value
    };

    expenses.push(newExpense);
    saveData();
    showExpenses();
    alert("Expense added successfully!");
}

function deleteExpense(expId) {
    if (confirm("Delete this expense?")) {
        expenses = expenses.filter(e => e.id !== expId);
        saveData();
        showExpenses();
    }
}

function showPayroll() {
    let html = `
        <div class="section-header">
            <h2>💵 Payroll Management</h2>
            <button onclick="showAddPayroll()" class="primary-btn">+ Add Payroll</button>
        </div>
    `;

    if (payroll.length === 0) {
        html += `<div class="info-card">No payroll records yet!</div>`;
    } else {
        html += `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Employee</th>
                        <th>Month</th>
                        <th>Salary</th>
                        <th>Deductions</th>
                        <th>Net Pay</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;

        payroll.forEach(p => {
            const emp = employees.find(e => e.id === p.empId);
            html += `
                <tr>
                    <td>${emp?.name || "Unknown"}</td>
                    <td>${p.month}</td>
                    <td>$${p.salary.toLocaleString()}</td>
                    <td>$${p.deductions.toLocaleString()}</td>
                    <td><strong>$${p.net.toLocaleString()}</strong></td>
                    <td>
                        <button onclick="deletePayroll(${p.id})" class="delete-btn">Delete</button>
                    </td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
    }

    document.getElementById("content").innerHTML = html;
}

function showAddPayroll() {
    let html = `
        <div class="section-header"><h2>➕ Add Payroll Record</h2></div>
        <form class="form-container" onsubmit="addNewPayroll(event)">
            <div class="form-group">
                <label>Employee:</label>
                <select id="payEmp" required>
                    <option value="">-- Select Employee --</option>
    `;

    employees.filter(e => e.role === "employee").forEach(emp => {
        html += `<option value="${emp.id}">${emp.name}</option>`;
    });

    html += `
                </select>
            </div>
            <div class="form-group">
                <label>Month:</label>
                <input type="month" id="payMonth" required>
            </div>
            <div class="form-group">
                <label>Salary ($):</label>
                <input type="number" id="paySalary" min="0" step="0.01" required>
            </div>
            <div class="form-group">
                <label>Deductions ($):</label>
                <input type="number" id="payDeductions" min="0" step="0.01" required>
            </div>
            <button type="submit" class="primary-btn">Add Payroll</button>
        </form>
    `;

    document.getElementById("content").innerHTML = html;
}

function addNewPayroll(e) {
    e.preventDefault();
    const salary = parseFloat(document.getElementById("paySalary").value);
    const deductions = parseFloat(document.getElementById("payDeductions").value);
    const month = document.getElementById("payMonth").value.split('-').length === 2
        ? new Date(document.getElementById("payMonth").value + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })
        : document.getElementById("payMonth").value;

    const newPayroll = {
        id: Math.max(...payroll.map(p => p.id), 0) + 1,
        empId: parseInt(document.getElementById("payEmp").value),
        month: month,
        salary: salary,
        deductions: deductions,
        net: salary - deductions
    };

    payroll.push(newPayroll);
    saveData();
    showPayroll();
    alert("Payroll added successfully!");
}

function deletePayroll(payId) {
    if (confirm("Delete this payroll record?")) {
        payroll = payroll.filter(p => p.id !== payId);
        saveData();
        showPayroll();
    }
}

function showFinancialReports() {
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalSalaries = payroll.reduce((sum, p) => sum + p.salary, 0);
    const totalNet = payroll.reduce((sum, p) => sum + p.net, 0);
    const totalDeductions = payroll.reduce((sum, p) => sum + p.deductions, 0);

    let html = `
        <div class="section-header"><h2>📊 Financial Reports</h2></div>
        <div class="reports-grid">
            <div class="report-card">
                <h3>Total Expenses</h3>
                <p class="report-value">$${totalExpenses.toLocaleString()}</p>
            </div>
            <div class="report-card">
                <h3>Total Salaries (Gross)</h3>
                <p class="report-value">$${totalSalaries.toLocaleString()}</p>
            </div>
            <div class="report-card">
                <h3>Total Deductions</h3>
                <p class="report-value">$${totalDeductions.toLocaleString()}</p>
            </div>
            <div class="report-card">
                <h3>Total Net Paid</h3>
                <p class="report-value">$${totalNet.toLocaleString()}</p>
            </div>
            <div class="report-card full-width">
                <h3>Expense Breakdown</h3>
    `;

    const categoryBreakdown = {};
    expenses.forEach(e => {
        categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
    });

    for (const [category, amount] of Object.entries(categoryBreakdown)) {
        html += `<p>${category}: $${amount.toLocaleString()}</p>`;
    }

    html += `</div></div>`;
    document.getElementById("content").innerHTML = html;
}

function showFinancialAnalytics() {
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const expensesByCategory = {};
    expenses.forEach(e => {
        expensesByCategory[e.category] = (expensesByCategory[e.category] || 0) + e.amount;
    });

    const totalSalaries = payroll.reduce((sum, p) => sum + p.salary, 0);
    const avgSalary = employees.filter(e => e.role === "employee").length > 0
        ? Math.round(totalSalaries / employees.filter(e => e.role === "employee").length)
        : 0;

    let html = `
        <div class="section-header"><h2>📈 Financial Analytics</h2></div>
        <div class="stats-grid">
            <div class="stat-card">
                <h3>Total Monthly Expenses</h3>
                <p class="stat-number">$${totalExpenses.toLocaleString()}</p>
            </div>
            <div class="stat-card">
                <h3>Total Payroll Cost</h3>
                <p class="stat-number">$${totalSalaries.toLocaleString()}</p>
            </div>
            <div class="stat-card">
                <h3>Average Employee Salary</h3>
                <p class="stat-number">$${avgSalary.toLocaleString()}</p>
            </div>
            <div class="stat-card">
                <h3>Top Expense Category</h3>
                <p class="stat-number">${Object.keys(expensesByCategory).length > 0 ? Object.keys(expensesByCategory).reduce((a, b) => expensesByCategory[a] > expensesByCategory[b] ? a : b) : "N/A"}</p>
            </div>
        </div>
    `;

    document.getElementById("content").innerHTML = html;
}

// ===================== ADMIN FUNCTIONALITIES =====================
function adminDashboard() {
    showSystemAnalytics();
}

function showUsers() {
    let html = `
        <div class="section-header">
            <h2>👥 User Management</h2>
            <button onclick="showAddUser()" class="primary-btn">+ Add User</button>
        </div>
    `;

    if (employees.length === 0) {
        html += `<div class="info-card">No users yet!</div>`;
    } else {
        html += `
            <table class="data-table">
                <thead>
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

        employees.forEach(emp => {
            html += `
                <tr>
                    <td>${emp.name}</td>
                    <td>${emp.dept}</td>
                    <td><span class="role-badge">${emp.role}</span></td>
                    <td>$${emp.salary.toLocaleString()}</td>
                    <td>${emp.joinDate}</td>
                    <td>
                        <button onclick="editUser(${emp.id})" class="edit-btn">Edit</button>
                        <button onclick="deleteUser(${emp.id})" class="delete-btn">Delete</button>
                    </td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
    }

    document.getElementById("content").innerHTML = html;
}

function showAddUser() {
    let html = `
        <div class="section-header"><h2>➕ Add New User</h2></div>
        <form class="form-container" onsubmit="addNewUser(event)">
            <div class="form-group">
                <label>Name:</label>
                <input type="text" id="userName" required>
            </div>
            <div class="form-group">
                <label>Department:</label>
                <select id="userDept" required>
                    <option value="">-- Select Department --</option>
    `;

    departments.forEach(dept => {
        html += `<option value="${dept.name}">${dept.name}</option>`;
    });

    html += `
                </select>
            </div>
            <div class="form-group">
                <label>Role:</label>
                <select id="userRole" required>
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                </select>
            </div>
            <div class="form-group">
                <label>Salary ($):</label>
                <input type="number" id="userSalary" min="0" step="0.01" required>
            </div>
            <div class="form-group">
                <label>Join Date:</label>
                <input type="date" id="userJoinDate" required>
            </div>
            <button type="submit" class="primary-btn">Add User</button>
        </form>
    `;

    document.getElementById("content").innerHTML = html;
}

function addNewUser(e) {
    e.preventDefault();
    const newUser = {
        id: Math.max(...employees.map(u => u.id), 0) + 1,
        name: document.getElementById("userName").value,
        dept: document.getElementById("userDept").value,
        role: document.getElementById("userRole").value,
        salary: parseFloat(document.getElementById("userSalary").value),
        joinDate: document.getElementById("userJoinDate").value
    };

    employees.push(newUser);
    saveData();
    showUsers();
    alert("User added successfully!");
}

function editUser(userId) {
    const user = employees.find(u => u.id === userId);
    if (!user) return;

    const newSalary = prompt(`Edit salary for ${user.name}:\n\nCurrent: $${user.salary}`, user.salary);
    if (newSalary && !isNaN(newSalary)) {
        user.salary = parseFloat(newSalary);
        saveData();
        showUsers();
    }
}

function deleteUser(userId) {
    if (confirm("Are you sure you want to delete this user?")) {
        employees = employees.filter(u => u.id !== userId);
        tasks = tasks.filter(t => t.assignedTo !== userId);
        saveData();
        showUsers();
    }
}

function showDepartments() {
    let html = `
        <div class="section-header">
            <h2>🏢 Department Management</h2>
            <button onclick="showAddDepartment()" class="primary-btn">+ Add Department</button>
        </div>
    `;

    if (departments.length === 0) {
        html += `<div class="info-card">No departments yet!</div>`;
    } else {
        html += `<div class="departments-grid">`;

        departments.forEach(dept => {
            const deptEmps = employees.filter(e => e.dept === dept.name).length;

            html += `
                <div class="department-card">
                    <h3>${dept.name}</h3>
                    <p><strong>Members:</strong> ${deptEmps}</p>
                    <button onclick="deleteDepartment(${dept.id})" class="delete-btn">Delete</button>
                </div>
            `;
        });

        html += `</div>`;
    }

    document.getElementById("content").innerHTML = html;
}

function showAddDepartment() {
    let html = `
        <div class="section-header"><h2>➕ Add New Department</h2></div>
        <form class="form-container" onsubmit="addNewDepartment(event)">
            <div class="form-group">
                <label>Department Name:</label>
                <input type="text" id="deptName" required>
            </div>
            <button type="submit" class="primary-btn">Add Department</button>
        </form>
    `;

    document.getElementById("content").innerHTML = html;
}

function addNewDepartment(e) {
    e.preventDefault();
    const newDept = {
        id: Math.max(...departments.map(d => d.id), 0) + 1,
        name: document.getElementById("deptName").value
    };

    departments.push(newDept);
    saveData();
    showDepartments();
    alert("Department added successfully!");
}

function deleteDepartment(deptId) {
    if (confirm("Delete this department? (Employees will not be removed)")) {
        departments = departments.filter(d => d.id !== deptId);
        saveData();
        showDepartments();
    }
}

function showAllTasks() {
    let html = `<div class="section-header"><h2>📋 All System Tasks</h2></div>`;

    if (tasks.length === 0) {
        html += `<div class="info-card">No tasks in system!</div>`;
    } else {
        tasks.forEach(t => {
            const emp = employees.find(e => e.id === t.assignedTo);
            const statusColor = t.status === "Completed" ? "completed" : t.status === "In Progress" ? "inprogress" : "pending";

            html += `
                <div class="task-card ${statusColor}">
                    <div class="task-header">
                        <h3>${t.name}</h3>
                        <span class="priority ${t.priority.toLowerCase()}">${t.priority}</span>
                    </div>
                    <p><strong>Assigned to:</strong> ${emp?.name || "Unknown"}</p>
                    <p><strong>Department:</strong> ${emp?.dept || "Unknown"}</p>
                    <p><strong>Status:</strong> ${t.status}</p>
                    <p><strong>Due Date:</strong> ${t.dueDate}</p>
                </div>
            `;
        });
    }

    document.getElementById("content").innerHTML = html;
}

/* ================= SYSTEM ANALYTICS ================= */
function showSystemAnalytics() {
    const totalEmps = employees.length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === "Completed").length;
    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || e), 0);
    const totalPayroll = payroll.reduce((sum, p) => sum + Number(p.salary || p), 0);

    let html = `
        <div class="section-header"><h2>📊 System Analytics Dashboard</h2></div>

        <div class="stats-grid">
            <div class="stat-card">
                <h3>Total Employees</h3>
                <p class="stat-number">${totalEmps}</p>
            </div>

            <div class="stat-card">
                <h3>Total Tasks</h3>
                <p class="stat-number">${totalTasks}</p>
            </div>

            <div class="stat-card">
                <h3>Completed Tasks</h3>
                <p class="stat-number completed-text">${completedTasks}</p>
            </div>

            <div class="stat-card">
                <h3>Total Expenses</h3>
                <p class="stat-number">₹${totalExpenses.toLocaleString()}</p>
            </div>

            <div class="stat-card">
                <h3>Total Payroll</h3>
                <p class="stat-number">₹${totalPayroll.toLocaleString()}</p>
            </div>

            <div class="stat-card full-width">
                <h3>System Productivity</h3>
                <p class="stat-number">
                    ${totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
                </p>
            </div>
        </div>
    `;

    document.getElementById("content").innerHTML = html;
}

/* ================= ACCOUNTANT ================= */
function accountantUI() {
    let content = `
        <h3>💰 Expense Management</h3>

        <input id="expense" type="number" placeholder="Enter Expense Amount">
        <button onclick="addExpense()">Add Expense</button>

        <div class="list">
    `;

    expenses.forEach((e, i) => {
        content += `
            <div class="card">
                ₹${Number(e.amount || e)}
                <button onclick="deleteExpense(${i})">Delete</button>
            </div>
        `;
    });

    content += `</div>`;

    document.getElementById("content").innerHTML = content;
}

function addExpense() {
    let val = document.getElementById("expense").value;

    if (!val) return alert("Enter amount");

    expenses.push({ amount: Number(val) });
    saveData();
    accountantUI();
}

function deleteExpense(i) {
    expenses.splice(i, 1);
    saveData();
    accountantUI();
}