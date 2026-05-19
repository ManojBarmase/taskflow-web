import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Swal from 'sweetalert2';

const UserManagement = () => {
const [users, setUsers] = useState([]);
const [loading, setLoading] = useState(true);
const [newUser, setNewUser] = useState({ username: '', email: '', password: '', role: 'user' });
const [editingUser, setEditingUser] = useState(null);

const fetchUsers = async () => {
    try {
        const res = await api.get('/users'); // This route is protected by admin middleware
        setUsers(res.data);
    } catch (err) {
        console.error('Error fetching users:', err);
        Swal.fire('Error', err.response?.data?.msg || 'Failed to fetch users.', 'error');
    } finally {
        setLoading(false);
    }
};

useEffect(() => {
    fetchUsers();
}, []);

const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
        await api.post('/users', newUser);
        Swal.fire('Created!', 'User has been created.', 'success');
        setNewUser({ username: '', email: '', password: '', role: 'user' });
        fetchUsers();
    } catch (err) {
        console.error('Error creating user:', err);
        Swal.fire('Error!', err.response?.data?.msg || 'Could not create user.', 'error');
    }
};

const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
        const { _id, ...updateData } = editingUser; // Exclude _id from update payload
        await api.put(`/users/${_id}`, updateData);
        Swal.fire('Updated!', 'User has been updated.', 'success');
        setEditingUser(null);
        fetchUsers();
    } catch (err) {
        console.error('Error updating user:', err);
        Swal.fire('Error!', err.response?.data?.msg || 'Could not update user.', 'error');
    }
};

const handleDeleteUser = async (id) => {
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                await api.delete(`/users/${id}`);
                Swal.fire('Deleted!', 'User has been deleted.', 'success');
                fetchUsers();
            } catch (err) {
                console.error('Error deleting user:', err);
                Swal.fire('Error!', err.response?.data?.msg || 'Could not delete user.', 'error');
            }
        }
    });
};

if (loading) {
    return <div className="text-center text-2xl mt-10">Loading users...</div>;
}

return (
    <div className="py-8">
        <h1 className="text-4xl font-extrabold text-center mb-8 text-gray-900">User Management (Admin)</h1>

        {/* Create New User Form */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 max-w-xl mx-auto">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Create New User</h2>
            <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                    <label htmlFor="new-username" className="block text-sm font-medium text-gray-700">Username</label>
                    <input
                        type="text"
                        id="new-username"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                        value={newUser.username}
                        onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="new-email" className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                        type="email"
                        id="new-email"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                        value={newUser.email}
                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="new-password" className="block text-sm font-medium text-gray-700">Password</label>
                    <input
                        type="password"
                        id="new-password"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                        value={newUser.password}
                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="new-role" className="block text-sm font-medium text-gray-700">Role</label>
                    <select
                        id="new-role"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                        value={newUser.role}
                        onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
                <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition duration-300"
                >
                    Create User
                </button>
            </form>
        </div>

        {/* User List */}
        <div className="bg-white p-6 rounded-lg shadow-md max-w-3xl mx-auto">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Existing Users</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Username
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Email
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Role
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users.map((user) => (
                            <tr key={user._id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{user.username}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{user.email}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap capitalize">
                                    {editingUser && editingUser._id === user._id ? (
                                        <select
                                            value={editingUser.role}
                                            onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                                            className="block w-full border border-gray-300 rounded-md px-2 py-1"
                                        >
                                            <option value="user">User</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    ) : (
                                        <div className="text-sm text-gray-900">{user.role}</div>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    {editingUser && editingUser._id === user._id ? (
                                        <>
                                            <button
                                                onClick={handleUpdateUser}
                                                className="text-indigo-600 hover:text-indigo-900 mr-3"
                                            >
                                                Save
                                            </button>
                                            <button
                                                onClick={() => setEditingUser(null)}
                                                className="text-gray-600 hover:text-gray-900"
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                onClick={() => setEditingUser(user)}
                                                className="text-indigo-600 hover:text-indigo-900 mr-3"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(user._id)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
);
};

export default UserManagement;

