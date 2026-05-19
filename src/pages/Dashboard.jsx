import React, { useState, useEffect, useContext, useCallback } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';
import Pagination from '../components/Pagination';
import Swal from 'sweetalert2';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null); // For editing existing tasks

    const priorityListOrder = ['high', 'medium', 'low'];
    const prioritySectionColors = {
        low: 'bg-green-100 border-green-400',
        medium: 'bg-yellow-100 border-yellow-400',
        high: 'bg-red-100 border-red-400',
    };
    const priorityTitleColors = {
        low: 'text-green-700',
        medium: 'text-yellow-700',
        high: 'text-red-700',
    };

    const fetchTasks = useCallback(async (page = 1) => {
        try {
            const res = await api.get(`/tasks?page=${page}&limit=5`); // 5 tasks per page
            setTasks(res.data.tasks);
            setCurrentPage(res.data.currentPage);
            setTotalPages(res.data.totalPages);
        } catch (err) {
            console.error('Error fetching tasks:', err);
            Swal.fire('Error', 'Failed to fetch tasks.', 'error');
        }
    }, []);

    useEffect(() => {
        if (user) { // Only fetch tasks if user is loaded
            fetchTasks();
        }
    }, [user, fetchTasks]);

    const handleTaskSubmit = async (taskData) => {
        try {
            if (editingTask) {
                await api.put(`/tasks/${editingTask._id}`, taskData);
                Swal.fire('Updated!', 'Task has been updated.', 'success');
            } else {
                await api.post('/tasks', taskData);
                Swal.fire('Created!', 'Task has been created.', 'success');
            }
            setShowTaskForm(false);
            setEditingTask(null);
            fetchTasks(currentPage); // Refresh tasks on current page
        } catch (err) {
            console.error('Error saving task:', err);
            Swal.fire('Error!', err.response?.data?.msg || 'Could not save task.', 'error');
        }
    };

    const handleDeleteTask = async (id) => {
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
                    fetchTasks(currentPage); // Refresh tasks
                } catch (err) {
                    console.error('Error deleting task:', err);
                    Swal.fire('Error!', err.response?.data?.msg || 'Could not delete task.', 'error');
                }
            }
        });
    };

    const handleEditTask = (task) => {
        setEditingTask(task);
        setShowTaskForm(true);
    };

    const handleStatusUpdate = async (id, currentStatus) => {
        try {
            const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
            await api.put(`/tasks/${id}`, { status: newStatus });
            Swal.fire('Status Updated!', `Task marked as ${newStatus}.`, 'success');
            fetchTasks(currentPage); // Refresh tasks
        } catch (err) {
            console.error('Error updating status:', err);
            Swal.fire('Error!', err.response?.data?.msg || 'Could not update task status.', 'error');
        }
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        fetchTasks(page);
    };

    // Group tasks by priority
    const tasksByPriority = tasks.reduce((acc, task) => {
        if (!acc[task.priority]) {
            acc[task.priority] = [];
        }
        acc[task.priority].push(task);
        return acc;
    }, {});

    return (
        <div className="py-8">
            <h1 className="text-4xl font-extrabold text-center mb-8 text-gray-900">Welcome, {user?.username}!</h1>
            <button
                onClick={() => {
                    setShowTaskForm(true);
                    setEditingTask(null);
                }}
                className="mb-8 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition duration-300 block mx-auto"
            >
                Create New Task
            </button>

            {showTaskForm && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-lg overflow-y-auto max-h-[90vh]">
                        <h2 className="text-2xl font-semibold mb-6 text-gray-800">
                            {editingTask ? 'Edit Task' : 'Create New Task'}
                        </h2>
                        <TaskForm
                            onSubmit={handleTaskSubmit}
                            initialData={editingTask}
                            onCancel={() => {
                                setShowTaskForm(false);
                                setEditingTask(null);
                            }}
                        />
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                {priorityListOrder.map(priority => (
                    <div key={priority} className={`border-2 rounded-lg p-6 shadow-sm ${prioritySectionColors[priority]}`}>
                        <h2 className={`text-2xl font-bold mb-4 capitalize ${priorityTitleColors[priority]} border-b-2 pb-2 mb-4`}>
                            {priority} Priority
                        </h2>
                        {tasksByPriority[priority]?.length > 0 ? (
                            <div className="space-y-4">
                                {tasksByPriority[priority]
                                    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)) // Sort tasks within priority by due date
                                    .map(task => (
                                    <TaskCard
                                        key={task._id}
                                        task={task}
                                        onDelete={handleDeleteTask}
                                        onEdit={handleEditTask}
                                        onStatusUpdate={handleStatusUpdate}
                                        isCreator={user?._id === task.user?._id}
                                        isAssignedToMe={user?._id === task.assignedTo?._id}
                                        isAdmin={user?.role === 'admin'}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-600 italic">No {priority} priority tasks.</p>
                        )}
                    </div>
                ))}
            </div>

            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
            />
        </div>
    );
};

export default Dashboard;