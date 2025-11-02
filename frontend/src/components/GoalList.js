import React, { useState } from 'react';
import GoalDetail from './GoalDetail';
import './GoalList.css';

function GoalList({ goals, onUpdate }) {
  const [selectedGoalId, setSelectedGoalId] = useState(null);

  if (goals.length === 0) {
    return <div className="empty-state">Brak celów. Dodaj pierwszy cel!</div>;
  }

  return (
    <>
      <div className="goal-list">
        <h2>Lista Celów</h2>
        {goals.map(goal => (
          <div 
            key={goal.id} 
            className="goal-item"
            onClick={() => setSelectedGoalId(goal.id)}
            style={{ cursor: 'pointer' }}
          >
            <div className="goal-header">
              <div className="goal-title">{goal.title}</div>
              <div className="goal-percentage">{goal.progress}%</div>
            </div>
            {goal.description && <div className="goal-description">{goal.description}</div>}
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${goal.progress}%` }}
              ></div>
            </div>
            <div className="goal-meta">
              <span className={`type-badge type-${goal.type}`}>
                {goal.type === 'short-term' ? 'Krótkoterminowy' : 'Długoterminowy'}
              </span>
              <span className="click-hint">👁️ Kliknij, aby zobaczyć szczegóły</span>
            </div>
          </div>
        ))}
      </div>

      {selectedGoalId && (
        <GoalDetail
          goalId={selectedGoalId}
          onClose={() => setSelectedGoalId(null)}
          onUpdate={onUpdate}
        />
      )}
    </>
  );
}

export default GoalList;
