const mongoose = require('mongoose');
const User = require('./models/User');
const Department = require('./models/Department');
const Task = require('./models/Task');
const Expense = require('./models/Expense');
const Payroll = require('./models/Payroll');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/worksphere');

        // Clear existing data
        await User.deleteMany({});
        await Department.deleteMany({});
        await Task.deleteMany({});
        await Expense.deleteMany({});
        await Payroll.deleteMany({});

        // Create departments
        const departments = [
            { name: 'IT Department', description: 'Information Technology and Software Development' },
            { name: 'HR Department', description: 'Human Resources and Recruitment' },
            { name: 'Finance Department', description: 'Financial Planning and Accounting' },
            { name: 'Marketing Department', description: 'Marketing and Sales' },
            { name: 'Operations Department', description: 'Operations and Logistics' }
        ];

        const createdDepartments = [];
        for (const dept of departments) {
            const department = new Department(dept);
            await department.save();
            createdDepartments.push(department);
            console.log(`Created department: ${dept.name}`);
        }

        // Create users
        const users = [
            // Admins
            { name: 'John Admin', email: 'admin@worksphere.com', password: 'admin123', role: 'Admin', department: createdDepartments[0]._id, salary: 120000 },
            { name: 'Sarah Admin', email: 'admin2@worksphere.com', password: 'admin123', role: 'Admin', department: createdDepartments[1]._id, salary: 115000 },

            // Managers
            { name: 'Mike Manager', email: 'manager@worksphere.com', password: 'manager123', role: 'Manager', department: createdDepartments[0]._id, salary: 95000 },
            { name: 'Lisa Manager', email: 'manager2@worksphere.com', password: 'manager123', role: 'Manager', department: createdDepartments[1]._id, salary: 90000 },
            { name: 'David Manager', email: 'manager3@worksphere.com', password: 'manager123', role: 'Manager', department: createdDepartments[2]._id, salary: 88000 },

            // Accountants
            { name: 'Anna Accountant', email: 'accountant@worksphere.com', password: 'accountant123', role: 'Accountant', department: createdDepartments[2]._id, salary: 75000 },
            { name: 'Tom Accountant', email: 'accountant2@worksphere.com', password: 'accountant123', role: 'Accountant', department: createdDepartments[2]._id, salary: 70000 },

            // Employees
            { name: 'Alice Johnson', email: 'alice@worksphere.com', password: 'employee123', role: 'Employee', department: createdDepartments[0]._id, salary: 65000 },
            { name: 'Bob Smith', email: 'bob@worksphere.com', password: 'employee123', role: 'Employee', department: createdDepartments[0]._id, salary: 60000 },
            { name: 'Carol Davis', email: 'carol@worksphere.com', password: 'employee123', role: 'Employee', department: createdDepartments[1]._id, salary: 58000 },
            { name: 'David Wilson', email: 'david@worksphere.com', password: 'employee123', role: 'Employee', department: createdDepartments[1]._id, salary: 62000 },
            { name: 'Emma Brown', email: 'emma@worksphere.com', password: 'employee123', role: 'Employee', department: createdDepartments[3]._id, salary: 55000 },
            { name: 'Frank Miller', email: 'frank@worksphere.com', password: 'employee123', role: 'Employee', department: createdDepartments[3]._id, salary: 57000 },
            { name: 'Grace Lee', email: 'grace@worksphere.com', password: 'employee123', role: 'Employee', department: createdDepartments[4]._id, salary: 59000 },
            { name: 'Henry Taylor', email: 'henry@worksphere.com', password: 'employee123', role: 'Employee', department: createdDepartments[4]._id, salary: 61000 }
        ];

        const createdUsers = [];
        for (const userData of users) {
            const hashedPassword = await bcrypt.hash(userData.password, 10);
            const user = new User({
                ...userData,
                password: hashedPassword
            });
            await user.save();
            createdUsers.push(user);
            console.log(`Created user: ${userData.email}`);
        }

        // Create tasks
        const adminUsers = createdUsers.filter(u => u.role === 'Admin');
        const managerUsers = createdUsers.filter(u => u.role === 'Manager');
        const employeeUsers = createdUsers.filter(u => u.role === 'Employee');

        const tasks = [
            { title: 'Implement User Authentication', description: 'Set up JWT authentication for the application', assignedTo: employeeUsers[0]._id, assignedBy: adminUsers[0]._id, status: 'Completed', priority: 'High', deadline: new Date('2024-04-15') },
            { title: 'Design Database Schema', description: 'Create MongoDB schemas for all entities', assignedTo: employeeUsers[1]._id, assignedBy: managerUsers[0]._id, status: 'Completed', priority: 'High', deadline: new Date('2024-04-10') },
            { title: 'Develop API Endpoints', description: 'Build RESTful API endpoints for CRUD operations', assignedTo: employeeUsers[0]._id, assignedBy: managerUsers[0]._id, status: 'In Progress', priority: 'High', deadline: new Date('2024-04-25') },
            { title: 'Create User Dashboard', description: 'Design and implement user dashboard interface', assignedTo: employeeUsers[2]._id, assignedBy: managerUsers[1]._id, status: 'In Progress', priority: 'Medium', deadline: new Date('2024-04-30') },
            { title: 'HR Policy Review', description: 'Review and update company HR policies', assignedTo: employeeUsers[3]._id, assignedBy: managerUsers[1]._id, status: 'Pending', priority: 'Medium', deadline: new Date('2024-05-05') },
            { title: 'Financial Report Generation', description: 'Automate monthly financial report generation', assignedTo: employeeUsers[4]._id, assignedBy: managerUsers[2]._id, status: 'Pending', priority: 'High', deadline: new Date('2024-04-28') },
            { title: 'Marketing Campaign Planning', description: 'Plan Q2 marketing campaigns', assignedTo: employeeUsers[5]._id, assignedBy: managerUsers[2]._id, status: 'In Progress', priority: 'Medium', deadline: new Date('2024-05-10') },
            { title: 'Inventory Management System', description: 'Implement inventory tracking system', assignedTo: employeeUsers[6]._id, assignedBy: managerUsers[0]._id, status: 'Pending', priority: 'Low', deadline: new Date('2024-05-15') },
            { title: 'Customer Support Portal', description: 'Develop customer support ticketing system', assignedTo: employeeUsers[7]._id, assignedBy: managerUsers[1]._id, status: 'Pending', priority: 'Medium', deadline: new Date('2024-05-20') },
            { title: 'Security Audit', description: 'Conduct comprehensive security audit', assignedTo: employeeUsers[0]._id, assignedBy: adminUsers[0]._id, status: 'Pending', priority: 'High', deadline: new Date('2024-04-20') }
        ];

        for (const taskData of tasks) {
            const task = new Task(taskData);
            await task.save();
            console.log(`Created task: ${taskData.title}`);
        }

        // Create expenses
        const accountantUsers = createdUsers.filter(u => u.role === 'Accountant');
        const expenses = [
            { category: 'Office Supplies', amount: 2500.00, description: 'Monthly office supplies and stationery', addedBy: accountantUsers[0]._id, date: new Date('2024-04-01') },
            { category: 'Travel', amount: 3500.00, description: 'Business travel expenses for Q1', addedBy: accountantUsers[0]._id, date: new Date('2024-03-31') },
            { category: 'Equipment', amount: 15000.00, description: 'New laptops for development team', addedBy: accountantUsers[1]._id, date: new Date('2024-04-05') },
            { category: 'Utilities', amount: 2800.00, description: 'Monthly utility bills (electricity, internet)', addedBy: accountantUsers[0]._id, date: new Date('2024-04-01') },
            { category: 'Office Supplies', amount: 1200.00, description: 'Printer paper and ink cartridges', addedBy: accountantUsers[1]._id, date: new Date('2024-04-10') },
            { category: 'Travel', amount: 1800.00, description: 'Conference attendance fees', addedBy: accountantUsers[0]._id, date: new Date('2024-04-12') },
            { category: 'Equipment', amount: 5000.00, description: 'Software licenses renewal', addedBy: accountantUsers[1]._id, date: new Date('2024-04-15') },
            { category: 'Other', amount: 800.00, description: 'Team building event expenses', addedBy: accountantUsers[0]._id, date: new Date('2024-04-08') },
            { category: 'Utilities', amount: 2200.00, description: 'Internet and phone bills', addedBy: accountantUsers[1]._id, date: new Date('2024-04-01') },
            { category: 'Office Supplies', amount: 950.00, description: 'Coffee and break room supplies', addedBy: accountantUsers[0]._id, date: new Date('2024-04-03') }
        ];

        for (const expenseData of expenses) {
            const expense = new Expense(expenseData);
            await expense.save();
            console.log(`Created expense: ${expenseData.description}`);
        }

        // Create payroll records
        const payrollRecords = [];
        const currentMonth = new Date().toISOString().slice(0, 7);

        for (const user of createdUsers) {
            const deductions = Math.round(user.salary * 0.15); // 15% deductions
            const netPay = user.salary - deductions;

            payrollRecords.push({
                employee: user._id,
                salary: user.salary,
                deductions: deductions,
                netPay: netPay,
                payPeriod: currentMonth
            });
        }

        for (const payrollData of payrollRecords) {
            const payroll = new Payroll(payrollData);
            await payroll.save();
            console.log(`Created payroll for: ${payrollData.employee}`);
        }

        console.log('Database seeded successfully with comprehensive data');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();