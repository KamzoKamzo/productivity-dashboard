import React from 'react';
import MetricsPanel from './MetricsPanel';
import './Dashboard.css';

function Dashboard({ metrics }) {
  if (!metrics) {
    return <div className="loading">Ładowanie danych...</div>;
  }

  return (
    <div className="dashboard">
      <h2>Przegląd Metryk</h2>
      <MetricsPanel metrics={metrics} />
    </div>
  );
}

export default Dashboard;
