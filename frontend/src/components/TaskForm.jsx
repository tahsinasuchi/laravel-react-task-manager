
import { useState } from 'react';
import api from '../services/api';

function TaskForm({ onTaskCreated }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('pending');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await api.post('/tasks', {
                title,
                description,
                status
            });

            onTaskCreated(response.data);

            setTitle('');
            setDescription('');
            setStatus('pending');

        } catch (error) {
            console.error(error);
            setError('Could not create task. Please try again.');
        }
    };

    return (
        <div className='task-form'>
            <h2>Add New Task</h2>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Task title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <textarea
                    placeholder="Task description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                />

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>

                <button type="submit">Add Task</button>
            </form>

            {error && <p>{error}</p>}
        </div>
    );
}

export default TaskForm;
