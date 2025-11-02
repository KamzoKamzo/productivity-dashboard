import React, { useState } from 'react';
import TaskDetail from './TaskDetail';
import './TaskList.css';

function TaskList({ tasks, onToggleTask, onUpdate }) {
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  if (tasks.length === 0) {
    return <div className="empty-state">Brak zadań. Dodaj pierwsze zadanie!</div>;
  }

  return (
    <>
      <div className="task-list">
        <h2>Lista Zadań</h2>
        {tasks.map(task => (
          <div 
            key={task.id} 
            className={`task-item ${task.completed ? 'completed' : ''}`}
            onClick={(e) => {
              // Nie otwieraj szczegółów przy kliknięciu w checkbox
              if (e.target.type !== 'checkbox') {
                setSelectedTaskId(task.id);
              }
            }}
            style={{ cursor: 'pointer' }}
          >
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => onToggleTask(task.id)}
              onClick={(e) => e.stopPropagation()}
            />
            <div className="task-content">
              <div className="task-title">{task.title}</div>
              {task.description && <div className="task-description">{task.description}</div>}
              <div className="task-meta">
                <span className={`priority-badge priority-${task.priority}`}>
                  {task.priority}
                </span>
                {task.category && <span className="category-badge">{task.category}</span>}
                {task.due_date && (
                  <span className="due-date">
                    📅 {new Date(task.due_date).toLocaleDateString('pl-PL')}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedTaskId && (
        <TaskDetail
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
          onUpdate={onUpdate}
        />
      )}
    </>
  );
}

export default TaskList;
