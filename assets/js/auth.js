
const Auth = {
    currentRole: null,
    currentUser: null,

    login(role) {
        if (!role) {
            alert("Please select a role!");
            return false;
        }

        if (role === "employee") {
            this.currentUser = DataStore.employees.find(e => e.role === "employee");
        } else if (role === "manager") {
            this.currentUser = DataStore.employees.find(e => e.role === "manager");
        } else if (role === "accountant") {
            this.currentUser = { id: 4, name: "Sarah Finance", dept: "Finance", role: "accountant" };
        } else if (role === "admin") {
            this.currentUser = { id: 5, name: "Admin User", dept: "Admin", role: "admin" };
        }

        if (!this.currentUser) {
            alert("User not found for this role!");
            return false;
        }

        this.currentRole = role;
        localStorage.setItem("currentRole", role);
        localStorage.setItem("currentUser", JSON.stringify(this.currentUser));

        document.getElementById("login").classList.add("hidden");
        document.getElementById("dashboard").classList.remove("hidden");

        UI.loadDashboard(role);
        return true;
    },

    logout() {
        this.currentRole = null;
        this.currentUser = null;
        localStorage.removeItem("currentRole");
        localStorage.removeItem("currentUser");
        location.reload();
    },

    isAuthenticated() {
        return this.currentRole && this.currentUser;
    },

    getRole() {
        return this.currentRole;
    },

    getUser() {
        return this.currentUser;
    },

    hasRole(role) {
        return this.currentRole === role;
    }
};
