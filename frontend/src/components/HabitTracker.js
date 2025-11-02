import React, { useState, useEffect } from 'react';
import './HabitTracker.css';

function HabitTracker() {
  const [habits, setHabits] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHabit, setNewHabit] = useState({
    title: '',
    category: 'personal',
    frequency: 'daily'
  });

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      const response = await fetch('/api/habits');
      const data = await response.json();
      setHabits(data);
    } catch (error) {
      console.error('Błąd pobierania nawyków:', error);
    }
  };

  const handleAddHabit = async () => {
    if (!newHabit.title.trim()) return;

    try {
      const response = await fetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newHabit)
      });
      const createdHabit = await response.json();
      setHabits([createdHabit, ...habits]);
      setNewHabit({ title: '', category: 'personal', frequency: 'daily' });
      setShowAddForm(false);
    } catch (error) {
      console.error('Błąd dodawania nawyku:', error);
    }
  };

  const handleCompleteHabit = async (habitId) => {
    try {
      const response = await fetch(`/api/habits/${habitId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const updatedHabit = await response.json();
        setHabits(habits.map(h => h.id === habitId ? updatedHabit : h));
      } else {
        const error = await response.json();
        alert(error.message);
      }
    } catch (error) {
      console.error('Błąd oznaczania nawyku:', error);
    }
  };

  const handleDeleteHabit = async (habitId) => {
    if (!window.confirm('Czy na pewno chcesz usunąć ten nawyk?')) return;

    try {
      await fetch(`/api/habits/${habitId}`, { method: 'DELETE' });
      setHabits(habits.filter(h => h.id !== habitId));
    } catch (error) {
      console.error('Błąd usuwania nawyku:', error);
    }
  };

  const getCategoryEmoji = (category) => {
    const emojis = {
      health: '🏃',
      personal: '📚',
      work: '💼',
      finance: '💰'
    };
    return emojis[category] || '⭐';
  };

  return (
    <div className="habit-tracker">
      <div className="habit-header">
        <h2>🎯 Śledzenie Nawyków</h2>
        <button 
          className="btn-add-habit"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? '✕ Anuluj' : '+ Nowy nawyk'}
        </button>
      </div>

      {showAddForm && (
        <div className="add-habit-form">
          <div className="form-group">
            <input
              type="text"
              placeholder="Nazwa nawyku..."
              value={newHabit.title}
              onChange={(e) => setNewHabit({...newHabit, title: e.target.value})}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <select 
                value={newHabit.category}
                onChange={(e) => setNewHabit({...newHabit, category: e.target.value})}
              >
                <option value="health">🏃 Zdrowie</option>
                <option value="personal">📚 Osobiste</option>
                <option value="work">💼 Praca</option>
                <option value="finance">💰 Finanse</option>
              </select>
            </div>

            <div className="form-group">
              <select 
                value={newHabit.frequency}
                onChange={(e) => setNewHabit({...newHabit, frequency: e.target.value})}
              >
                <option value="daily">Codzienny</option>
                <option value="weekly">Tygodniowy</option>
              </select>
            </div>
          </div>

          <button className="btn-save-habit" onClick={handleAddHabit}>
            Dodaj Nawyk
          </button>
        </div>
      )}

      <div className="habits-list">
        {habits.length === 0 ? (
          <div className="empty-habits">
            Brak nawyków. Dodaj pierwszy nawyk i zacznij śledzić!
          </div>
        ) : (
          habits.map(habit => (
            <div key={habit.id} className="habit-card">
              <div className="habit-top">
                <div className="habit-info">
                  <span className="habit-emoji">{getCategoryEmoji(habit.category)}</span>
                  <div className="habit-details">
                    <div className="habit-title">{habit.title}</div>
                    <div className="habit-meta">
                      {habit.frequency === 'daily' ? '📅 Codzienny' : '📅 Tygodniowy'}
                    </div>
                  </div>
                </div>
                <button 
                  className="btn-delete-habit"
                  onClick={() => handleDeleteHabit(habit.id)}
                >
                  🗑️
                </button>
              </div>

              <div className="streak-info">
                <div className="streak-item">
                  <span className="streak-label">Aktualna passa</span>
                  <span className="streak-value">{habit.streak} dni</span>
                </div>
                <div className="streak-item">
                  <span className="streak-label">Najlepsza passa</span>
                  <span className="streak-value">{habit.best_streak} dni</span>
                </div>
                {habit.last_completed && (
                  <div className="streak-item">
                    <span className="streak-label">Ostatnio</span>
                    <span className="streak-value">
                      {new Date(habit.last_completed).toLocaleDateString('pl-PL')}
                    </span>
                  </div>
                )}
              </div>

              <button 
                className="btn-complete-habit"
                onClick={() => handleCompleteHabit(habit.id)}
              >
                ✓ Wykonane dziś
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default HabitTracker;
