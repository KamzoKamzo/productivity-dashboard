import React, { useState, useEffect } from 'react';
import './TaskDetail.css';

function TaskDetail({ taskId, onClose, onUpdate }) {
  const [task, setTask] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchTaskDetail();
  }, [taskId]);

  const fetchTaskDetail = async () => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`);
      const data = await response.json();
      setTask(data);
      setFormData(data);
    } catch (error) {
      console.error('Błąd pobierania szczegółów zadania:', error);
    }
  };

  const handleSave = async () => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const updatedTask = await response.json();
      setTask(updatedTask);
      setIsEditing(false);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Błąd aktualizacji zadania:', error);
    }
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Nie ustawiono';
    const date = new Date(dateString);
    return date.toLocaleDateString('pl-PL', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!task) {
    return <div className="task-detail-loading">Ładowanie...</div>;
  }

  return (
    <div className="task-detail-overlay" onClick={onClose}>
      <div className="task-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="task-detail-header">
          <h2>{isEditing ? 'Edycja zadania' : 'Szczegóły zadania'}</h2>
          <button className="close-button" onClick={onClose}>✕</button>
        </div>

        <div className="task-detail-content">
          {isEditing ? (
            <>
              <div className="form-group">
                <label>Tytuł</label>
                <input
                  type="text"
                  value={formData.title || ''}
                  onChange={(e) => handleChange('title', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Opis</label>
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows="4"
                />
              </div>

              <div className="form-group">
                <label>Założenia</label>
                <textarea
                  value={formData.assumptions || ''}
                  onChange={(e) => handleChange('assumptions', e.target.value)}
                  placeholder="Jakie założenia miałeś przy tworzeniu tego zadania?"
                  rows="4"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Data rozpoczęcia</label>
                  <input
                    type="datetime-local"
                    value={formData.start_date ? formData.start_date.slice(0, 16) : ''}
                    onChange={(e) => handleChange('start_date', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Termin</label>
                  <input
                    type="datetime-local"
                    value={formData.due_date ? formData.due_date.slice(0, 16) : ''}
                    onChange={(e) => handleChange('due_date', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Kategoria</label>
                  <select 
                    value={formData.category || 'general'}
                    onChange={(e) => handleChange('category', e.target.value)}
                  >
                    <option value="general">Ogólne</option>
                    <option value="work">Praca</option>
                    <option value="personal">Osobiste</option>
                    <option value="health">Zdrowie</option>
                    <option value="finance">Finanse</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Priorytet</label>
                  <select 
                    value={formData.priority || 'medium'}
                    onChange={(e) => handleChange('priority', e.target.value)}
                  >
                    <option value="low">Niski</option>
                    <option value="medium">Średni</option>
                    <option value="high">Wysoki</option>
                  </select>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="detail-section">
                <h3>Opis</h3>
                <p>{task.description || 'Brak opisu'}</p>
              </div>

              <div className="detail-section">
                <h3>Założenia</h3>
                <p>{task.assumptions || 'Brak założeń'}</p>
              </div>

              <div className="detail-section">
                <h3>Daty</h3>
                <div className="dates-grid">
                  <div>
                    <strong>Utworzono:</strong>
                    <p>{formatDate(task.created_at)}</p>
                  </div>
                  <div>
                    <strong>Rozpoczęto:</strong>
                    <p>{formatDate(task.start_date)}</p>
                  </div>
                  <div>
                    <strong>Termin:</strong>
                    <p>{formatDate(task.due_date)}</p>
                  </div>
                  {task.completed_at && (
                    <div>
                      <strong>Ukończono:</strong>
                      <p>{formatDate(task.completed_at)}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="detail-section">
                <h3>Informacje</h3>
                <div className="info-grid">
                  <div>
                    <strong>Kategoria:</strong>
                    <span className="category-badge">{task.category}</span>
                  </div>
                  <div>
                    <strong>Priorytet:</strong>
                    <span className={`priority-badge priority-${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>
                  <div>
                    <strong>Status:</strong>
                    <span className={`status-badge ${task.completed ? 'completed' : 'pending'}`}>
                      {task.completed ? 'Ukończone' : 'W trakcie'}
                    </span>
                  </div>
                  <div>
                    <strong>Czas pracy:</strong>
                    <span>{task.time_spent} min</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="task-detail-footer">
          {isEditing ? (
            <>
              <button className="btn-secondary" onClick={() => setIsEditing(false)}>
                Anuluj
              </button>
              <button className="btn-primary" onClick={handleSave}>
                Zapisz
              </button>
            </>
          ) : (
            <button className="btn-primary" onClick={() => setIsEditing(true)}>
              Edytuj
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskDetail;
