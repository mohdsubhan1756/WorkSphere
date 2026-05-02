const AccountantModule = {
    currentExpenseFilters: {
        category: 'all',
        dateFrom: '',
        dateTo: ''
    },
    currentPayrollFilters: {
        month: 'all',
        employee: 'all'
    },

    showDashboard() {
        this.showExpenses();
    },

    showExpenses() {
        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Expenses Management</h2>
                <button onclick="AccountantModule.showAddExpenseForm()" class="btn btn-primary">
                    <i class="bi bi-plus-circle"></i> Add Expense
                </button>
            </div>
        `;

        // Add filter controls
        html += `
            <div class="row g-3 mb-4 p-3 bg-light rounded border">
                <div class="col-md-4">
                    <label for="expenseCategoryFilter" class="form-label fw-semibold">Category</label>
                    <select id="expenseCategoryFilter" class="form-select" onchange="AccountantModule.applyExpenseFilters()">
                        <option value="all">All Categories</option>
                        <option value="Office Supplies">Office Supplies</option>
                        <option value="Travel">Travel</option>
                        <option value="Equipment">Equipment</option>
                        <option value="Utilities">Utilities</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
                <div class="col-md-4">
                    <label for="expenseDateFrom" class="form-label fw-semibold">From Date</label>
                    <input type="date" id="expenseDateFrom" class="form-control" onchange="AccountantModule.applyExpenseFilters()">
                </div>
                <div class="col-md-4">
                    <label for="expenseDateTo" class="form-label fw-semibold">To Date</label>
                    <input type="date" id="expenseDateTo" class="form-control" onchange="AccountantModule.applyExpenseFilters()">
                </div>
            </div>
        `;

        // Filter expenses based on current filters
        let filteredExpenses = DataStore.expenses;
        if (this.currentExpenseFilters.category !== 'all') {
            filteredExpenses = filteredExpenses.filter(e => e.category === this.currentExpenseFilters.category);
        }
        if (this.currentExpenseFilters.dateFrom) {
            filteredExpenses = filteredExpenses.filter(e => e.date >= this.currentExpenseFilters.dateFrom);
        }
        if (this.currentExpenseFilters.dateTo) {
            filteredExpenses = filteredExpenses.filter(e => e.date <= this.currentExpenseFilters.dateTo);
        }

        const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

        html += `
            <div class="card mb-4">
                <div class="card-body">
                    <h5 class="card-title">Total Expenses (Filtered)</h5>
                    <p class="card-text display-6 text-primary">Rs. ${totalExpenses.toLocaleString()}</p>
                </div>
            </div>

            <div class="table-responsive">
                <table class="table table-striped table-hover">
                    <thead class="table-dark">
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

        filteredExpenses.forEach(exp => {
            html += `
                <tr>
                    <td>${exp.date}</td>
                    <td><span class="badge bg-secondary">${exp.category}</span></td>
                    <td><strong>Rs. ${exp.amount}</strong></td>
                    <td>${exp.description}</td>
                    <td>
                        <button onclick="AccountantModule.deleteExpense(${exp.id})" class="btn btn-danger btn-sm">
                            <i class="bi bi-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `;
        });

        html += `</tbody></table></div>`;
        document.getElementById("content").innerHTML = html;

        // Set filter values
        document.getElementById("expenseCategoryFilter").value = this.currentExpenseFilters.category;
        document.getElementById("expenseDateFrom").value = this.currentExpenseFilters.dateFrom;
        document.getElementById("expenseDateTo").value = this.currentExpenseFilters.dateTo;
    },

    applyExpenseFilters() {
        this.currentExpenseFilters.category = document.getElementById("expenseCategoryFilter").value;
        this.currentExpenseFilters.dateFrom = document.getElementById("expenseDateFrom").value;
        this.currentExpenseFilters.dateTo = document.getElementById("expenseDateTo").value;
        this.showExpenses();
    },

    showAddExpenseForm() {
        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Add New Expense</h2>
            </div>
            <div class="card">
                <div class="card-body">
                    <form onsubmit="AccountantModule.addExpense(event)">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <label for="expDate" class="form-label">Date</label>
                                <input type="date" id="expDate" class="form-control" required>
                            </div>
                            <div class="col-md-6">
                                <label for="expCategory" class="form-label">Category</label>
                                <select id="expCategory" class="form-select" required>
                                    <option value="Office Supplies">Office Supplies</option>
                                    <option value="Travel">Travel</option>
                                    <option value="Equipment">Equipment</option>
                                    <option value="Utilities">Utilities</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label for="expAmount" class="form-label">Amount (Rs)</label>
                                <input type="number" id="expAmount" class="form-control" min="0" step="0.01" required>
                            </div>
                            <div class="col-12">
                                <label for="expDescription" class="form-label">Description</label>
                                <textarea id="expDescription" class="form-control" required></textarea>
                            </div>
                            <div class="col-12">
                                <button type="submit" class="btn btn-primary">
                                    <i class="bi bi-plus-circle"></i> Add Expense
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.getElementById("content").innerHTML = html;
    },

    addExpense(e) {
        e.preventDefault();
        const newExpense = {
            date: document.getElementById("expDate").value,
            category: document.getElementById("expCategory").value,
            amount: parseFloat(document.getElementById("expAmount").value),
            description: document.getElementById("expDescription").value
        };

        DataStore.addExpense(newExpense);
        this.showExpenses();
        alert("Expense added successfully!");
    },

    deleteExpense(expId) {
        if (confirm("Delete this expense?")) {
            DataStore.deleteExpense(expId);
            this.showExpenses();
        }
    },

    showPayroll() {
        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Payroll Management</h2>
                <button onclick="AccountantModule.showAddPayrollForm()" class="btn btn-primary">
                    <i class="bi bi-plus-circle"></i> Add Payroll
                </button>
            </div>
        `;

        // Add filter controls
        const uniqueMonths = [...new Set(DataStore.payroll.map(p => p.month))].sort();
        const employees = DataStore.employees.filter(e => e.role === "employee");
        html += `
            <div class="row g-3 mb-4 p-3 bg-light rounded border">
                <div class="col-md-6">
                    <label for="payrollMonthFilter" class="form-label fw-semibold">Month</label>
                    <select id="payrollMonthFilter" class="form-select" onchange="AccountantModule.applyPayrollFilters()">
                        <option value="all">All Months</option>
        `;
        uniqueMonths.forEach(month => {
            html += `<option value="${month}">${month}</option>`;
        });
        html += `
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="payrollEmployeeFilter" class="form-label fw-semibold">Employee</label>
                    <select id="payrollEmployeeFilter" class="form-select" onchange="AccountantModule.applyPayrollFilters()">
                        <option value="all">All Employees</option>
        `;
        employees.forEach(emp => {
            html += `<option value="${emp.id}">${emp.name}</option>`;
        });
        html += `
                    </select>
                </div>
            </div>
        `;

        // Filter payroll based on current filters
        let filteredPayroll = DataStore.payroll;
        if (this.currentPayrollFilters.month !== 'all') {
            filteredPayroll = filteredPayroll.filter(p => p.month === this.currentPayrollFilters.month);
        }
        if (this.currentPayrollFilters.employee !== 'all') {
            filteredPayroll = filteredPayroll.filter(p => p.empId == this.currentPayrollFilters.employee);
        }

        if (filteredPayroll.length === 0) {
            html += `<div class="alert alert-info">No payroll records match the selected filters!</div>`;
        } else {
            html += `
                <div class="table-responsive">
                    <table class="table table-striped table-hover">
                        <thead class="table-dark">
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

            filteredPayroll.forEach(p => {
                const emp = DataStore.getEmployee(p.empId);
                html += `
                    <tr>
                        <td>${emp?.name || "Unknown"}</td>
                        <td><span class="badge bg-info">${p.month}</span></td>
                        <td>Rs. ${p.salary.toLocaleString()}</td>
                        <td class="text-danger">Rs. ${p.deductions.toLocaleString()}</td>
                        <td><strong class="text-success">Rs. ${p.net.toLocaleString()}</strong></td>
                        <td>
                            <button onclick="AccountantModule.deletePayroll(${p.id})" class="btn btn-danger btn-sm">
                                <i class="bi bi-trash"></i> Delete
                            </button>
                        </td>
                    </tr>
                `;
            });

            html += `</tbody></table></div>`;
        }

        document.getElementById("content").innerHTML = html;

        // Set filter values
        document.getElementById("payrollMonthFilter").value = this.currentPayrollFilters.month;
        document.getElementById("payrollEmployeeFilter").value = this.currentPayrollFilters.employee;
    },

    applyPayrollFilters() {
        this.currentPayrollFilters.month = document.getElementById("payrollMonthFilter").value;
        this.currentPayrollFilters.employee = document.getElementById("payrollEmployeeFilter").value;
        this.showPayroll();
    },

    showAddPayrollForm() {
        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Add Payroll Record</h2>
            </div>
            <div class="card">
                <div class="card-body">
                    <form onsubmit="AccountantModule.addPayroll(event)">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <label for="payEmp" class="form-label">Employee</label>
                                <select id="payEmp" class="form-select" required>
                                    <option value="">-- Select Employee --</option>
        `;

        DataStore.employees.filter(e => e.role === "employee").forEach(emp => {
            html += `<option value="${emp.id}">${emp.name}</option>`;
        });

        html += `
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label for="payMonth" class="form-label">Month</label>
                                <input type="month" id="payMonth" class="form-control" required>
                            </div>
                            <div class="col-md-6">
                                <label for="paySalary" class="form-label">Salary (Rs)</label>
                                <input type="number" id="paySalary" class="form-control" min="0" step="0.01" required>
                            </div>
                            <div class="col-md-6">
                                <label for="payDeductions" class="form-label">Deductions (Rs)</label>
                                <input type="number" id="payDeductions" class="form-control" min="0" step="0.01" required>
                            </div>
                            <div class="col-12">
                                <button type="submit" class="btn btn-primary">
                                    <i class="bi bi-plus-circle"></i> Add Payroll
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.getElementById("content").innerHTML = html;
    },

    addPayroll(e) {
        e.preventDefault();
        const salary = parseFloat(document.getElementById("paySalary").value);
        const deductions = parseFloat(document.getElementById("payDeductions").value);
        const monthInput = document.getElementById("payMonth").value;
        const month = monthInput.split('-').length === 2
            ? new Date(monthInput + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })
            : monthInput;

        const newPayroll = {
            empId: parseInt(document.getElementById("payEmp").value),
            month: month,
            salary: salary,
            deductions: deductions,
            net: salary - deductions
        };

        DataStore.addPayroll(newPayroll);
        this.showPayroll();
        alert("Payroll added successfully!");
    },

    deletePayroll(payId) {
        if (confirm("Delete this payroll record?")) {
            DataStore.deletePayroll(payId);
            this.showPayroll();
        }
    },

    showReports() {
        const totalExpenses = DataStore.getTotalExpenses();
        const totalSalaries = DataStore.getTotalPayroll();
        const totalNet = DataStore.payroll.reduce((sum, p) => sum + p.net, 0);
        const totalDeductions = DataStore.payroll.reduce((sum, p) => sum + p.deductions, 0);
        const categoryBreakdown = DataStore.getExpensesByCategory();

        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Financial Reports</h2>
            </div>
            <div class="row g-4 mb-4">
                <div class="col-md-6 col-lg-3">
                    <div class="card h-100 text-center">
                        <div class="card-body">
                            <h5 class="card-title">Total Expenses</h5>
                            <p class="h4 text-danger">Rs. ${totalExpenses.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-3">
                    <div class="card h-100 text-center">
                        <div class="card-body">
                            <h5 class="card-title">Total Salaries (Gross)</h5>
                            <p class="h4">Rs. ${totalSalaries.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-3">
                    <div class="card h-100 text-center">
                        <div class="card-body">
                            <h5 class="card-title">Total Deductions</h5>
                            <p class="h4 text-warning">Rs. ${totalDeductions.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-3">
                    <div class="card h-100 text-center">
                        <div class="card-body">
                            <h5 class="card-title">Total Net Paid</h5>
                            <p class="h4 text-success">Rs. ${totalNet.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="card">
                <div class="card-body">
                    <h5 class="card-title">Expense Breakdown</h5>
                    <div class="list-group">
        `;

        for (const [category, amount] of Object.entries(categoryBreakdown)) {
            html += `<div class="list-group-item d-flex justify-content-between align-items-center"><span>${category}</span><strong>Rs. ${amount.toLocaleString()}</strong></div>`;
        }

        html += `
                    </div>
                </div>
            </div>
        `;
        document.getElementById("content").innerHTML = html;
    },

    showAnalytics() {
        const totalExpenses = DataStore.getTotalExpenses();
        const categoryBreakdown = DataStore.getExpensesByCategory();
        const totalSalaries = DataStore.getTotalPayroll();
        const employeeCount = DataStore.employees.filter(e => e.role === "employee").length;
        const avgSalary = employeeCount > 0 ? Math.round(totalSalaries / employeeCount) : 0;

        let highestCategory = "N/A";
        if (Object.keys(categoryBreakdown).length > 0) {
            highestCategory = Object.keys(categoryBreakdown).reduce((a, b) => categoryBreakdown[a] > categoryBreakdown[b] ? a : b);
        }

        let html = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="h4 mb-0">Financial Analytics</h2>
            </div>
            <div class="row g-4">
                <div class="col-md-6 col-lg-3">
                    <div class="card h-100 text-center">
                        <div class="card-body">
                            <h5 class="card-title">Total Monthly Expenses</h5>
                            <p class="h4 text-danger">Rs. ${totalExpenses.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-3">
                    <div class="card h-100 text-center">
                        <div class="card-body">
                            <h5 class="card-title">Total Payroll Cost</h5>
                            <p class="h4 text-primary">Rs. ${totalSalaries.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-3">
                    <div class="card h-100 text-center">
                        <div class="card-body">
                            <h5 class="card-title">Avg Employee Salary</h5>
                            <p class="h4 text-warning">Rs. ${avgSalary.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 col-lg-3">
                    <div class="card h-100 text-center">
                        <div class="card-body">
                            <h5 class="card-title">Top Expense Category</h5>
                            <p class="h4 text-success">${highestCategory}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById("content").innerHTML = html;
    }
};

function accountantDashboard() { AccountantModule.showDashboard(); }
function showExpenses() { AccountantModule.showExpenses(); }
function showAddExpense() { AccountantModule.showAddExpenseForm(); }
function addNewExpense(e) { AccountantModule.addExpense(e); }
function deleteExpense(expId) { AccountantModule.deleteExpense(expId); }
function showPayroll() { AccountantModule.showPayroll(); }
function showAddPayroll() { AccountantModule.showAddPayrollForm(); }
function addNewPayroll(e) { AccountantModule.addPayroll(e); }
function deletePayroll(payId) { AccountantModule.deletePayroll(payId); }
function showFinancialReports() { AccountantModule.showReports(); }
function showFinancialAnalytics() { AccountantModule.showAnalytics(); }
