import React, { useState, useEffect } from 'react';
import './Journal.css';

function Journal() {
  const [entries, setEntries] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filterWeek, setFilterWeek] = useState(false);
  const [newEntry, setNewEntry] = useState({
    content: '',
    mood: 'neutral',
    tags: ''
  });

  useEffect(() => {
    fetchEntries();
  }, [filterWeek]);

  const fetchEntries = async () => {
    try {
      let url = '/api/journal';
      
      if (filterWeek) {
        const today = new Date();
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        url += `?start_date=${weekAgo.toISOString()}&end_date=${today.toISOString()}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      setEntries(data);
    } catch (error) {
      console.error('Błąd pobierania wpisów:', error);
    }
  };

  const handleAddEntry = async () => {
    if (!newEntry.content.trim()) return;

    try {
      const response = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newEntry,
          tags: newEntry.tags.split(',').map(t => t.trim()).filter(t => t),
          date: new Date().toISOString()
        })
      });
      const createdEntry = await response.json();
      setEntries([createdEntry, ...entries]);
      setNewEntry({ content: '', mood: 'neutral', tags: '' });
      setShowAddForm(false);
    } catch (error) {
      console.error('Błąd dodawania wpisu:', error);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    if (!window.confirm('Czy na pewno chcesz usunąć ten wpis?')) return;

    try {
      await fetch(`/api/journal/${entryId}`, { method: 'DELETE' });
      setEntries(entries.filter(e => e.id !== entryId));
    } catch (error) {
      console.error('Błąd usuwania wpisu:', error);
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('pl-PL', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMoodEmoji = (mood) => {
    const moods = {
      good: '😊',
      neutral: '😐',
      bad: '😞'
    };
    return moods[mood] || '😐';
  };

  const getMoodColor = (mood) => {
    const colors = {
      good: '#10b981',
      neutral: '#f59e0b',
      bad: '#ef4444'
    };
    return colors[mood] || '#f59e0b';
  };

  // Analiza tygodnia - liczenie nastrojów
  const weekAnalysis = () => {
    if (!filterWeek || entries.length === 0) return null;

    const moodCounts = { good: 0, neutral: 0, bad: 0 };
    entries.forEach(entry => {
      if (entry.mood) moodCounts[entry.mood]++;
    });

    return (
      <div className="week-analysis">
        <h3>Analiza tygodnia</h3>
        <div className="mood-stats">
          <div className="mood-stat" style={{ borderColor: '#10b981' }}>
            <span className="mood-emoji">😊</span>
            <span className="mood-count">{moodCounts.good}</span>
            <span className="mood-label">Dobre dni</span>
          </div>
          <div className="mood-stat" style={{ borderColor: '#f59e0b' }}>
            <span className="mood-emoji">😐</span>
            <span className="mood-count">{moodCounts.neutral}</span>
            <span className="mood-label">Neutralne dni</span>
          </div>
          <div className="mood-stat" style={{ borderColor: '#ef4444' }}>
            <span className="mood-emoji">😞</span>
            <span className="mood-count">{moodCounts.bad}</span>
            <span className="mood-label">Trudne dni</span>
          </div>
        </div>
        <p className="analysis-summary">
          {moodCounts.bad > moodCounts.good 
            ? '⚠️ W tym tygodniu było więcej trudnych dni. Przeanalizuj wpisy i zastanów się, co poszło nie tak.'
            : moodCounts.good > moodCounts.bad
            ? '✨ Świetny tydzień! Kontynuuj to, co robisz.'
            : '📊 Tydzień był zbalansowany. Przeanalizuj, co możesz poprawić.'}
        </p>
      </div>
    );
  };

  return (
    <div className="journal-container">
      <div className="journal-header">
        <h2>📔 Dziennik</h2>
        <div className="journal-actions">
          <button 
            className={`filter-button ${filterWeek ? 'active' : ''}`}
            onClick={() => setFilterWeek(!filterWeek)}
          >
            {filterWeek ? '📅 Wszystkie wpisy' : '📅 Ostatni tydzień'}
          </button>
          <button 
            className="btn-add-entry"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? '✕ Anuluj' : '+ Nowy wpis'}
          </button>
        </div>
      </div>

      {filterWeek && weekAnalysis()}

      {showAddForm && (
        <div className="add-entry-form">
          <h3>Nowy wpis dziennika</h3>
          <div className="form-group">
            <label>Jak się dzisiaj czujesz?</label>
            <div className="mood-selector">
              <button
                className={`mood-button ${newEntry.mood === 'good' ? 'active' : ''}`}
                onClick={() => setNewEntry({...newEntry, mood: 'good'})}
                style={{ borderColor: '#10b981' }}
              >
                😊 Dobrze
              </button>
              <button
                className={`mood-button ${newEntry.mood === 'neutral' ? 'active' : ''}`}
                onClick={() => setNewEntry({...newEntry, mood: 'neutral'})}
                style={{ borderColor: '#f59e0b' }}
              >
                😐 Neutralnie
              </button>
              <button
                className={`mood-button ${newEntry.mood === 'bad' ? 'active' : ''}`}
                onClick={() => setNewEntry({...newEntry, mood: 'bad'})}
                style={{ borderColor: '#ef4444' }}
              >
                😞 Źle
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Co się wydarzyło? Jakie są Twoje przemyślenia?</label>
            <textarea
              placeholder="Opisz swój dzień, sukcesy, porażki, refleksje..."
              value={newEntry.content}
              onChange={(e) => setNewEntry({...newEntry, content: e.target.value})}
              rows="8"
            />
          </div>

          <div className="form-group">
            <label>Tagi (oddzielone przecinkami)</label>
            <input
              type="text"
              placeholder="praca, zdrowie, rodzina..."
              value={newEntry.tags}
              onChange={(e) => setNewEntry({...newEntry, tags: e.target.value})}
            />
          </div>

          <button className="btn-save-entry" onClick={handleAddEntry}>
            💾 Zapisz wpis
          </button>
        </div>
      )}

      <div className="entries-list">
        {entries.length === 0 ? (
          <div className="empty-journal">
            {filterWeek 
              ? 'Brak wpisów w ostatnim tygodniu.'
              : 'Brak wpisów w dzienniku. Dodaj pierwszy wpis!'}
          </div>
        ) : (
          entries.map(entry => (
            <div key={entry.id} className="journal-entry">
              <div className="entry-header">
                <div className="entry-date">
                  <span className="mood-indicator" style={{ backgroundColor: getMoodColor(entry.mood) }}>
                    {getMoodEmoji(entry.mood)}
                  </span>
                  <span>{formatDateTime(entry.date)}</span>
                </div>
                <button 
                  className="delete-entry-btn"
                  onClick={() => handleDeleteEntry(entry.id)}
                >
                  🗑️
                </button>
              </div>

              <div className="entry-content">
                {entry.content}
              </div>

              {entry.tags && entry.tags.length > 0 && (
                <div className="entry-tags">
                  {entry.tags.map((tag, index) => (
                    <span key={index} className="tag">#{tag}</span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Journal;
