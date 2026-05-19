import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';

import Navbar from './components/Navbar';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TaskDetails from './pages/TaskDetails';
import UserManagement from './pages/UserManagement';

const PrivateRoute = ({ children, roles = [] }) => {
    const { isAuthenticated, loading, user } = useContext(AuthContext);

    if (loading) {
        return <div className="text-center text-xl mt-10">Loading...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    if (roles.length > 0 && !roles.includes(user.role)) {
        // Redirect to dashboard if not authorized for specific role
        return <Navigate to="/dashboard" />;
    }

    return children;
};

function App() {
    return (
        <div className="min-h-screen bg-gray-100 flex flex-col">
            <Navbar />
            <main className="container mx-auto p-4 flex-grow">
                <Routes>
                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<Login />} />
                    <Route
                        path="/dashboard"
                        element={
                            <PrivateRoute>
                                <Dashboard />
                            </PrivateRoute>
                        }
                    />
                     <Route
                        path="/tasks/:id"
                        element={
                            <PrivateRoute>
                                <TaskDetails />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/users"
                        element={
                            <PrivateRoute roles={['admin']}>
                                <UserManagement />
                            </PrivateRoute>
                        }
                    />
                    {/* Default route */}
                    <Route path="/" element={<Navigate to="/dashboard" />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;