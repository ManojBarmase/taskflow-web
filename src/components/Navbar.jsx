import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { isAuthenticated, logout, user } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-gradient-to-r from-blue-600 to-blue-800 p-4 shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-white text-2xl font-bold">
                    TaskFlow
                </Link>
                <div className="flex space-x-4">
                    {isAuthenticated ? (
                        <>
                            <Link to="/dashboard" className="text-white hover:text-blue-200 transition duration-300">
                                Dashboard
                            </Link>
                            {user?.role === 'admin' && (
                                <Link to="/users" className="text-white hover:text-blue-200 transition duration-300">
                                    Users
                                </Link>
                            )}
                            <button
                                onClick={handleLogout}
                                className="text-white bg-red-500 hover:bg-red-600 px-3 py-1 rounded-md transition duration-300"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-white hover:text-blue-200 transition duration-300">
                                Login
                            </Link>
                            <Link to="/register" className="text-white hover:text-blue-200 transition duration-300">
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;