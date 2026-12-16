
import { useState } from 'react';

function TaskItem({ task, onStatusChange, onDelete, onUpdate }) {
    const [isEditing, setIsEditing] = useState(false);

    const [title, setTitle] = useState(task.title);
    const [description, setDescription] = useState(task.description);
    const [status, setStatus] = useState(task.status);

    let statusClass = '';

    if (task.status === 'pending') {
        statusClass = 'status-pending';
    } else if (task.status === 'completed') {
        statusClass = 'status-completed';
    } else if (task.status === 'in_progress') {
        statusClass = 'status-progress';
    }

    const handleSave = () => {
        onUpdate(task.id, {
            title,
            description,
            status
        });

        setIsEditing(false);
    };

    return (
        <div className="task-item">

            {isEditing ? (
                <div className="edit-form">
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Task title"
                    />

                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Description"
                    />

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>

                    <button onClick={handleSave}>Save Changes</button>

                    <button onClick={() => setIsEditing(false)}>
                        Cancel
                    </button>
                </div>
            ) : (
                <>
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>

                    <div className="task-status-row">
                        <span className={`task-status ${statusClass}`}>
                            {task.status.replace('_', ' ')}
                        </span>

                        <div className="status-control">
                            <label>Change status</label>

                            <select
                                value={task.status}
                                onChange={(e) =>
                                    onStatusChange(task.id, e.target.value)
                                }
                            >
                                <option value="pending">Pending</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>
                    </div>

                    <button
                        className="edit-button"
                        onClick={() => setIsEditing(true)}
                    >
                        Edit
                    </button>

                    <button
                        className="delete-button"
                        onClick={() => onDelete(task.id)}
                    >
                        Delete
                    </button>
                </>
            )}

        </div>
    );
}

export default TaskItem;
