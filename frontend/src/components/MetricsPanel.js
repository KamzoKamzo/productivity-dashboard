import React from 'react';
import './MetricsPanel.css';

function MetricsPanel({ metrics }) {
  const metricsData = [
    {
      title: 'Zadania wykonane',
      value: `${metrics.tasks_completed}/${metrics.tasks_total}`,
      icon: '✅',
      color: '#10b981'
    },
    {
      title: 'Wskaźnik realizacji',
      value: `${metrics.tasks_completion_rate}%`,
      icon: '📈',
      color: '#3b82f6'
    },
    {
      title: 'Osiągnięte cele',
      value: `${metrics.goals_achieved}/${metrics.goals_total}`,
      icon: '🎯',
      color: '#f59e0b'
    },
    {
      title: 'Średni postęp',
      value: `${metrics.average_progress}%`,
      icon: '⭐',
      color: '#8b5cf6'
    },
    {
      title: 'Czas pracy',
      value: `${metrics.total_time_spent} min`,
      icon: '⏱️',
      color: '#ef4444'
    }
  ];

  return (
    <div className="metrics-panel">
      {metricsData.map((metric, index) => (
        <div key={index} className="metric-card" style={{ borderLeftColor: metric.color }}>
          <div className="metric-icon">{metric.icon}</div>
          <div className="metric-content">
            <div className="metric-title">{metric.title}</div>
            <div className="metric-value">{metric.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default MetricsPanel;
