import React from 'react';
import { Link } from 'react-router-dom';

const TaskCard = ({ task, onDelete, onEdit, onStatusUpdate, isCreator, isAssignedToMe, isAdmin }) => {
    const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No Due Date';

    const priorityClasses = {
        low: 'text-low-priority',
        medium: 'text-medium-priority',
        high: 'text-high-priority',
    };

    const statusClasses = {
        pending: 'text-blue-600',
        completed: 'text-gray-500 line-through',
    };

    return (
        <div className={`bg-white shadow-md rounded-lg p-4 mb-4 border-l-4 ${
            task.priority === 'high' ? 'border-high-priority' :
            task.priority === 'medium' ? 'border-medium-priority' :
            'border-low-priority'
        }`}>
            <h3 className={`text-xl font-bold mb-2 ${statusClasses[task.status]}`}>
                <Link to={`/tasks/${task._id}`} className="hover:underline">
                    {task.title}
                </Link>
            </h3>
            <p className="text-gray-600 text-sm mb-1">Due: {dueDate}</p>
            <p className={`text-sm font-semibold ${priorityClasses[task.priority]} capitalize`}>Priority: {task.priority}</p>
            <p className="text-sm text-gray-700 mb-2">Status: <span className="font-semibold capitalize">{task.status}</span></p>

            {task.assignedTo && (
                 <p className="text-sm text-gray-700 mb-2">Assigned To: <span className="font-semibold">{task.assignedTo.username || 'N/A'}</span></p>
            )}

            <div className="flex space-x-2 mt-4 flex-wrap gap-2">
                {(isCreator || isAdmin) && (
                    <button
                        onClick={() => onEdit(task)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white text-sm py-1 px-3 rounded transition duration-300"
                    >
                        Edit
                    </button>
                )}
                {(isCreator || isAdmin) && (
                    <button
                        onClick={() => onDelete(task._id)}
                        className="bg-red-500 hover:bg-red-600 text-white text-sm py-1 px-3 rounded transition duration-300"
                    >
                        Delete
                    </button>
                )}
                {(isCreator || isAssignedToMe || isAdmin) && (
                    <button
                        onClick={() => onStatusUpdate(task._id, task.status)}
                        className={`py-1 px-3 rounded text-sm transition duration-300 ${
                            task.status === 'pending'
                                ? 'bg-blue-500 hover:bg-blue-600 text-white'
                                : 'bg-gray-400 hover:bg-gray-500 text-white'
                        }`}
                    >
                        Mark as {task.status === 'pending' ? 'Completed' : 'Pending'}
                    </button>
                )}
            </div>
        </div>
    );
};

export default TaskCard;