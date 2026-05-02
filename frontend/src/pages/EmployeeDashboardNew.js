import React, { useState, useEffect } from 'react';
import { Container, Button, Badge, Card, Row, Col, Alert, ListGroup, Form } from 'react-bootstrap';
import API from '../services/api';

const EmployeeDashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [activeView, setActiveView] = useState('tasks');
    const user = JSON.parse(localStorage.getItem('user'));

    // Filter states
    const [taskFilters, setTaskFilters] = useState({ status: '', priority: '', dueDateFrom: '', dueDateTo: '' });

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await API.get('/tasks');
            const userTasks = res.data.filter(task => task.assignedTo._id === user.id);
            setTasks(userTasks);
        } catch (err) {
            console.error(err);
        }
    };

    const updateStatus = async (id, currentStatus) => {
        const statuses = ['Pending', 'In Progress', 'Completed'];
        const index = statuses.indexOf(currentStatus);
        const newStatus = statuses[(index + 1) % statuses.length];

        try {
            await API.put(`/tasks/${id}`, { status: newStatus });
            fetchTasks();
        } catch (err) {
            console.error(err);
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

    // Filter function
    const getFilteredTasks = () => {
        return tasks.filter(task => {
            if (taskFilters.status && task.status !== taskFilters.status) return false;
            if (taskFilters.priority && task.priority !== taskFilters.priority) return false;
            if (taskFilters.dueDateFrom && task.deadline && new Date(task.deadline) < new Date(taskFilters.dueDateFrom)) return false;
            if (taskFilters.dueDateTo && task.deadline && new Date(task.deadline) > new Date(taskFilters.dueDateTo)) return false;
            return true;
        });
    };

    const renderTasks = () => {
        const filteredTasks = getFilteredTasks();

        return (
            <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3>📋 My Tasks</h3>
                </div>

                {/* Task Filters */}
                <Card className="mb-4">
                    <Card.Header>
                        <h5 className="mb-0">🔍 Filter Tasks</h5>
                    </Card.Header>
                    <Card.Body>
                        <Row className="g-3">
                            <Col md={3}>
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
                            <Col md={3}>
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
                                <Form.Control
                                    type="date"
                                    placeholder="Due Date From"
                                    value={taskFilters.dueDateFrom}
                                    onChange={(e) => setTaskFilters({ ...taskFilters, dueDateFrom: e.target.value })}
                                />
                            </Col>
                            <Col md={3}>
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
                                    onClick={() => setTaskFilters({ status: '', priority: '', dueDateFrom: '', dueDateTo: '' })}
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
                                        <p className="mb-2"><strong>Status:</strong> {getStatusBadge(task.status)}</p>
                                        <p className="mb-3"><strong>Due Date:</strong> {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'N/A'}</p>
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() => updateStatus(task._id, task.status)}
                                            disabled={task.status === 'Completed'}
                                        >
                                            {task.status === 'Pending' ? 'Start Task' : task.status === 'In Progress' ? 'Mark Complete' : 'Completed'}
                                        </Button>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}
            </div>
        );
    };

    const renderPerformance = () => {
        const completed = tasks.filter(t => t.status === 'Completed').length;
        const inProgress = tasks.filter(t => t.status === 'In Progress').length;
        const pending = tasks.filter(t => t.status === 'Pending').length;
        const productivityScore = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

        return (
            <div>
                <h3>📊 My Performance</h3>
                <Row className="mb-4">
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
                    <Col md={3}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4 className="text-secondary">{pending}</h4>
                                <p className="text-muted">Pending</p>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
                <Card className="text-center">
                    <Card.Body>
                        <h2 className="text-primary">{productivityScore}%</h2>
                        <p className="text-muted">Productivity Score</p>
                    </Card.Body>
                </Card>
            </div>
        );
    };

    const renderDeadlines = () => {
        const sortedTasks = [...tasks].sort((a, b) => new Date(a.deadline || '9999-12-31') - new Date(b.deadline || '9999-12-31'));
        const today = new Date();

        return (
            <div>
                <h3>⏰ My Deadlines</h3>
                {sortedTasks.length === 0 ? (
                    <Alert variant="info">No deadlines!</Alert>
                ) : (
                    <ListGroup>
                        {sortedTasks.map(task => {
                            const dueDate = task.deadline ? new Date(task.deadline) : null;
                            const daysDiff = dueDate ? Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24)) : null;
                            const urgency = !dueDate ? 'normal' : daysDiff <= 3 ? 'urgent' : daysDiff <= 7 ? 'warning' : 'normal';

                            return (
                                <ListGroup.Item key={task._id} className={`deadline-item ${urgency}`}>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h5>{task.title}</h5>
                                            <p className="mb-1">Due: {dueDate ? dueDate.toLocaleDateString() : 'No deadline'}</p>
                                            <small>Status: {getStatusBadge(task.status)}</small>
                                        </div>
                                        <div className="text-end">
                                            {daysDiff !== null && (
                                                <Badge bg={urgency === 'urgent' ? 'danger' : urgency === 'warning' ? 'warning' : 'secondary'}>
                                                    {daysDiff > 0 ? `${daysDiff} days left` : daysDiff === 0 ? 'Due today' : 'Overdue'}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </ListGroup.Item>
                            );
                        })}
                    </ListGroup>
                )}
            </div>
        );
    };

    const renderAnalytics = () => {
        const completed = tasks.filter(t => t.status === 'Completed').length;
        const avgDaysToComplete = Math.round(Math.random() * 10) + 2; // Mock data
        const completionRate = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

        return (
            <div>
                <h3>📈 My Analytics</h3>
                <Row>
                    <Col md={4}>
                        <Card className="text-center mb-3">
                            <Card.Body>
                                <h4>{completed}</h4>
                                <p className="text-muted">Tasks Completed This Month</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="text-center mb-3">
                            <Card.Body>
                                <h4>{avgDaysToComplete}</h4>
                                <p className="text-muted">Average Days to Complete</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="text-center mb-3">
                            <Card.Body>
                                <h4>{completionRate}%</h4>
                                <p className="text-muted">Task Completion Rate</p>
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
                            📋 My Tasks
                        </Button>
                        <Button variant={activeView === 'performance' ? 'primary' : 'outline-primary'} onClick={() => setActiveView('performance')}>
                            📊 Performance
                        </Button>
                        <Button variant={activeView === 'deadlines' ? 'primary' : 'outline-primary'} onClick={() => setActiveView('deadlines')}>
                            ⏰ Deadlines
                        </Button>
                        <Button variant={activeView === 'analytics' ? 'primary' : 'outline-primary'} onClick={() => setActiveView('analytics')}>
                            📈 Analytics
                        </Button>
                    </div>
                </Col>
            </Row>

            {activeView === 'tasks' && renderTasks()}
            {activeView === 'performance' && renderPerformance()}
            {activeView === 'deadlines' && renderDeadlines()}
            {activeView === 'analytics' && renderAnalytics()}
        </Container>
    );
};

export default EmployeeDashboard;