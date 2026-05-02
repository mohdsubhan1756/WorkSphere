import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Form, Modal, Card, Row, Col, Alert, Badge, Tab, Tabs } from 'react-bootstrap';
import API from '../services/api';

const AccountantDashboard = () => {
    const [expenses, setExpenses] = useState([]);
    const [payrolls, setPayrolls] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState('expenses');
    const [showExpenseModal, setShowExpenseModal] = useState(false);
    const [showPayrollModal, setShowPayrollModal] = useState(false);
    const [newExpense, setNewExpense] = useState({ category: '', amount: '', description: '', date: '' });
    const [newPayroll, setNewPayroll] = useState({ employee: '', salary: '', deductions: '', netPay: '', payPeriod: '' });
    const user = JSON.parse(localStorage.getItem('user'));

    // Filter states
    const [expenseFilters, setExpenseFilters] = useState({ category: '', dateFrom: '', dateTo: '', amountMin: '', amountMax: '' });
    const [payrollFilters, setPayrollFilters] = useState({ employee: '', payPeriod: '' });

    useEffect(() => {
        fetchExpenses();
        fetchPayrolls();
        fetchUsers();
    }, []);

    const fetchExpenses = async () => {
        try {
            const res = await API.get('/expenses');
            setExpenses(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchPayrolls = async () => {
        try {
            const res = await API.get('/payroll');
            setPayrolls(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await API.get('/users');
            setUsers(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateExpense = async () => {
        try {
            await API.post('/expenses', {
                ...newExpense,
                addedBy: user.id,
                date: newExpense.date || new Date().toISOString().split('T')[0]
            });
            setShowExpenseModal(false);
            setNewExpense({ category: '', amount: '', description: '', date: '' });
            fetchExpenses();
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreatePayroll = async () => {
        try {
            await API.post('/payroll', {
                ...newPayroll,
                payPeriod: newPayroll.payPeriod || new Date().toISOString().slice(0, 7)
            });
            setShowPayrollModal(false);
            setNewPayroll({ employee: '', salary: '', deductions: '', netPay: '', payPeriod: '' });
            fetchPayrolls();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteExpense = async (id) => {
        if (window.confirm('Are you sure you want to delete this expense?')) {
            try {
                await API.delete(`/expenses/${id}`);
                fetchExpenses();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const deletePayroll = async (id) => {
        if (window.confirm('Are you sure you want to delete this payroll record?')) {
            try {
                await API.delete(`/payroll/${id}`);
                fetchPayrolls();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const getCategoryBadge = (category) => {
        const variants = {
            'Office Supplies': 'primary',
            'Travel': 'info',
            'Equipment': 'warning',
            'Utilities': 'success',
            'Other': 'secondary'
        };
        return <Badge bg={variants[category] || 'secondary'}>{category}</Badge>;
    };

    const calculateTotalExpenses = () => {
        return expenses.reduce((total, expense) => total + parseFloat(expense.amount || 0), 0);
    };

    const calculateTotalPayroll = () => {
        return payrolls.reduce((total, payroll) => total + parseFloat(payroll.netPay || 0), 0);
    };

    // Filter functions
    const getFilteredExpenses = () => {
        return expenses.filter(expense => {
            if (expenseFilters.category && expense.category !== expenseFilters.category) return false;
            if (expenseFilters.dateFrom && new Date(expense.date) < new Date(expenseFilters.dateFrom)) return false;
            if (expenseFilters.dateTo && new Date(expense.date) > new Date(expenseFilters.dateTo)) return false;
            if (expenseFilters.amountMin && parseFloat(expense.amount) < parseFloat(expenseFilters.amountMin)) return false;
            if (expenseFilters.amountMax && parseFloat(expense.amount) > parseFloat(expenseFilters.amountMax)) return false;
            return true;
        });
    };

    const getFilteredPayrolls = () => {
        return payrolls.filter(payroll => {
            if (payrollFilters.employee && payroll.employee._id !== payrollFilters.employee) return false;
            if (payrollFilters.payPeriod && payroll.payPeriod !== payrollFilters.payPeriod) return false;
            return true;
        });
    };

    const renderExpenses = () => {
        const filteredExpenses = getFilteredExpenses();
        const totalFilteredExpenses = filteredExpenses.reduce((total, expense) => total + parseFloat(expense.amount || 0), 0);

        return (
            <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3>💰 Expense Management</h3>
                    <Button variant="primary" onClick={() => setShowExpenseModal(true)}>
                        ➕ Add Expense
                    </Button>
                </div>

                {/* Expense Filters */}
                <Card className="mb-4">
                    <Card.Header>
                        <h5 className="mb-0">🔍 Filter Expenses</h5>
                    </Card.Header>
                    <Card.Body>
                        <Row className="g-3">
                            <Col md={2}>
                                <Form.Select
                                    value={expenseFilters.category}
                                    onChange={(e) => setExpenseFilters({ ...expenseFilters, category: e.target.value })}
                                >
                                    <option value="">All Categories</option>
                                    <option value="Office Supplies">Office Supplies</option>
                                    <option value="Travel">Travel</option>
                                    <option value="Equipment">Equipment</option>
                                    <option value="Utilities">Utilities</option>
                                    <option value="Other">Other</option>
                                </Form.Select>
                            </Col>
                            <Col md={2}>
                                <Form.Control
                                    type="date"
                                    placeholder="Date From"
                                    value={expenseFilters.dateFrom}
                                    onChange={(e) => setExpenseFilters({ ...expenseFilters, dateFrom: e.target.value })}
                                />
                            </Col>
                            <Col md={2}>
                                <Form.Control
                                    type="date"
                                    placeholder="Date To"
                                    value={expenseFilters.dateTo}
                                    onChange={(e) => setExpenseFilters({ ...expenseFilters, dateTo: e.target.value })}
                                />
                            </Col>
                            <Col md={2}>
                                <Form.Control
                                    type="number"
                                    step="0.01"
                                    placeholder="Min Amount"
                                    value={expenseFilters.amountMin}
                                    onChange={(e) => setExpenseFilters({ ...expenseFilters, amountMin: e.target.value })}
                                />
                            </Col>
                            <Col md={2}>
                                <Form.Control
                                    type="number"
                                    step="0.01"
                                    placeholder="Max Amount"
                                    value={expenseFilters.amountMax}
                                    onChange={(e) => setExpenseFilters({ ...expenseFilters, amountMax: e.target.value })}
                                />
                            </Col>
                            <Col md={2}>
                                <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => setExpenseFilters({ category: '', dateFrom: '', dateTo: '', amountMin: '', amountMax: '' })}
                                >
                                    Clear
                                </Button>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                <Row className="mb-4">
                    <Col md={4}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-danger">${totalFilteredExpenses.toFixed(2)}</h4>
                                <p className="text-muted">Filtered Expenses</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4>{filteredExpenses.length}</h4>
                                <p className="text-muted">Filtered Records</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-primary">${filteredExpenses.length > 0 ? (totalFilteredExpenses / filteredExpenses.length).toFixed(2) : '0.00'}</h4>
                                <p className="text-muted">Average Expense</p>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                {filteredExpenses.length === 0 ? (
                    <Alert variant="info">No expenses found matching the filters!</Alert>
                ) : (
                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Category</th>
                                <th>Description</th>
                                <th>Amount</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredExpenses.map(expense => (
                                <tr key={expense._id}>
                                    <td>{expense.date ? new Date(expense.date).toLocaleDateString() : 'N/A'}</td>
                                    <td>{getCategoryBadge(expense.category)}</td>
                                    <td>{expense.description}</td>
                                    <td className="text-danger font-weight-bold">${parseFloat(expense.amount).toFixed(2)}</td>
                                    <td>
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => deleteExpense(expense._id)}
                                        >
                                            Delete
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </div>
        );
    };

    const renderPayroll = () => {
        const filteredPayrolls = getFilteredPayrolls();
        const totalFilteredPayroll = filteredPayrolls.reduce((total, payroll) => total + parseFloat(payroll.netPay || 0), 0);

        return (
            <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3>💵 Payroll Management</h3>
                    <Button variant="success" onClick={() => setShowPayrollModal(true)}>
                        ➕ Add Payroll Record
                    </Button>
                </div>

                {/* Payroll Filters */}
                <Card className="mb-4">
                    <Card.Header>
                        <h5 className="mb-0">🔍 Filter Payroll</h5>
                    </Card.Header>
                    <Card.Body>
                        <Row className="g-3">
                            <Col md={4}>
                                <Form.Select
                                    value={payrollFilters.employee}
                                    onChange={(e) => setPayrollFilters({ ...payrollFilters, employee: e.target.value })}
                                >
                                    <option value="">All Employees</option>
                                    {users.filter(u => u.role === 'Employee').map(u => (
                                        <option key={u._id} value={u._id}>{u.name}</option>
                                    ))}
                                </Form.Select>
                            </Col>
                            <Col md={4}>
                                <Form.Control
                                    type="month"
                                    placeholder="Pay Period"
                                    value={payrollFilters.payPeriod}
                                    onChange={(e) => setPayrollFilters({ ...payrollFilters, payPeriod: e.target.value })}
                                />
                            </Col>
                            <Col md={4}>
                                <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => setPayrollFilters({ employee: '', payPeriod: '' })}
                                >
                                    Clear
                                </Button>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                <Row className="mb-4">
                    <Col md={4}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-success">${totalFilteredPayroll.toFixed(2)}</h4>
                                <p className="text-muted">Filtered Payroll</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4>{filteredPayrolls.length}</h4>
                                <p className="text-muted">Filtered Records</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-info">${filteredPayrolls.length > 0 ? (totalFilteredPayroll / filteredPayrolls.length).toFixed(2) : '0.00'}</h4>
                                <p className="text-muted">Average Salary</p>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                {filteredPayrolls.length === 0 ? (
                    <Alert variant="info">No payroll records found matching the filters!</Alert>
                ) : (
                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Pay Period</th>
                                <th>Salary</th>
                                <th>Deductions</th>
                                <th>Net Pay</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayrolls.map(payroll => (
                                <tr key={payroll._id}>
                                    <td>{payroll.employee?.name || 'Unknown'}</td>
                                    <td>{payroll.payPeriod || 'N/A'}</td>
                                    <td>${parseFloat(payroll.salary || 0).toFixed(2)}</td>
                                    <td className="text-danger">${parseFloat(payroll.deductions || 0).toFixed(2)}</td>
                                    <td className="text-success font-weight-bold">${parseFloat(payroll.netPay || 0).toFixed(2)}</td>
                                    <td>
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => deletePayroll(payroll._id)}
                                        >
                                            Delete
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </div>
        );
    };

    const renderFinancialReports = () => {
        const totalExpenses = calculateTotalExpenses();
        const totalPayroll = calculateTotalPayroll();
        const totalEmployees = users.filter(u => u.role === 'Employee').length;
        const averageSalary = totalEmployees > 0 ? totalPayroll / totalEmployees : 0;

        return (
            <div>
                <h3>📊 Financial Analytics</h3>
                <Row className="mb-4">
                    <Col md={6}>
                        <Card>
                            <Card.Header>💰 Expense Summary</Card.Header>
                            <Card.Body>
                                <h4 className="text-danger">${totalExpenses.toFixed(2)}</h4>
                                <p className="text-muted">Total Expenses This Period</p>
                                <hr />
                                <div className="mb-2">
                                    <strong>Categories:</strong>
                                </div>
                                {['Office Supplies', 'Travel', 'Equipment', 'Utilities', 'Other'].map(category => {
                                    const categoryExpenses = expenses.filter(e => e.category === category);
                                    const categoryTotal = categoryExpenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
                                    return (
                                        <div key={category} className="d-flex justify-content-between mb-1">
                                            <span>{category}:</span>
                                            <span className="text-danger">${categoryTotal.toFixed(2)}</span>
                                        </div>
                                    );
                                })}
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6}>
                        <Card>
                            <Card.Header>💵 Payroll Summary</Card.Header>
                            <Card.Body>
                                <h4 className="text-success">${totalPayroll.toFixed(2)}</h4>
                                <p className="text-muted">Total Payroll This Period</p>
                                <hr />
                                <div className="mb-2">
                                    <strong>Employee Count:</strong> {totalEmployees}
                                </div>
                                <div className="mb-2">
                                    <strong>Average Salary:</strong> <span className="text-info">${averageSalary.toFixed(2)}</span>
                                </div>
                                <div>
                                    <strong>Total Deductions:</strong> <span className="text-danger">
                                        ${payrolls.reduce((sum, p) => sum + parseFloat(p.deductions || 0), 0).toFixed(2)}
                                    </span>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                <Row>
                    <Col md={12}>
                        <Card>
                            <Card.Header>📈 Financial Overview</Card.Header>
                            <Card.Body>
                                <Row>
                                    <Col md={4}>
                                        <div className="text-center">
                                            <h5 className="text-primary">${(totalPayroll - totalExpenses).toFixed(2)}</h5>
                                            <p className="text-muted">Net Financial Position</p>
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="text-center">
                                            <h5 className="text-warning">{totalExpenses > 0 ? ((totalExpenses / totalPayroll) * 100).toFixed(1) : 0}%</h5>
                                            <p className="text-muted">Expense to Payroll Ratio</p>
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="text-center">
                                            <h5 className="text-info">${totalPayroll > 0 ? (totalExpenses / totalPayroll * 100).toFixed(1) : 0}%</h5>
                                            <p className="text-muted">Cost Efficiency</p>
                                        </div>
                                    </Col>
                                </Row>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </div>
        );
    };

    return (
        <Container className="mt-4">
            <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
                <Tab eventKey="expenses" title="💰 Expenses">
                    {renderExpenses()}
                </Tab>
                <Tab eventKey="payroll" title="💵 Payroll">
                    {renderPayroll()}
                </Tab>
                <Tab eventKey="reports" title="📊 Financial Reports">
                    {renderFinancialReports()}
                </Tab>
            </Tabs>

            {/* Expense Modal */}
            <Modal show={showExpenseModal} onHide={() => setShowExpenseModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Add New Expense</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Category</Form.Label>
                            <Form.Select
                                value={newExpense.category}
                                onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                                required
                            >
                                <option value="">Select Category</option>
                                <option value="Office Supplies">Office Supplies</option>
                                <option value="Travel">Travel</option>
                                <option value="Equipment">Equipment</option>
                                <option value="Utilities">Utilities</option>
                                <option value="Other">Other</option>
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Amount ($)</Form.Label>
                            <Form.Control
                                type="number"
                                step="0.01"
                                value={newExpense.amount}
                                onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                value={newExpense.description}
                                onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Date</Form.Label>
                            <Form.Control
                                type="date"
                                value={newExpense.date}
                                onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowExpenseModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleCreateExpense}>Add Expense</Button>
                </Modal.Footer>
            </Modal>

            {/* Payroll Modal */}
            <Modal show={showPayrollModal} onHide={() => setShowPayrollModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Add Payroll Record</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Employee</Form.Label>
                            <Form.Select
                                value={newPayroll.employee}
                                onChange={(e) => setNewPayroll({ ...newPayroll, employee: e.target.value })}
                                required
                            >
                                <option value="">Select Employee</option>
                                {users.filter(u => u.role === 'Employee').map(u => (
                                    <option key={u._id} value={u._id}>{u.name}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Salary ($)</Form.Label>
                            <Form.Control
                                type="number"
                                step="0.01"
                                value={newPayroll.salary}
                                onChange={(e) => setNewPayroll({ ...newPayroll, salary: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Deductions ($)</Form.Label>
                            <Form.Control
                                type="number"
                                step="0.01"
                                value={newPayroll.deductions}
                                onChange={(e) => setNewPayroll({ ...newPayroll, deductions: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Net Pay ($)</Form.Label>
                            <Form.Control
                                type="number"
                                step="0.01"
                                value={newPayroll.netPay}
                                onChange={(e) => setNewPayroll({ ...newPayroll, netPay: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Pay Period (YYYY-MM)</Form.Label>
                            <Form.Control
                                type="month"
                                value={newPayroll.payPeriod}
                                onChange={(e) => setNewPayroll({ ...newPayroll, payPeriod: e.target.value })}
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowPayrollModal(false)}>Cancel</Button>
                    <Button variant="success" onClick={handleCreatePayroll}>Add Payroll Record</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default AccountantDashboard;