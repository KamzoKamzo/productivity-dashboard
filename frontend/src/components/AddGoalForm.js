import React, { useState } from 'react';
import './AddGoalForm.css';

function AddGoalForm({ onAddGoal }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('short-term');
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddGoal({
      title,
      description,
      type,
      target: 100
    });

    setTitle('');
    setDescription('');
    setType('short-term');
    setShowForm(false);
  };

  return (
    <div className="add-goal-container">
      {!showForm ? (
        <button className="btn-show-form" onClick={() => setShowForm(true)}>
          🎯 Dodaj nowy cel
        </button>
      ) : (
        <div className="add-goal-form">
          <div className="form-header">
            <h2>Dodaj Nowy Cel</h2>
            <button className="btn-close-form" onClick={() => setShowForm(false)}>✕</button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Tytuł celu</label>
              <input
                type="text"
                placeholder="Np. Nauczyć się React..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Opis</label>
              <textarea
                placeholder="Opisz szczegółowo swój cel..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
              />
            </div>

            <div className="form-group">
              <label>Typ celu</label>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="short-term">Krótkoterminowy</option>
                <option value="long-term">Długoterminowy</option>
              </select>
            </div>

            <button type="submit" className="submit-button">
              ➕ Dodaj Cel
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default AddGoalForm;
