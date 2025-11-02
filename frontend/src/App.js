import React, { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import GoalList from './components/GoalList';
import AddTaskForm from './components/AddTaskForm';
import AddGoalForm from './components/AddGoalForm';
import Journal from './components/Journal';
import HabitTracker from './components/HabitTracker';
import Analytics from './components/Analytics';
import MindMap from './components/MindMap';

function App() {
  const [metrics, setMetrics] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchMetrics(),
      fetchTasks(),
      fetchGoals()
    ]);
    setLoading(false);
  };

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/metrics');
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Błąd pobierania metryk:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks');
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Błąd pobierania zadań:', error);
    }
  };

  const fetchGoals = async () => {
    try {
      const response = await fetch('/api/goals');
      const data = await response.json();
      setGoals(data);
    } catch (error) {
      console.error('Błąd pobierania celów:', error);
    }
  };

  const refreshData = () => {
    fetchAllData();
  };

  const addTask = async (taskData) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      const newTask = await response.json();
      setTasks([newTask, ...tasks]);
      fetchMetrics();
    } catch (error) {
      console.error('Błąd dodawania zadania:', error);
    }
  };

  const addGoal = async (goalData) => {
    try {
      const response = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goalData)
      });
      const newGoal = await response.json();
      setGoals([newGoal, ...goals]);
      fetchMetrics();
    } catch (error) {
      console.error('Błąd dodawania celu:', error);
    }
  };

  const toggleTask = async (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed })
      });
      const updatedTask = await response.json();
      setTasks(tasks.map(t => t.id === taskId ? updatedTask : t));
      fetchMetrics();
    } catch (error) {
      console.error('Błąd aktualizacji zadania:', error);
    }
  };

  if (loading) {
    return (
      <div className="App">
        <div className="loading-screen">
          <div className="spinner"></div>
          <p>Ładowanie danych...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="app-header">
        <h1>📊 Dashboard Produktywności</h1>
        <nav className="app-nav">
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={activeTab === 'tasks' ? 'active' : ''}
            onClick={() => setActiveTab('tasks')}
          >
            Zadania
          </button>
          <button 
            className={activeTab === 'goals' ? 'active' : ''}
            onClick={() => setActiveTab('goals')}
          >
            Cele
          </button>
          <button 
            className={activeTab === 'habits' ? 'active' : ''}
            onClick={() => setActiveTab('habits')}
          >
            Nawyki
          </button>
          <button 
            className={activeTab === 'journal' ? 'active' : ''}
            onClick={() => setActiveTab('journal')}
          >
            Dziennik
          </button>
          <button 
            className={activeTab === 'analytics' ? 'active' : ''}
            onClick={() => setActiveTab('analytics')}
          >
            Analityka
          </button>
          <button 
            className={activeTab === 'mindmap' ? 'active' : ''}
            onClick={() => setActiveTab('mindmap')}
          >
            Mapa Myśli
          </button>
        </nav>
      </header>

      <main className="app-main">
        {activeTab === 'dashboard' && <Dashboard metrics={metrics} />}
        {activeTab === 'tasks' && (
          <>
            <AddTaskForm onAddTask={addTask} />
            <TaskList tasks={tasks} onToggleTask={toggleTask} onUpdate={refreshData} />
          </>
        )}
        {activeTab === 'goals' && (
          <>
            <AddGoalForm onAddGoal={addGoal} />
            <GoalList goals={goals} onUpdate={refreshData} />
          </>
        )}
        {activeTab === 'habits' && <HabitTracker />}
        {activeTab === 'journal' && <Journal />}
        {activeTab === 'analytics' && <Analytics />}
        {activeTab === 'mindmap' && <MindMap />}
      </main>
    </div>
  );
}

export default App;
