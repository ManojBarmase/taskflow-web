import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';


const TaskForm = ({ onSubmit, initialData = {}, onCancel }) => {
   // List of users for assignment

    // Ensure initialData is an object to prevent errors
    const data = initialData || {};
    const { user: currentUser } = useContext(AuthContext); // Access 'user' and rename it

    const [title, setTitle] = useState(data.title || ''); // Use 'data' here
    const [description, setDescription] = useState(data.description || '');
    const [dueDate, setDueDate] = useState(
        data.dueDate ? new Date(data.dueDate).toISOString().split('T')[0] : ''
    );
    const [priority, setPriority] = useState(data.priority || 'medium');
    const [assignedTo, setAssignedTo] = useState(data.assignedTo?._id || '');
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                // Fetch users for assignment dropdown. Backend handles role-based filtering.
                const res = await api.get('/tasks/users/assign');
                setUsers(res.data);
            } catch (err) {
                console.error('Error fetching users for assignment:', err);
            }
        };
        fetchUsers();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ title, description, dueDate, priority, assignedTo: assignedTo === '' ? null : assignedTo });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
                <input
                    type="text"
                    id="title"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
            </div>
            <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                    id="description"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows="3"
                ></textarea>
            </div>
            <div>
                <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">Due Date</label>
                <input
                    type="date"
                    id="dueDate"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                />
            </div>
            <div>
                <label htmlFor="priority" className="block text-sm font-medium text-gray-700">Priority</label>
                <select
                    id="priority"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
            </div>
            {/* Show assignedTo dropdown only if current user is admin */}
            {currentUser?.role === 'admin' && (
                <div>
                    <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-700">Assign To</label>
                    <select
                        id="assignedTo"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                    >
                        <option value="">Select User (Optional)</option>
                        {users.map(u => (
                            <option key={u._id} value={u._id}>{u.username}</option>
                        ))}
                    </select>
                </div>
            )}
            <div className="flex justify-end space-x-2 mt-4">
                <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md shadow-sm transition duration-300"
                >
                    {data._id ? 'Update Task' : 'Add Task'}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-md shadow-sm transition duration-300"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
};

export default TaskForm;