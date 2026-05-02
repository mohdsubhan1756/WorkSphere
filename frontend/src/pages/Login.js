import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Form, Button, Alert, Card } from 'react-bootstrap';
import API from '../services/api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await API.post('/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            navigate('/dashboard');
        } catch (err) {
            setError('Invalid credentials');
        }
    };

    return (
        <Container className="mt-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <Card>
                        <Card.Header>
                            <h2 className="text-center">Login to WorkSphere</h2>
                        </Card.Header>
                        <Card.Body>
                            <Alert variant="info">
                                <strong>Note:</strong> Role is automatically determined from your user account. Use the credentials below to login as different roles.
                            </Alert>
                            {error && <Alert variant="danger">{error}</Alert>}
                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Email</Form.Label>
                                    <Form.Control
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </Form.Group>
                                <Button type="submit" className="w-100">Login</Button>
                            </Form>
                        </Card.Body>
                    </Card>

                    <Card className="mt-4">
                        <Card.Header>
                            <h5>Default Test Accounts</h5>
                        </Card.Header>
                        <Card.Body>
                            <div className="row">
                                <div className="col-md-6">
                                    <strong>Admin:</strong><br />
                                    Email: admin@worksphere.com<br />
                                    Password: admin123
                                </div>
                                <div className="col-md-6">
                                    <strong>Manager:</strong><br />
                                    Email: manager@worksphere.com<br />
                                    Password: manager123
                                </div>
                            </div>
                            <div className="row mt-3">
                                <div className="col-md-6">
                                    <strong>Employee:</strong><br />
                                    Email: employee@worksphere.com<br />
                                    Password: employee123
                                </div>
                                <div className="col-md-6">
                                    <strong>Accountant:</strong><br />
                                    Email: accountant@worksphere.com<br />
                                    Password: accountant123
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </div>
            </div>
        </Container>
    );
};

export default Login;