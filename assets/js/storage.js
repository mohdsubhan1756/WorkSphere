const DataStore = {
    employees: [],
    tasks: [],
    expenses: [],
    payroll: [],
    departments: [],

    init() {
        this.employees = JSON.parse(localStorage.getItem("employees")) || this.getDefaultEmployees();
        this.tasks = JSON.parse(localStorage.getItem("tasks")) || this.getDefaultTasks();
        this.expenses = JSON.parse(localStorage.getItem("expenses")) || this.getDefaultExpenses();
        this.payroll = JSON.parse(localStorage.getItem("payroll")) || this.getDefaultPayroll();
        this.departments = JSON.parse(localStorage.getItem("departments")) || this.getDefaultDepartments();
    },

    save() {
        localStorage.setItem("employees", JSON.stringify(this.employees));
        localStorage.setItem("tasks", JSON.stringify(this.tasks));
        localStorage.setItem("expenses", JSON.stringify(this.expenses));
        localStorage.setItem("payroll", JSON.stringify(this.payroll));
        localStorage.setItem("departments", JSON.stringify(this.departments));
    },

    getDefaultEmployees() {
        return [
            { id: 1, name: "Mohd Kaif", dept: "Engineering", role: "employee", email: "kaif@gmail.com", password: "kaif", salary: 50000, joinDate: "2023-01-15" },
            { id: 2, name: "Mohd Kashif", dept: "Engineering", role: "employee", email: "kashif@gmail.com", password: "kashif", salary: 52000, joinDate: "2023-02-20" },
            { id: 3, name: "Mohd Samee", dept: "Sales", role: "manager", email: "samee@gmail.com", password: "samee", salary: 70000, joinDate: "2022-06-10" },
            { id: 4, name: "Syed Shoaib", dept: "Sales", role: "employee", email: "shoaib@gmail.com", password: "shoaib", salary: 45000, joinDate: "2023-03-01" },
            { id: 5, name: "Sk Sharfuddin", dept: "Sales", role: "employee", email: "sharfu@gmail.com", password: "sharfu", salary: 48000, joinDate: "2023-04-15" },
            { id: 6, name: "R. Ganesh", dept: "Finance", role: "accountant", email: "ganesh@gmail.com", password: "ganesh", salary: 65000, joinDate: "2022-08-01" },
            { id: 7, name: "Mohd Subhan", dept: "Admin", role: "admin", email: "subhan@gmail.com", password: "subhan", salary: 90000, joinDate: "2022-01-01" },
            { id: 8, name: "Lohit Kumar", dept: "Sales", role: "manager", email: "lohit@gmail.com", password: "lohit", salary: 100000, joinDate: "2023-07-15" }
        ];
    },

    getDefaultTasks() {
        return [
            { id: 1, name: "Design Homepage", status: "Pending", assignedTo: 1, assignedBy: 3, dueDate: "2026-04-15", priority: "High" },
            { id: 2, name: "Database Setup", status: "In Progress", assignedTo: 2, assignedBy: 3, dueDate: "2026-04-20", priority: "High" },
            { id: 3, name: "API Development", status: "Completed", assignedTo: 1, assignedBy: 3, dueDate: "2026-03-25", priority: "Medium" }
        ];
    },

    getDefaultExpenses() {
        return [
            { id: 1, date: "2026-03-20", category: "Office Supplies", amount: 150, description: "Printer paper and pens" },
            { id: 2, date: "2026-03-21", category: "Travel", amount: 500, description: "Client meeting travel" }
        ];
    },

    getDefaultPayroll() {
        return [
            { id: 1, empId: 1, month: "March", salary: 50000, deductions: 5000, net: 45000 },
            { id: 2, empId: 2, month: "March", salary: 52000, deductions: 5200, net: 46800 }
        ];
    },

    getDefaultDepartments() {
        return [
            { id: 1, name: "Engineering" },
            { id: 2, name: "Sales" },
            { id: 3, name: "HR" }
        ];
    },

    addEmployee(emp) {
        emp.id = Math.max(...this.employees.map(e => e.id), 0) + 1;
        this.employees.push(emp);
        this.save();
        return emp;
    },

    updateEmployee(id, updates) {
        const emp = this.employees.find(e => e.id === id);
        if (emp) {
            Object.assign(emp, updates);
            this.save();
        }
        return emp;
    },

    deleteEmployee(id) {
        this.employees = this.employees.filter(e => e.id !== id);
        this.tasks = this.tasks.filter(t => t.assignedTo !== id);
        this.save();
    },

    getEmployee(id) {
        return this.employees.find(e => e.id === id);
    },

    getUserByCredentials(email, password, role) {
        return this.employees.find(e =>
            e.email === email && e.password === password && e.role === role
        );
    },

    getEmployeesByDept(dept) {
        return this.employees.filter(e => e.dept === dept);
    },

    addTask(task) {
        task.id = Math.max(...this.tasks.map(t => t.id), 0) + 1;
        this.tasks.push(task);
        this.save();
        return task;
    },

    updateTask(id, updates) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            Object.assign(task, updates);
            this.save();
        }
        return task;
    },

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.save();
    },

    getTask(id) {
        return this.tasks.find(t => t.id === id);
    },

    getTasksByEmployee(empId) {
        return this.tasks.filter(t => t.assignedTo === empId);
    },

    getTasksByDept(dept) {
        return this.tasks.filter(t => {
            const emp = this.getEmployee(t.assignedTo);
            return emp && emp.dept === dept;
        });
    },

    addExpense(expense) {
        expense.id = Math.max(...this.expenses.map(e => e.id), 0) + 1;
        this.expenses.push(expense);
        this.save();
        return expense;
    },

    deleteExpense(id) {
        this.expenses = this.expenses.filter(e => e.id !== id);
        this.save();
    },

    getTotalExpenses() {
        return this.expenses.reduce((sum, e) => sum + e.amount, 0);
    },

    getExpensesByCategory() {
        const breakdown = {};
        this.expenses.forEach(e => {
            breakdown[e.category] = (breakdown[e.category] || 0) + e.amount;
        });
        return breakdown;
    },

    addPayroll(record) {
        record.id = Math.max(...this.payroll.map(p => p.id), 0) + 1;
        this.payroll.push(record);
        this.save();
        return record;
    },

    deletePayroll(id) {
        this.payroll = this.payroll.filter(p => p.id !== id);
        this.save();
    },

    getTotalPayroll() {
        return this.payroll.reduce((sum, p) => sum + p.salary, 0);
    },

    getPayrollByEmployee(empId) {
        return this.payroll.filter(p => p.empId === empId);
    },

    addDepartment(dept) {
        dept.id = Math.max(...this.departments.map(d => d.id), 0) + 1;
        this.departments.push(dept);
        this.save();
        return dept;
    },

    deleteDepartment(id) {
        this.departments = this.departments.filter(d => d.id !== id);
        this.save();
    },

    getDepartment(id) {
        return this.departments.find(d => d.id === id);
    },

    getManagers() {
        return this.employees.filter(e => e.role === "manager");
    },

    getManagerByDept(dept) {
        return this.employees.find(e => e.role === "manager" && e.dept === dept);
    }
};

DataStore.init();
const employees = DataStore.employees;
const tasks = DataStore.tasks;
const expenses = DataStore.expenses;
const payroll = DataStore.payroll;
const departments = DataStore.departments;

function saveData() {
    DataStore.save();
}
