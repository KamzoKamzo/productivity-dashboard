import React, { useState, useEffect } from 'react';
import './Analytics.css';

function Analytics() {
  const [weekData, setWeekData] = useState(null);
  const [monthData, setMonthData] = useState(null);
  const [dailyStats, setDailyStats] = useState([]);
  const [activeTab, setActiveTab] = useState('week');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [weekRes, monthRes, dailyRes] = await Promise.all([
        fetch('/api/analytics/week'),
        fetch('/api/analytics/month'),
        fetch('/api/analytics/daily')
      ]);

      const weekData = await weekRes.json();
      const monthData = await monthRes.json();
      const dailyData = await dailyRes.json();

      setWeekData(weekData);
      setMonthData(monthData);
      setDailyStats(dailyData);
    } catch (error) {
      console.error('Błąd pobierania analityki:', error);
    }
  };

  const getMoodEmoji = (mood) => {
    const moods = { good: '😊', neutral: '😐', bad: '😞' };
    return moods[mood] || '😐';
  };

  const renderWeekAnalytics = () => {
    if (!weekData) return <div className="loading">Ładowanie...</div>;

    return (
      <div className="analytics-content">
        <div className="analytics-grid">
          <div className="metric-box">
            <div className="metric-icon">✅</div>
            <div className="metric-info">
              <span className="metric-label">Zadania wykonane</span>
              <span className="metric-value">{weekData.tasks_completed}</span>
            </div>
          </div>

          <div className="metric-box">
            <div className="metric-icon">🎯</div>
            <div className="metric-info">
              <span className="metric-label">Średni postęp celów</span>
              <span className="metric-value">{weekData.average_goal_progress}%</span>
            </div>
          </div>

          <div className="metric-box">
            <div className="metric-icon">📝</div>
            <div className="metric-info">
              <span className="metric-label">Wpisy dziennika</span>
              <span className="metric-value">{weekData.journal_entries}</span>
            </div>
          </div>
        </div>

        <div className="mood-distribution">
          <h3>Nastroje w tym tygodniu</h3>
          <div className="mood-bars">
            <div className="mood-bar">
              <div className="mood-label">😊 Dobre</div>
              <div className="bar-container">
                <div 
                  className="bar-fill good"
                  style={{ width: `${(weekData.mood_distribution.good / 7) * 100}%` }}
                ></div>
              </div>
              <span className="bar-value">{weekData.mood_distribution.good}</span>
            </div>

            <div className="mood-bar">
              <div className="mood-label">😐 Neutralne</div>
              <div className="bar-container">
                <div 
                  className="bar-fill neutral"
                  style={{ width: `${(weekData.mood_distribution.neutral / 7) * 100}%` }}
                ></div>
              </div>
              <span className="bar-value">{weekData.mood_distribution.neutral}</span>
            </div>

            <div className="mood-bar">
              <div className="mood-label">😞 Trudne</div>
              <div className="bar-container">
                <div 
                  className="bar-fill bad"
                  style={{ width: `${(weekData.mood_distribution.bad / 7) * 100}%` }}
                ></div>
              </div>
              <span className="bar-value">{weekData.mood_distribution.bad}</span>
            </div>
          </div>
        </div>

        <div className="habits-summary">
          <h3>Nawyki w tym tygodniu</h3>
          <div className="habits-grid">
            {weekData.habits.map((habit, index) => (
              <div key={index} className="habit-summary">
                <div className="habit-name">{habit.title}</div>
                <div className="habit-progress">
                  {habit.completed_days}/7 dni
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${(habit.completed_days / 7) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderMonthAnalytics = () => {
    if (!monthData) return <div className="loading">Ładowanie...</div>;

    return (
      <div className="analytics-content">
        <div className="analytics-grid">
          <div className="metric-box">
            <div className="metric-icon">✅</div>
            <div className="metric-info">
              <span className="metric-label">Zadania wykonane</span>
              <span className="metric-value">{monthData.tasks_completed}</span>
            </div>
          </div>

          <div className="metric-box">
            <div className="metric-icon">🎯</div>
            <div className="metric-info">
              <span className="metric-label">Średni postęp celów</span>
              <span className="metric-value">{monthData.average_goal_progress}%</span>
            </div>
          </div>

          <div className="metric-box">
            <div className="metric-icon">📝</div>
            <div className="metric-info">
              <span className="metric-label">Wpisy dziennika</span>
              <span className="metric-value">{monthData.journal_entries}</span>
            </div>
          </div>
        </div>

        <div className="categories-breakdown">
          <h3>Zadania po kategoriach</h3>
          <div className="categories-list">
            {Object.entries(monthData.categories).map(([category, data]) => (
              <div key={category} className="category-item">
                <span className="category-name">{category}</span>
                <div className="category-stats">
                  <span className="category-stat completed">{data.completed}</span>
                  <span className="category-stat">/</span>
                  <span className="category-stat total">{data.total}</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${(data.completed / data.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mood-distribution">
          <h3>Nastroje w tym miesiącu</h3>
          <div className="mood-bars">
            <div className="mood-bar">
              <div className="mood-label">😊 Dobre</div>
              <div className="bar-container">
                <div 
                  className="bar-fill good"
                  style={{ width: `${(monthData.mood_distribution.good / 30) * 100}%` }}
                ></div>
              </div>
              <span className="bar-value">{monthData.mood_distribution.good}</span>
            </div>

            <div className="mood-bar">
              <div className="mood-label">😐 Neutralne</div>
              <div className="bar-container">
                <div 
                  className="bar-fill neutral"
                  style={{ width: `${(monthData.mood_distribution.neutral / 30) * 100}%` }}
                ></div>
              </div>
              <span className="bar-value">{monthData.mood_distribution.neutral}</span>
            </div>

            <div className="mood-bar">
              <div className="mood-label">😞 Trudne</div>
              <div className="bar-container">
                <div 
                  className="bar-fill bad"
                  style={{ width: `${(monthData.mood_distribution.bad / 30) * 100}%` }}
                ></div>
              </div>
              <span className="bar-value">{monthData.mood_distribution.bad}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="analytics">
      <h2>📊 Analityka i Statystyki</h2>
      
      <div className="analytics-tabs">
        <button 
          className={`tab-button ${activeTab === 'week' ? 'active' : ''}`}
          onClick={() => setActiveTab('week')}
        >
          Tydzień
        </button>
        <button 
          className={`tab-button ${activeTab === 'month' ? 'active' : ''}`}
          onClick={() => setActiveTab('month')}
        >
          Miesiąc
        </button>
      </div>

      {activeTab === 'week' && renderWeekAnalytics()}
      {activeTab === 'month' && renderMonthAnalytics()}
    </div>
  );
}

export default Analytics;
