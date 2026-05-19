import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import Swal from 'sweetalert2';
import TaskForm from '../components/TaskForm'; // Re-use TaskForm for editing

const TaskDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user: currentUser } = useContext(AuthContext);
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        const fetchTask = async () => {
            try {
                const res = await api.get(`/tasks/${id}`);
                setTask(res.data);
            } catch (err) {
                console.error('Error fetching task details:', err);
                setError(err.response?.data?.msg || 'Failed to load task details.');
            } finally {
                setLoading(false);
            }
        };
        fetchTask();
    }, [id]);

    const handleUpdateTask = async (updatedData) => {
        try {
            const res = await api.put(`/tasks/${id}`, updatedData);
            setTask(res.data);
            setIsEditing(false);
            Swal.fire('Updated!', 'Task details have been updated.', 'success');
        } catch (err) {
            console.error('Error updating task:', err);
            Swal.fire('Error!', err.response?.data?.msg || 'Could not update task.', 'error');
        }
    };

    const handleDeleteTask = async () => {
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
                    await api.delete(`/tasks/${id}`);
                    Swal.fire('Deleted!', 'Task has been deleted.', 'success');
                    navigate('/dashboard'); // Go back to dashboard after deletion
                } catch (err) {
                    console.error('Error deleting task:', err);
                    Swal.fire('Error!', err.response?.data?.msg || 'Could not delete task.', 'error');
                }
            }
        });
    };

    const handleStatusToggle = async () => {
        try {
            const newStatus = task.status === 'pending' ? 'completed' : 'pending';
            const res = await api.put(`/tasks/${id}`, { status: newStatus });
            setTask(res.data); // Update local state with new status
            Swal.fire('Status Updated!', `Task marked as ${newStatus}.`, 'success');
        } catch (err) {
            console.error('Error toggling status:', err);
            Swal.fire('Error!', err.response?.data?.msg || 'Could not update task status.', 'error');
        }
    };


    if (loading) {
        return <div className="text-center text-2xl mt-10 text-gray-700">Loading task details...</div>;
    }

    if (error) {
        return <div className="text-center text-red-600 text-xl mt-10">{error}</div>;
    }

    if (!task) {
        return <div className="text-center text-gray-600 text-xl mt-10">Task not found.</div>;
    }

    const isCreator = currentUser?._id === task.user?._id;
    const isAssignedToMe = currentUser?._id === task.assignedTo?._id;
    const isAdmin = currentUser?.role === 'admin';

    const canEditOrDelete = isCreator || isAdmin;
    const canToggleStatus = isCreator || isAssignedToMe || isAdmin;

    return (
        <div className="bg-white p-8 rounded-lg shadow-xl max-w-2xl mx-auto my-8">
            <h1 className="text-4xl font-extrabold text-gray-900 mb-6 text-center">Task Details</h1>

            {isEditing ? (
                <TaskForm
                    onSubmit={handleUpdateTask}
                    initialData={task}
                    onCancel={() => setIsEditing(false)}
                />
            ) : (
                <>
                    <p className="text-gray-700 text-lg mb-2">
                        <span className="font-semibold">Title:</span> {task.title}
                    </p>
                    <p className="text-gray-700 text-lg mb-2">
                        <span className="font-semibold">Description:</span> {task.description || 'N/A'}
                    </p>
                    <p className="text-gray-700 text-lg mb-2">
                        <span className="font-semibold">Due Date:</span> {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
                    </p>
                    <p className="text-gray-700 text-lg mb-2">
                        <span className="font-semibold">Status:</span>{' '}
                        <span className={`font-semibold capitalize ${task.status === 'completed' ? 'text-green-600' : 'text-blue-600'}`}>
                            {task.status}
                        </span>
                    </p>
                    <p className="text-gray-700 text-lg mb-2">
                        <span className="font-semibold">Priority:</span>{' '}
                        <span className={`font-semibold capitalize ${
                            task.priority === 'high' ? 'text-red-600' :
                            task.priority === 'medium' ? 'text-yellow-600' :
                            'text-green-600'
                        }`}>
                            {task.priority}
                        </span>
                    </p>
                    <p className="text-gray-700 text-lg mb-2">
                        <span className="font-semibold">Created By:</span> {task.user?.username || 'N/A'}
                    </p>
                    <p className="text-gray-700 text-lg mb-4">
                        <span className="font-semibold">Assigned To:</span> {task.assignedTo?.username || 'Unassigned'}
                    </p>

                    <div className="flex flex-wrap gap-4 mt-6 justify-center">
                        {canEditOrDelete && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-md shadow-sm transition duration-300"
                            >
                                Edit Task
                            </button>
                        )}
                        {canEditOrDelete && (
                            <button
                                onClick={handleDeleteTask}
                                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md shadow-sm transition duration-300"
                            >
                                Delete Task
                            </button>
                        )}
                        {canToggleStatus && (
                            <button
                                onClick={handleStatusToggle}
                                className={`py-2 px-4 rounded-md font-bold shadow-sm transition duration-300 ${
                                    task.status === 'pending'
                                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                        : 'bg-gray-400 hover:bg-gray-500 text-white'
                                }`}
                            >
                                Mark as {task.status === 'pending' ? 'Completed' : 'Pending'}
                            </button>
                        )}
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-md shadow-sm transition duration-300"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default TaskDetails;