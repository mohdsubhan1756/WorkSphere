import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            switch (user.role) {
                case 'Admin':
                    navigate('/admin');
                    break;
                case 'Manager':
                    navigate('/manager');
                    break;
                case 'Employee':
                    navigate('/employee');
                    break;
                case 'Accountant':
                    navigate('/accountant');
                    break;
                default:
                    navigate('/');
            }
        } else {
            navigate('/');
        }
    }, [navigate]);

    return <div>Loading...</div>;
};

export default Dashboard;