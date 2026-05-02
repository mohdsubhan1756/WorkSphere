import React, { useState, useEffect } from 'react';
import { Container, Button, Form, Modal, Card, Row, Col, Alert, Badge } from 'react-bootstrap';
import API from '../services/api';

const ManagerDashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [activeView, setActiveView] = useState('tasks');
    const [showCreateTask, setShowCreateTask] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', description: '', assignedTo: '', deadline: '', priority: 'Medium' });
    const user = JSON.parse(localStorage.getItem('user'));

    // Filter states
    const [taskFilters, setTaskFilters] = useState({ status: '', priority: '', assignedTo: '', dueDateFrom: '', dueDateTo: '' });
    const [memberFilters, setMemberFilters] = useState({ department: '', joinDateFrom: '', joinDateTo: '' });

    useEffect(() => {
        fetchTasks();
        fetchUsers();
        fetchDepartments();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await API.get('/tasks');
            // For manager, show all tasks (or filter by department if needed)
            setTasks(res.data);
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

    const fetchDepartments = async () => {
        try {
            const res = await API.get('/departments');
            setDepartments(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateTask = async () => {
        try {
            await API.post('/tasks', {
                ...newTask,
                assignedBy: user.id,
                status: 'Pending'
            });
            setShowCreateTask(false);
            setNewTask({ title: '', description: '', assignedTo: '', deadline: '', priority: 'Medium' });
            fetchTasks();
        } catch (err) {
            console.error(err);
        }
    };

    const updateTaskStatus = async (id, status) => {
        try {
            await API.put(`/tasks/${id}`, { status });
            fetchTasks();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteTask = async (id) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await API.delete(`/tasks/${id}`);
                fetchTasks();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const getStatusBadge = (status) => {
        const variants = {
            'Completed': 'success',
            'In Progress': 'warning',
            'Pending': 'secondary'
        };
        return <Badge bg={variants[status] || 'secondary'}>{status}</Badge>;
    };

    const getPriorityBadge = (priority) => {
        const variants = {
            'High': 'danger',
            'Medium': 'warning',
            'Low': 'info'
        };
        return <Badge bg={variants[priority] || 'secondary'}>{priority}</Badge>;
    };

    // Filter functions
    const getFilteredTasks = () => {
        return tasks.filter(task => {
            if (taskFilters.status && task.status !== taskFilters.status) return false;
            if (taskFilters.priority && task.priority !== taskFilters.priority) return false;
            if (taskFilters.assignedTo && task.assignedTo._id !== taskFilters.assignedTo) return false;
            if (taskFilters.dueDateFrom && task.deadline && new Date(task.deadline) < new Date(taskFilters.dueDateFrom)) return false;
            if (taskFilters.dueDateTo && task.deadline && new Date(task.deadline) > new Date(taskFilters.dueDateTo)) return false;
            return true;
        });
    };

    const getFilteredTeamMembers = () => {
        const departmentUsers = users.filter(u => u.role === 'Employee');
        return departmentUsers.filter(user => {
            if (memberFilters.department && user.department?._id !== memberFilters.department) return false;
            if (memberFilters.joinDateFrom && new Date(user.createdAt) < new Date(memberFilters.joinDateFrom)) return false;
            if (memberFilters.joinDateTo && new Date(user.createdAt) > new Date(memberFilters.joinDateTo)) return false;
            return true;
        });
    };

    const renderTasks = () => {
        const filteredTasks = getFilteredTasks();

        return (
            <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3>📋 All Tasks</h3>
                    <Button variant="primary" onClick={() => setShowCreateTask(true)}>
                        ➕ Create Task
                    </Button>
                </div>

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
                            <Col md={3}>
                                <Form.Select
                                    value={taskFilters.assignedTo}
                                    onChange={(e) => setTaskFilters({ ...taskFilters, assignedTo: e.target.value })}
                                >
                                    <option value="">All Employees</option>
                                    {users.filter(u => u.role === 'Employee').map(u => (
                                        <option key={u._id} value={u._id}>{u.name}</option>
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
                            <Col md={1}>
                                <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => setTaskFilters({ status: '', priority: '', assignedTo: '', dueDateFrom: '', dueDateTo: '' })}
                                >
                                    Clear
                                </Button>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                {filteredTasks.length === 0 ? (
                    <Alert variant="info">No tasks found matching the filters!</Alert>
                ) : (
                    <Row>
                        {filteredTasks.map(task => (
                            <Col md={6} lg={4} key={task._id} className="mb-3">
                                <Card className={`task-card ${task.status.toLowerCase().replace(' ', '')}`}>
                                    <Card.Header className="d-flex justify-content-between align-items-center">
                                        <h5 className="mb-0">{task.title}</h5>
                                        {getPriorityBadge(task.priority || 'Medium')}
                                    </Card.Header>
                                    <Card.Body>
                                        <p className="mb-2"><strong>Description:</strong> {task.description}</p>
                                        <p className="mb-2"><strong>Assigned to:</strong> {task.assignedTo?.name || 'Unknown'}</p>
                                        <p className="mb-2"><strong>Status:</strong> {getStatusBadge(task.status)}</p>
                                        <p className="mb-3"><strong>Due Date:</strong> {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'N/A'}</p>
                                        <div className="d-flex gap-2">
                                            <Button
                                                variant="outline-primary"
                                                size="sm"
                                                onClick={() => updateTaskStatus(task._id, task.status === 'Pending' ? 'In Progress' : task.status === 'In Progress' ? 'Completed' : 'Pending')}
                                            >
                                                Update Status
                                            </Button>
                                            <Button
                                                variant="outline-danger"
                                                size="sm"
                                                onClick={() => deleteTask(task._id)}
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}
            </div>
        );
    };

    const renderTeamMembers = () => {
        const filteredMembers = getFilteredTeamMembers();

        return (
            <div>
                <h3>👥 Team Members</h3>

                {/* Member Filters */}
                <Card className="mb-4">
                    <Card.Header>
                        <h5 className="mb-0">🔍 Filter Team Members</h5>
                    </Card.Header>
                    <Card.Body>
                        <Row className="g-3">
                            <Col md={4}>
                                <Form.Select
                                    value={memberFilters.department}
                                    onChange={(e) => setMemberFilters({ ...memberFilters, department: e.target.value })}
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
                                    value={memberFilters.joinDateFrom}
                                    onChange={(e) => setMemberFilters({ ...memberFilters, joinDateFrom: e.target.value })}
                                />
                            </Col>
                            <Col md={3}>
                                <Form.Control
                                    type="date"
                                    placeholder="Join Date To"
                                    value={memberFilters.joinDateTo}
                                    onChange={(e) => setMemberFilters({ ...memberFilters, joinDateTo: e.target.value })}
                                />
                            </Col>
                            <Col md={2}>
                                <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => setMemberFilters({ department: '', joinDateFrom: '', joinDateTo: '' })}
                                >
                                    Clear
                                </Button>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                {filteredMembers.length === 0 ? (
                    <Alert variant="info">No team members found matching the filters!</Alert>
                ) : (
                    <Row>
                        {filteredMembers.map(member => {
                            const memberTasks = tasks.filter(t => t.assignedTo._id === member._id);
                            const completedTasks = memberTasks.filter(t => t.status === 'Completed').length;

                            return (
                                <Col md={6} lg={4} key={member._id} className="mb-3">
                                    <Card>
                                        <Card.Body className="text-center">
                                            <h5>{member.name}</h5>
                                            <p className="text-muted">{member.department?.name || 'No Department'}</p>
                                            <div className="mt-3">
                                                <div className="mb-2">
                                                    <strong>Tasks Assigned:</strong> {memberTasks.length}
                                                </div>
                                                <div className="mb-2">
                                                    <strong>Tasks Completed:</strong> <span className="text-success">{completedTasks}</span>
                                                </div>
                                                <div>
                                                    <strong>Join Date:</strong> {member.createdAt ? new Date(member.createdAt).toLocaleDateString() : 'N/A'}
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

    const renderTeamAnalytics = () => {
        const departmentUsers = users.filter(u => u.role === 'Employee');
        const completed = tasks.filter(t => t.status === 'Completed').length;
        const inProgress = tasks.filter(t => t.status === 'In Progress').length;
        const pending = tasks.filter(t => t.status === 'Pending').length;

        return (
            <div>
                <h3>📊 Team Analytics</h3>
                <Row className="mb-4">
                    <Col md={3}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4>{departmentUsers.length}</h4>
                                <p className="text-muted">Team Members</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4>{tasks.length}</h4>
                                <p className="text-muted">Total Tasks</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-success">{completed}</h4>
                                <p className="text-muted">Completed</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-warning">{inProgress}</h4>
                                <p className="text-muted">In Progress</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-secondary">{pending}</h4>
                                <p className="text-muted">Pending</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6}>
                        <Card className="text-center">
                            <Card.Body>
                                <h2 className="text-primary">{tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0}%</h2>
                                <p className="text-muted">Team Productivity</p>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </div>
        );
    };

    return (
        <Container className="mt-4">
            <Row className="mb-4">
                <Col>
                    <div className="d-flex gap-2 flex-wrap">
                        <Button variant={activeView === 'tasks' ? 'primary' : 'outline-primary'} onClick={() => setActiveView('tasks')}>
                            📋 All Tasks
                        </Button>
                        <Button variant={activeView === 'create' ? 'primary' : 'outline-primary'} onClick={() => setActiveView('create')}>
                            ➕ Create Task
                        </Button>
                        <Button variant={activeView === 'members' ? 'primary' : 'outline-primary'} onClick={() => setActiveView('members')}>
                            👥 Team Members
                        </Button>
                        <Button variant={activeView === 'analytics' ? 'primary' : 'outline-primary'} onClick={() => setActiveView('analytics')}>
                            📊 Team Analytics
                        </Button>
                    </div>
                </Col>
            </Row>

            {activeView === 'tasks' && renderTasks()}
            {activeView === 'members' && renderTeamMembers()}
            {activeView === 'analytics' && renderTeamAnalytics()}

            {/* Create Task Modal */}
            <Modal show={showCreateTask} onHide={() => setShowCreateTask(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Create New Task</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Task Title</Form.Label>
                            <Form.Control
                                type="text"
                                value={newTask.title}
                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                value={newTask.description}
                                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Assign To</Form.Label>
                            <Form.Select
                                value={newTask.assignedTo}
                                onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                                required
                            >
                                <option value="">Select Employee</option>
                                {users.filter(u => u.role === 'Employee').map(u => (
                                    <option key={u._id} value={u._id}>{u.name}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Priority</Form.Label>
                            <Form.Select
                                value={newTask.priority}
                                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Due Date</Form.Label>
                            <Form.Control
                                type="date"
                                value={newTask.deadline}
                                onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowCreateTask(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleCreateTask}>Create Task</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default ManagerDashboard;