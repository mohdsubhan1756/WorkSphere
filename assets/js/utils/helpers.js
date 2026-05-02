// ===================== UTILITY/HELPER FUNCTIONS =====================
// Common utilities used throughout the application

const Helpers = {
    // Format currency
    formatCurrency(value) {
        return `$${parseFloat(value).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    },

    // Format date
    formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },

    // Calculate days until date
    daysUntil(dateStr) {
        const dueDate = new Date(dateStr);
        const today = new Date();
        return Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
    },

    // Get urgency level for deadline
    getUrgencyLevel(dateStr) {
        const days = this.daysUntil(dateStr);
        if (days <= 3) return 'urgent';
        if (days <= 7) return 'soon';
        return 'normal';
    },

    // Get status color
    getStatusColor(status) {
        const colors = {
            'Pending': 'pending',
            'In Progress': 'inprogress',
            'Completed': 'completed'
        };
        return colors[status] || 'pending';
    },

    // Get priority class
    getPriorityClass(priority) {
        return priority.toLowerCase();
    },

    // Calculate percentage
    calculatePercentage(part, total) {
        if (total === 0) return 0;
        return Math.round((part / total) * 100);
    },

    // Calculate average
    calculateAverage(values) {
        if (values.length === 0) return 0;
        const sum = values.reduce((a, b) => a + b, 0);
        return Math.round(sum / values.length);
    },

    // Calculate turnaround time (TAT) in days from today to due date (negative if overdue)
    getTurnaroundTime(dueDateStr) {
        const days = this.daysUntil(dueDateStr);
        if (days < 0) return `Overdue by ${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''}`;
        return `${days} day${days !== 1 ? 's' : ''}`;
    },

    // Get next ID
    getNextId(items) {
        return Math.max(...items.map(i => i.id), 0) + 1;
    },

    // Validate email
    isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Show confirmation dialog
    confirm(message) {
        return window.confirm(message);
    },

    // Show alert
    alert(message) {
        window.alert(message);
    },

    // Debounce function
    debounce(func, delay) {
        let timeoutId;
        return function (...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func(...args), delay);
        };
    },

    // Deep clone object
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    // Merge objects
    merge(target, source) {
        return Object.assign({}, target, source);
    }
};

// Export globally
window.Helpers = Helpers;
