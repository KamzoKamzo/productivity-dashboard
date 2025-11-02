import React, { useState, useEffect } from 'react';
import './GoalDetail.css';

function GoalDetail({ goalId, onClose, onUpdate }) {
  const [goal, setGoal] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [newMilestone, setNewMilestone] = useState({
    title: '',
    description: '',
    notes: ''
  });

  useEffect(() => {
    fetchGoalDetail();
  }, [goalId]);

  const fetchGoalDetail = async () => {
    try {
      const response = await fetch(`/api/goals/${goalId}`);
      const data = await response.json();
      setGoal(data);
      setMilestones(data.milestones || []);
    } catch (error) {
      console.error('Błąd pobierania szczegółów celu:', error);
    }
  };

  const handleAddMilestone = async () => {
    if (!newMilestone.title.trim()) return;

    try {
      const response = await fetch(`/api/goals/${goalId}/milestones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newMilestone,
          order: milestones.length
        })
      });
      const createdMilestone = await response.json();
      setMilestones([...milestones, createdMilestone]);
      setNewMilestone({ title: '', description: '', notes: '' });
      setShowAddMilestone(false);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Błąd dodawania kamienia milowego:', error);
    }
  };

  const handleToggleMilestone = async (milestoneId) => {
    const milestone = milestones.find(m => m.id === milestoneId);
    
    try {
      const response = await fetch(`/api/milestones/${milestoneId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !milestone.completed })
      });
      const updatedMilestone = await response.json();
      setMilestones(milestones.map(m => m.id === milestoneId ? updatedMilestone : m));
      fetchGoalDetail(); // Odśwież postęp celu
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Błąd aktualizacji kamienia milowego:', error);
    }
  };

  const handleUpdateMilestoneNotes = async (milestoneId, notes) => {
    try {
      const response = await fetch(`/api/milestones/${milestoneId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes })
      });
      const updatedMilestone = await response.json();
      setMilestones(milestones.map(m => m.id === milestoneId ? updatedMilestone : m));
    } catch (error) {
      console.error('Błąd aktualizacji notatek:', error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Brak daty';
    const date = new Date(dateString);
    return date.toLocaleDateString('pl-PL', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });
  };

  if (!goal) {
    return <div className="goal-detail-loading">Ładowanie...</div>;
  }

  const completedMilestones = milestones.filter(m => m.completed).length;
  const totalMilestones = milestones.length;

  return (
    <div className="goal-detail-overlay" onClick={onClose}>
      <div className="goal-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="goal-detail-header">
          <div>
            <h2>{goal.title}</h2>
            <div className="goal-meta-info">
              <span className={`type-badge type-${goal.type}`}>
                {goal.type === 'short-term' ? 'Krótkoterminowy' : 'Długoterminowy'}
              </span>
              <span className="progress-indicator">
                Postęp: {goal.progress}%
              </span>
            </div>
          </div>
          <button className="close-button" onClick={onClose}>✕</button>
        </div>

        <div className="goal-detail-content">
          <div className="detail-section">
            <h3>Opis celu</h3>
            <p>{goal.description || 'Brak opisu'}</p>
          </div>

          <div className="detail-section">
            <div className="section-header">
              <h3>Kamienie milowe ({completedMilestones}/{totalMilestones})</h3>
              <button 
                className="btn-add-milestone"
                onClick={() => setShowAddMilestone(!showAddMilestone)}
              >
                {showAddMilestone ? '✕ Anuluj' : '+ Dodaj krok'}
              </button>
            </div>

            {showAddMilestone && (
              <div className="add-milestone-form">
                <input
                  type="text"
                  placeholder="Nazwa kroku..."
                  value={newMilestone.title}
                  onChange={(e) => setNewMilestone({...newMilestone, title: e.target.value})}
                />
                <textarea
                  placeholder="Opis (opcjonalnie)..."
                  value={newMilestone.description}
                  onChange={(e) => setNewMilestone({...newMilestone, description: e.target.value})}
                  rows="2"
                />
                <button className="btn-save-milestone" onClick={handleAddMilestone}>
                  Dodaj
                </button>
              </div>
            )}

            <div className="milestones-list">
              {milestones.length === 0 ? (
                <div className="empty-milestones">
                  Brak kroków. Dodaj pierwszy krok do realizacji tego celu!
                </div>
              ) : (
                milestones.map((milestone, index) => (
                  <div key={milestone.id} className={`milestone-item ${milestone.completed ? 'completed' : ''}`}>
                    <div className="milestone-header">
                      <input
                        type="checkbox"
                        checked={milestone.completed}
                        onChange={() => handleToggleMilestone(milestone.id)}
                      />
                      <div className="milestone-info">
                        <div className="milestone-number">Krok {index + 1}</div>
                        <div className="milestone-title">{milestone.title}</div>
                      </div>
                    </div>
                    
                    {milestone.description && (
                      <div className="milestone-description">
                        {milestone.description}
                      </div>
                    )}

                    <div className="milestone-notes">
                      <label>Notatki o realizacji:</label>
                      <textarea
                        placeholder="Co zrobiłeś? Co się udało? Co wymaga poprawy?"
                        value={milestone.notes || ''}
                        onChange={(e) => handleUpdateMilestoneNotes(milestone.id, e.target.value)}
                        rows="3"
                      />
                    </div>

                    {milestone.completed_at && (
                      <div className="milestone-completed-date">
                        ✓ Ukończono: {formatDate(milestone.completed_at)}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="detail-section">
            <h3>Podsumowanie</h3>
            <div className="summary-grid">
              <div>
                <strong>Utworzono:</strong>
                <p>{formatDate(goal.created_at)}</p>
              </div>
              <div>
                <strong>Termin:</strong>
                <p>{formatDate(goal.deadline)}</p>
              </div>
              {goal.completed_at && (
                <div>
                  <strong>Ukończono:</strong>
                  <p>{formatDate(goal.completed_at)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GoalDetail;
