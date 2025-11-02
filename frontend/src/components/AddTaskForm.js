import React, { useState } from 'react';
import './AddTaskForm.css';

function AddTaskForm({ onAddTask }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assumptions, setAssumptions] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('medium');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title,
      description,
      assumptions,
      category,
      priority,
      start_date: startDate || null,
      due_date: dueDate || null
    });

    // Reset formularza
    setTitle('');
    setDescription('');
    setAssumptions('');
    setCategory('general');
    setPriority('medium');
    setStartDate('');
    setDueDate('');
  };

  return (
    <div className="add-task-form">
      <h2>Dodaj Nowe Zadanie</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            type="text"
            placeholder="Tytuł zadania..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <textarea
            placeholder="Opis (opcjonalnie)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="3"
          />
        </div>

        <div className="form-group">
          <textarea
            placeholder="Założenia - jakie masz plany i oczekiwania związane z tym zadaniem?"
            value={assumptions}
            onChange={(e) => setAssumptions(e.target.value)}
            rows="3"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Data rozpoczęcia</label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Termin</label>
            <input
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="general">Ogólne</option>
              <option value="work">Praca</option>
              <option value="personal">Osobiste</option>
              <option value="health">Zdrowie</option>
              <option value="finance">Finanse</option>
            </select>
          </div>

          <div className="form-group">
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Niski priorytet</option>
              <option value="medium">Średni priorytet</option>
              <option value="high">Wysoki priorytet</option>
            </select>
          </div>
        </div>

        <button type="submit" className="submit-button">
          ➕ Dodaj Zadanie
        </button>
      </form>
    </div>
  );
}

export default AddTaskForm;
