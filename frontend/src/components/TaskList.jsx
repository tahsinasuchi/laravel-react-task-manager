import { useEffect, useState } from 'react';
import api from '../services/api';
import '../App.css';

import TaskItem from './TaskItem';
import TaskForm from './TaskForm';

function TaskList() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notification, setNotification] = useState({
            message: '',
            type: ''
        });
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [sortOrder, setSortOrder] = useState('newest');

    const tasksPerPage = 5;

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await api.get('/tasks');
                setTasks(response.data);
            } catch (error) {
                console.error(error);
                setError('Could not load tasks.');
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, []);

    useEffect(() => {
            setCurrentPage(1);
        }, [search, filterStatus, sortOrder]);

    const handleTaskCreated = (newTask) => {
        setTasks((previousTasks) => [
            ...previousTasks,
            newTask
        ]);

        showNotification('Task created successfully!', 'success');
    };

    const showNotification = (message, type = 'success') => {
        setNotification({
            message,
            type
        });
    };

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            const response = await api.put(`/tasks/${taskId}`, {
                status: newStatus
            });

            setTasks((previousTasks) =>
                previousTasks.map((task) =>
                    task.id === taskId ? response.data : task
                )
            );

            showNotification('Task status updated successfully!', 'success');

        } catch (error) {
            console.error('Update error:', error);
            showNotification('Could not update task status.', 'error');
        }
    };


    const handleDelete = async (taskId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this task?'
        );

        if (!confirmed) return;

        try {
            await api.delete(`/tasks/${taskId}`);

            setTasks((previousTasks) =>
                previousTasks.filter((task) => task.id !== taskId)
            );
            showNotification('Task deleted successfully!', 'success');

        } catch (error) {
            console.error('Delete error:', error);
            showNotification('Could not delete task.', 'error');
        }
    };

    const filteredTasks = tasks.filter((task) => {
        const matchesSearch = task.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus =
            filterStatus === 'all' ||
            task.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const sortedTasks = [...filteredTasks].sort((a, b) => {
        const dateA = new Date(a.created_at);
        const dateB = new Date(b.created_at);

        return sortOrder === 'newest'
            ? dateB - dateA
            : dateA - dateB;
    });

    const indexOfLastTask = currentPage * tasksPerPage;
    const indexOfFirstTask = indexOfLastTask - tasksPerPage;

    const currentTasks = sortedTasks.slice(
        indexOfFirstTask,
        indexOfLastTask
    );

    const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);

    useEffect(() => {
            if (totalPages > 0 && currentPage > totalPages) {
                setCurrentPage(totalPages);
            }
        }, [currentPage, totalPages]);

    const totalTasks = tasks.length;

    const pendingTasks = tasks.filter(
        (task) => task.status === 'pending'
    ).length;

    const inProgressTasks = tasks.filter(
        (task) => task.status === 'in_progress'
    ).length;

    const completedTasks = tasks.filter(
        (task) => task.status === 'completed'
    ).length;

    const completionPercentage = totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100);

    const handleUpdate = async (taskId, updatedData) => {
    try {
        const response = await api.put(
            `/tasks/${taskId}`,
            updatedData
        );

        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                task.id === taskId ? response.data : task
            )
        );

        showNotification('Task updated successfully!', 'success');

    } catch (error) {
        console.error('Update error:', error);
        showNotification('Could not update task.', 'error');
    }
    };

    if (loading) {
        return <p>Loading tasks...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }


    return (
        <div>
            {notification.message && (
            <div className={`notification ${notification.type}`}>
                {notification.message}
                <button onClick={() => setNotification({
                    message: '',
                    type: ''
                })}>
                    ×
                </button>
            </div>
        )}

            <div className="dashboard">
                <div className="dashboard-card">
                    <h3>Total Tasks</h3>
                    <p>{totalTasks}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Pending</h3>
                    <p>{pendingTasks}</p>
                </div>

                <div className="dashboard-card">
                    <h3>In Progress</h3>
                    <p>{inProgressTasks}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Completed</h3>
                    <p>{completedTasks}</p>
                </div>

                <div className="completion-card">
                    <h3>Task Completion</h3>
                    <p>{completionPercentage}%</p>

                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${completionPercentage}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            <TaskForm onTaskCreated={handleTaskCreated} />

            <h2>My Tasks</h2>

            <div className="task-filters">
                <input
                    type="text"
                    placeholder="Search tasks..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                >
                    <option value="all">All Tasks</option>
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>

                <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                </select>
            </div>
            


            {currentTasks.map((task) => (
                <TaskItem
                    key={task.id}
                    task={task}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDelete}
                    onUpdate={handleUpdate}
                />
            ))}

            <div className="pagination">
                <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                >
                    Previous
                </button>

                <span>Page {currentPage} of {totalPages || 1}</span>

                <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage >= totalPages || totalPages === 0}
                >
                    Next
                </button>
            </div>
            
        </div>
    );
}

export default TaskList;
