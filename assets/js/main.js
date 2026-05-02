
const UI = {
    loadDashboard(role) {
        const roleEmoji = { employee: "👤", manager: "👨‍💼", accountant: "💰", admin: "🏢" };
        const roleNames = { employee: "Employee", manager: "Manager", accountant: "Accountant", admin: "Admin" };

        document.getElementById("roleDisplay").innerHTML = `${roleEmoji[role]} ${roleNames[role]}`;
        const currentUser = Auth.getUser();
        document.getElementById("userName").innerHTML = currentUser ? `Welcome, ${currentUser.name}` : "Welcome";

        this.loadSidebar(role);

        if (role === "employee") {
            EmployeeModule.showTasks();
        } else if (role === "manager") {
            ManagerModule.showDashboard();
        } else if (role === "accountant") {
            AccountantModule.showDashboard();
        } else if (role === "admin") {
            AdminModule.showDashboard();
        }
    },

    loadSidebar(role) {
        let sidebarHTML = "";

        const menus = {
            employee: [
                { text: "📋 My Tasks", onclick: "EmployeeModule.showTasks()" },
                { text: "📊 Performance", onclick: "EmployeeModule.showPerformance()" },
                { text: "⏰ Deadlines", onclick: "EmployeeModule.showDeadlines()" },
                { text: "📈 Analytics", onclick: "EmployeeModule.showAnalytics()" }
            ],
            manager: [
                { text: "📋 All Tasks", onclick: "ManagerModule.showDashboard()" },
                { text: "➕ Create Task", onclick: "ManagerModule.showCreateForm()" },
                { text: "👥 Team Members", onclick: "ManagerModule.showTeamMembers()" },
                { text: "📊 Team Analytics", onclick: "ManagerModule.showAnalytics()" }
            ],
            accountant: [
                { text: "💰 Expenses", onclick: "AccountantModule.showExpenses()" },
                { text: "💵 Payroll", onclick: "AccountantModule.showPayroll()" },
                { text: "📊 Financial Reports", onclick: "AccountantModule.showReports()" },
                { text: "📈 Financial Analytics", onclick: "AccountantModule.showAnalytics()" }
            ],
            admin: [
                { text: "👥 Users", onclick: "AdminModule.showUsers()" },
                { text: "🏢 Departments", onclick: "AdminModule.showDepartments()" },
                { text: "📋 All Tasks", onclick: "AdminModule.showAllTasks()" },
                { text: "📊 System Analytics", onclick: "AdminModule.showSystemAnalytics()" }
            ]
        };

        const menu = menus[role] || [];
        menu.forEach(item => {
            sidebarHTML += `<button type="button" class="list-group-item list-group-item-action" onclick="${item.onclick}">${item.text}</button>`;
        });

        document.getElementById("sidebar").innerHTML = sidebarHTML;
    }
};

DataStore.init();

document.addEventListener("DOMContentLoaded", () => {
    const savedRole = localStorage.getItem("currentRole");
    if (savedRole) {
        Auth.currentRole = savedRole;
        Auth.currentUser = JSON.parse(localStorage.getItem("currentUser"));

        if (Auth.isAuthenticated()) {
            document.getElementById("login").classList.add("d-none");
            document.getElementById("dashboard").classList.remove("d-none");
            UI.loadDashboard(savedRole);
        }
    }
});

function login() {
    const selectedRole = document.getElementById("role").value;
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    if (!selectedRole) {
        alert("Please select a role to login");
        return;
    }

    if (!email || !password) {
        alert("Please enter both email and password");
        return;
    }

    const user = DataStore.getUserByCredentials(email, password, selectedRole);
    if (!user) {
        alert("Invalid login credentials or role. Please verify email/password/role.");
        return;
    }

    Auth.currentRole = selectedRole;
    Auth.currentUser = user;
    localStorage.setItem("currentRole", selectedRole);
    localStorage.setItem("currentUser", JSON.stringify(user));

    document.getElementById("login").classList.add("d-none");
    document.getElementById("dashboard").classList.remove("d-none");

    UI.loadDashboard(selectedRole);
}

function logout() {
    Auth.currentRole = null;
    Auth.currentUser = null;
    localStorage.removeItem("currentRole");
    localStorage.removeItem("currentUser");

    document.getElementById("login").classList.remove("d-none");
    document.getElementById("dashboard").classList.add("d-none");

    document.getElementById("role").value = "";
}
