import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Form, Modal, Tabs, Tab, Card, Row, Col, Alert, Badge } from 'react-bootstrap';
import API from '../services/api';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [payrolls, setPayrolls] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const [showUserModal, setShowUserModal] = useState(false);
    const [showDeptModal, setShowDeptModal] = useState(false);
    const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: '', department: '', salary: '' });
    const [newDept, setNewDept] = useState({ name: '', description: '' });

    // Filter states
    const [userFilters, setUserFilters] = useState({ role: '', department: '', joinDateFrom: '', joinDateTo: '' });
    const [deptFilters, setDeptFilters] = useState({ name: '', createdFrom: '', createdTo: '' });
    const [taskFilters, setTaskFilters] = useState({ status: '', priority: '', assignedTo: '', department: '', dueDateFrom: '', dueDateTo: '' });

    useEffect(() => {
        fetchUsers();
        fetchDepartments();
        fetchTasks();
        fetchExpenses();
        fetchPayrolls();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await API.get('/users');
            setUsers(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await API.get('/departments');
            setDepartments(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchTasks = async () => {
        try {
            const res = await API.get('/tasks');
            setTasks(res.data);
        } catch (err) {
            console.error(err);
        }
    };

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

    const handleCreateUser = async () => {
        try {
            await API.post('/users', newUser);
            setShowUserModal(false);
            setNewUser({ name: '', email: '', password: '', role: '', department: '', salary: '' });
            fetchUsers();
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateDept = async () => {
        try {
            await API.post('/departments', newDept);
            setShowDeptModal(false);
            setNewDept({ name: '', description: '' });
            fetchDepartments();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteUser = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await API.delete(`/users/${id}`);
                fetchUsers();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const deleteDept = async (id) => {
        if (window.confirm('Are you sure you want to delete this department?')) {
            try {
                await API.delete(`/departments/${id}`);
                fetchDepartments();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const getRoleBadge = (role) => {
        const variants = {
            'Admin': 'danger',
            'Manager': 'warning',
            'Accountant': 'info',
            'Employee': 'success'
        };
        return <Badge bg={variants[role] || 'secondary'}>{role}</Badge>;
    };

    // Filter functions
    const getFilteredUsers = () => {
        return users.filter(user => {
            if (userFilters.role && user.role !== userFilters.role) return false;
            if (userFilters.department && user.department?._id !== userFilters.department) return false;
            if (userFilters.joinDateFrom && new Date(user.createdAt) < new Date(userFilters.joinDateFrom)) return false;
            if (userFilters.joinDateTo && new Date(user.createdAt) > new Date(userFilters.joinDateTo)) return false;
            return true;
        });
    };

    const getFilteredDepartments = () => {
        return departments.filter(dept => {
            if (deptFilters.name && !dept.name.toLowerCase().includes(deptFilters.name.toLowerCase())) return false;
            if (deptFilters.createdFrom && new Date(dept.createdAt) < new Date(deptFilters.createdFrom)) return false;
            if (deptFilters.createdTo && new Date(dept.createdAt) > new Date(deptFilters.createdTo)) return false;
            return true;
        });
    };

    const getFilteredTasks = () => {
        return tasks.filter(task => {
            if (taskFilters.status && task.status !== taskFilters.status) return false;
            if (taskFilters.priority && task.priority !== taskFilters.priority) return false;
            if (taskFilters.assignedTo && task.assignedTo._id !== taskFilters.assignedTo) return false;
            if (taskFilters.department && task.assignedTo?.department?._id !== taskFilters.department) return false;
            if (taskFilters.dueDateFrom && task.deadline && new Date(task.deadline) < new Date(taskFilters.dueDateFrom)) return false;
            if (taskFilters.dueDateTo && task.deadline && new Date(task.deadline) > new Date(taskFilters.dueDateTo)) return false;
            return true;
        });
    };

    const renderOverview = () => {
        const totalUsers = users.length;
        const totalDepartments = departments.length;
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.status === 'Completed').length;
        const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
        const totalPayroll = payrolls.reduce((sum, p) => sum + parseFloat(p.netPay || 0), 0);

        return (
            <div>
                <h3>📊 System Overview</h3>
                <Row className="mb-4">
                    <Col md={3}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-primary">{totalUsers}</h4>
                                <p className="text-muted">Total Users</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-info">{totalDepartments}</h4>
                                <p className="text-muted">Departments</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-warning">{totalTasks}</h4>
                                <p className="text-muted">Total Tasks</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-success">{completedTasks}</h4>
                                <p className="text-muted">Completed Tasks</p>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                <Row className="mb-4">
                    <Col md={6}>
                        <Card>
                            <Card.Header>💰 Financial Summary</Card.Header>
                            <Card.Body>
                                <Row>
                                    <Col md={6}>
                                        <h5 className="text-danger">${totalExpenses.toFixed(2)}</h5>
                                        <p className="text-muted">Total Expenses</p>
                                    </Col>
                                    <Col md={6}>
                                        <h5 className="text-success">${totalPayroll.toFixed(2)}</h5>
                                        <p className="text-muted">Total Payroll</p>
                                    </Col>
                                </Row>
                                <hr />
                                <div className="text-center">
                                    <h6 className={totalPayroll - totalExpenses >= 0 ? 'text-success' : 'text-danger'}>
                                        Net: ${(totalPayroll - totalExpenses).toFixed(2)}
                                    </h6>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6}>
                        <Card>
                            <Card.Header>📈 Task Performance</Card.Header>
                            <Card.Body>
                                <div className="text-center">
                                    <h2 className="text-primary">
                                        {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
                                    </h2>
                                    <p className="text-muted">Overall Completion Rate</p>
                                </div>
                                <hr />
                                <Row>
                                    <Col md={4}>
                                        <div className="text-center">
                                            <h6 className="text-warning">{tasks.filter(t => t.status === 'In Progress').length}</h6>
                                            <small className="text-muted">In Progress</small>
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="text-center">
                                            <h6 className="text-secondary">{tasks.filter(t => t.status === 'Pending').length}</h6>
                                            <small className="text-muted">Pending</small>
                                        </div>
                                    </Col>
                                    <Col md={4}>
                                        <div className="text-center">
                                            <h6 className="text-success">{completedTasks}</h6>
                                            <small className="text-muted">Completed</small>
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

    const renderUsers = () => {
        const filteredUsers = getFilteredUsers();

        return (
            <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3>👥 User Management</h3>
                    <Button variant="primary" onClick={() => setShowUserModal(true)}>
                        ➕ Add User
                    </Button>
                </div>

                {/* User Filters */}
                <Card className="mb-4">
                    <Card.Header>
                        <h5 className="mb-0">🔍 Filter Users</h5>
                    </Card.Header>
                    <Card.Body>
                        <Row className="g-3">
                            <Col md={3}>
                                <Form.Select
                                    value={userFilters.role}
                                    onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
                                >
                                    <option value="">All Roles</option>
                                    <option value="Admin">Admin</option>
                                    <option value="Manager">Manager</option>
                                    <option value="Accountant">Accountant</option>
                                    <option value="Employee">Employee</option>
                                </Form.Select>
                            </Col>
                            <Col md={3}>
                                <Form.Select
                                    value={userFilters.department}
                                    onChange={(e) => setUserFilters({ ...userFilters, department: e.target.value })}
                                >
                                    <option value="">All Departments</option>
                                    {departments.map(dept => (
                                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                                    ))}
                                </Form.Select>
                            </Col>
                            <Col md={3}>
                                <Form.Control
                                    type="date"
                                    placeholder="Join Date From"
                                    value={userFilters.joinDateFrom}
                                    onChange={(e) => setUserFilters({ ...userFilters, joinDateFrom: e.target.value })}
                                />
                            </Col>
                            <Col md={3}>
                                <Form.Control
                                    type="date"
                                    placeholder="Join Date To"
                                    value={userFilters.joinDateTo}
                                    onChange={(e) => setUserFilters({ ...userFilters, joinDateTo: e.target.value })}
                                />
                            </Col>
                        </Row>
                        <Row className="mt-3">
                            <Col>
                                <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => setUserFilters({ role: '', department: '', joinDateFrom: '', joinDateTo: '' })}
                                >
                                    Clear Filters
                                </Button>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                {filteredUsers.length === 0 ? (
                    <Alert variant="info">No users found matching the filters!</Alert>
                ) : (
                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Department</th>
                                <th>Salary</th>
                                <th>Join Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map(user => (
                                <tr key={user._id}>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{getRoleBadge(user.role)}</td>
                                    <td>{user.department?.name || 'N/A'}</td>
                                    <td>${user.salary || 'N/A'}</td>
                                    <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
                                    <td>
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => deleteUser(user._id)}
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

    const renderDepartments = () => {
        const filteredDepartments = getFilteredDepartments();

        return (
            <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3>🏢 Department Management</h3>
                    <Button variant="success" onClick={() => setShowDeptModal(true)}>
                        ➕ Add Department
                    </Button>
                </div>

                {/* Department Filters */}
                <Card className="mb-4">
                    <Card.Header>
                        <h5 className="mb-0">🔍 Filter Departments</h5>
                    </Card.Header>
                    <Card.Body>
                        <Row className="g-3">
                            <Col md={4}>
                                <Form.Control
                                    type="text"
                                    placeholder="Search by name"
                                    value={deptFilters.name}
                                    onChange={(e) => setDeptFilters({ ...deptFilters, name: e.target.value })}
                                />
                            </Col>
                            <Col md={4}>
                                <Form.Control
                                    type="date"
                                    placeholder="Created From"
                                    value={deptFilters.createdFrom}
                                    onChange={(e) => setDeptFilters({ ...deptFilters, createdFrom: e.target.value })}
                                />
                            </Col>
                            <Col md={4}>
                                <Form.Control
                                    type="date"
                                    placeholder="Created To"
                                    value={deptFilters.createdTo}
                                    onChange={(e) => setDeptFilters({ ...deptFilters, createdTo: e.target.value })}
                                />
                            </Col>
                        </Row>
                        <Row className="mt-3">
                            <Col>
                                <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => setDeptFilters({ name: '', createdFrom: '', createdTo: '' })}
                                >
                                    Clear Filters
                                </Button>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                {filteredDepartments.length === 0 ? (
                    <Alert variant="info">No departments found matching the filters!</Alert>
                ) : (
                    <Row>
                        {filteredDepartments.map(dept => {
                            const deptUsers = users.filter(u => u.department?._id === dept._id);
                            const deptTasks = tasks.filter(t => deptUsers.some(u => u._id === t.assignedTo._id));

                            return (
                                <Col md={6} lg={4} key={dept._id} className="mb-3">
                                    <Card>
                                        <Card.Header className="d-flex justify-content-between align-items-center">
                                            <h5 className="mb-0">{dept.name}</h5>
                                            <Button
                                                variant="outline-danger"
                                                size="sm"
                                                onClick={() => deleteDept(dept._id)}
                                            >
                                                Delete
                                            </Button>
                                        </Card.Header>
                                        <Card.Body>
                                            <p className="text-muted">{dept.description}</p>
                                            <div className="mt-3">
                                                <div className="mb-2">
                                                    <strong>Employees:</strong> {deptUsers.length}
                                                </div>
                                                <div className="mb-2">
                                                    <strong>Active Tasks:</strong> {deptTasks.length}
                                                </div>
                                                <div>
                                                    <strong>Created:</strong> {dept.createdAt ? new Date(dept.createdAt).toLocaleDateString() : 'N/A'}
                                                </div>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            );
                        })}
                    </Row>
                )}
            </div>
        );
    };

    const renderAllTasks = () => {
        const filteredTasks = getFilteredTasks();

        return (
            <div>
                <h3>📋 All System Tasks</h3>

                {/* Task Filters */}
                <Card className="mb-4">
                    <Card.Header>
                        <h5 className="mb-0">🔍 Filter Tasks</h5>
                    </Card.Header>
                    <Card.Body>
                        <Row className="g-3">
                            <Col md={2}>
                                <Form.Select
                                    value={taskFilters.status}
                                    onChange={(e) => setTaskFilters({ ...taskFilters, status: e.target.value })}
                                >
                                    <option value="">All Status</option>
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </Form.Select>
                            </Col>
                            <Col md={2}>
                                <Form.Select
                                    value={taskFilters.priority}
                                    onChange={(e) => setTaskFilters({ ...taskFilters, priority: e.target.value })}
                                >
                                    <option value="">All Priority</option>
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </Form.Select>
                            </Col>
                            <Col md={2}>
                                <Form.Select
                                    value={taskFilters.assignedTo}
                                    onChange={(e) => setTaskFilters({ ...taskFilters, assignedTo: e.target.value })}
                                >
                                    <option value="">All Users</option>
                                    {users.map(user => (
                                        <option key={user._id} value={user._id}>{user.name}</option>
                                    ))}
                                </Form.Select>
                            </Col>
                            <Col md={2}>
                                <Form.Select
                                    value={taskFilters.department}
                                    onChange={(e) => setTaskFilters({ ...taskFilters, department: e.target.value })}
                                >
                                    <option value="">All Departments</option>
                                    {departments.map(dept => (
                                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                                    ))}
                                </Form.Select>
                            </Col>
                            <Col md={2}>
                                <Form.Control
                                    type="date"
                                    placeholder="Due Date From"
                                    value={taskFilters.dueDateFrom}
                                    onChange={(e) => setTaskFilters({ ...taskFilters, dueDateFrom: e.target.value })}
                                />
                            </Col>
                            <Col md={2}>
                                <Form.Control
                                    type="date"
                                    placeholder="Due Date To"
                                    value={taskFilters.dueDateTo}
                                    onChange={(e) => setTaskFilters({ ...taskFilters, dueDateTo: e.target.value })}
                                />
                            </Col>
                        </Row>
                        <Row className="mt-3">
                            <Col>
                                <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => setTaskFilters({ status: '', priority: '', assignedTo: '', department: '', dueDateFrom: '', dueDateTo: '' })}
                                >
                                    Clear Filters
                                </Button>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                {filteredTasks.length === 0 ? (
                    <Alert variant="info">No tasks found matching the filters!</Alert>
                ) : (
                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Description</th>
                                <th>Assigned To</th>
                                <th>Status</th>
                                <th>Priority</th>
                                <th>Due Date</th>
                                <th>Department</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTasks.map(task => (
                                <tr key={task._id}>
                                    <td>{task.title}</td>
                                    <td>{task.description}</td>
                                    <td>{task.assignedTo?.name || 'Unknown'}</td>
                                    <td>
                                        <Badge bg={
                                            task.status === 'Completed' ? 'success' :
                                                task.status === 'In Progress' ? 'warning' : 'secondary'
                                        }>
                                            {task.status}
                                        </Badge>
                                    </td>
                                    <td>
                                        <Badge bg={
                                            task.priority === 'High' ? 'danger' :
                                                task.priority === 'Medium' ? 'warning' : 'info'
                                        }>
                                            {task.priority || 'Medium'}
                                        </Badge>
                                    </td>
                                    <td>{task.deadline ? new Date(task.deadline).toLocaleDateString() : 'N/A'}</td>
                                    <td>{task.assignedTo?.department?.name || 'N/A'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </div>
        );
    };

    return (
        <Container className="mt-4">
            <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
                <Tab eventKey="overview" title="📊 Overview">
                    {renderOverview()}
                </Tab>
                <Tab eventKey="users" title="👥 Users">
                    {renderUsers()}
                </Tab>
                <Tab eventKey="departments" title="🏢 Departments">
                    {renderDepartments()}
                </Tab>
                <Tab eventKey="tasks" title="📋 All Tasks">
                    {renderAllTasks()}
                </Tab>
            </Tabs>

            {/* User Modal */}
            <Modal show={showUserModal} onHide={() => setShowUserModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Add New User</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Full Name</Form.Label>
                            <Form.Control
                                type="text"
                                value={newUser.name}
                                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control
                                type="email"
                                value={newUser.email}
                                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Password</Form.Label>
                            <Form.Control
                                type="password"
                                value={newUser.password}
                                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Role</Form.Label>
                            <Form.Select
                                value={newUser.role}
                                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                                required
                            >
                                <option value="">Select Role</option>
                                <option value="Employee">Employee</option>
                                <option value="Manager">Manager</option>
                                <option value="Accountant">Accountant</option>
                                <option value="Admin">Admin</option>
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Department</Form.Label>
                            <Form.Select
                                value={newUser.department}
                                onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                            >
                                <option value="">Select Department</option>
                                {departments.map(dept => (
                                    <option key={dept._id} value={dept._id}>{dept.name}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Salary ($)</Form.Label>
                            <Form.Control
                                type="number"
                                step="0.01"
                                value={newUser.salary}
                                onChange={(e) => setNewUser({ ...newUser, salary: e.target.value })}
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowUserModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleCreateUser}>Add User</Button>
                </Modal.Footer>
            </Modal>

            {/* Department Modal */}
            <Modal show={showDeptModal} onHide={() => setShowDeptModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Add New Department</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Department Name</Form.Label>
                            <Form.Control
                                type="text"
                                value={newDept.name}
                                onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                value={newDept.description}
                                onChange={(e) => setNewDept({ ...newDept, description: e.target.value })}
                                required
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowDeptModal(false)}>Cancel</Button>
                    <Button variant="success" onClick={handleCreateDept}>Add Department</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default AdminDashboard;