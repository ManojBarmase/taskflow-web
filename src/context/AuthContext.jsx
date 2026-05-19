import React, { createContext, useState, useEffect } from 'react';
import api from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    // console.log(token+" hi this is manoj");
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadUser = async () => {
        if (token) {
            try {
                const res = await api.get('/auth/me');
                setUser(res.data);
                setIsAuthenticated(true);
            } catch (err) {
                // If token is invalid or expired, clear it
                localStorage.removeItem('token');
                setToken(null);
                setUser(null);
                setIsAuthenticated(false);
                console.error('Failed to load user or token expired:', err);
            }
        }
        setLoading(false);
    };

    useEffect(() => {
        loadUser();
    }, [token]); // Rerun when token changes (login/logout)

    const login = async (email, password) => {
        try {
            const res = await api.post('/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            setToken(res.data.token); // This will trigger useEffect to load user
            return true;
        } catch (err) {
            console.error('Login failed:', err.response?.data?.msg || err.message);
            Swal.fire('Error', err.response?.data?.msg || 'Login failed', 'error');
            return false;
        }
    };

    const register = async (username, email, password) => {
        try {
            const res = await api.post('/auth/register', { username, email, password });
            localStorage.setItem('token', res.data.token);
            setToken(res.data.token); // This will trigger useEffect to load user
            return true;
        } catch (err) {
            console.error('Registration failed:', err.response?.data?.msg || err.message);
            Swal.fire('Error', err.response?.data?.msg || 'Registration failed', 'error');
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setIsAuthenticated(false);
        Swal.fire('Logged Out', 'You have been successfully logged out.', 'info');
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, loading, login, register, logout, token }}>
            {children}
        </AuthContext.Provider>
    );
};