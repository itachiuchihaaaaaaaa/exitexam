import { useState, useEffect } from 'react';
import '../styles/TodoDashboard.css';

export default function TodoDashboard() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  // Fetch todos from backend
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/todos`);
      if (!response.ok) throw new Error('Failed to fetch todos');
      const data = await response.json();
      setTodos(data);
      setError('');
    } catch (err) {
      setError('Failed to load todos: ' + err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Add new todo
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) {
      setError('Please enter a todo description');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: newTodo.trim(),
          status: 'ongoing'
        })
      });

      if (!response.ok) throw new Error('Failed to add todo');
      const newTodoData = await response.json();
      setTodos([...todos, newTodoData]);
      setNewTodo('');
      setShowForm(false);
      setError('');
    } catch (err) {
      setError('Failed to add todo: ' + err.message);
      console.error('Add error:', err);
    }
  };

  // Toggle todo completion status
  const handleToggleTodo = async (id) => {
    try {
      const todo = todos.find(t => t._id === id);
      const newStatus = todo.status === 'completed' ? 'ongoing' : 'completed';

      const response = await fetch(`${API_URL}/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) throw new Error('Failed to update todo');
      const updatedTodo = await response.json();
      setTodos(todos.map(t => t._id === id ? updatedTodo : t));
      setError('');
    } catch (err) {
      setError('Failed to update todo: ' + err.message);
      console.error('Update error:', err);
    }
  };

  // Delete todo
  const handleDeleteTodo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this todo?')) return;

    try {
      const response = await fetch(`${API_URL}/todos/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete todo');
      setTodos(todos.filter(t => t._id !== id));
      setError('');
    } catch (err) {
      setError('Failed to delete todo: ' + err.message);
      console.error('Delete error:', err);
    }
  };

  return (
    <div className="todo-container">
      <header className="todo-header">
        <h1>📝 Todo Dashboard</h1>
        <p>Manage your tasks efficiently</p>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div className="todo-actions">
        {!showForm ? (
          <button onClick={() => setShowForm(true)} className="btn-add">
            ➕ Add Todo
          </button>
        ) : (
          <form onSubmit={handleAddTodo} className="add-todo-form">
            <input
              type="text"
              placeholder="Enter todo description..."
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              autoFocus
              maxLength="200"
            />
            <button type="submit" className="btn-save">Save</button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setNewTodo('');
              }}
              className="btn-cancel"
            >
              Cancel
            </button>
          </form>
        )}
      </div>

      {loading && <p className="loading">Loading todos...</p>}

      <div className="todo-list">
        {todos.length === 0 && !loading && (
          <p className="empty-state">No todos yet. Create one to get started! 🚀</p>
        )}

        {todos.map(todo => (
          <div
            key={todo._id}
            className={`todo-item ${todo.status === 'completed' ? 'completed' : ''}`}
          >
            <div className="todo-content">
              <input
                type="checkbox"
                checked={todo.status === 'completed'}
                onChange={() => handleToggleTodo(todo._id)}
                className="todo-checkbox"
              />
              <div className="todo-text">
                <p className={`todo-description ${todo.status === 'completed' ? 'strikethrough' : ''}`}>
                  {todo.description}
                </p>
                <span className={`todo-status ${todo.status}`}>
                  {todo.status === 'completed' ? '✓ Completed' : '⏳ Ongoing'}
                </span>
              </div>
            </div>
            <button
              onClick={() => handleDeleteTodo(todo._id)}
              className="btn-delete"
              title="Delete todo"
            >
              🗑️ Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
