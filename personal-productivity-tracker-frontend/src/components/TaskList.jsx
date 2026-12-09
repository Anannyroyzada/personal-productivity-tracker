import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const TaskList = () => {
  const { user, logout, loading: authLoading } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [priorityFilter, setPriorityFilter] = useState('');
  const [completedFilter, setCompletedFilter] = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (priorityFilter) params.priority = priorityFilter;
      if (completedFilter !== '') params.completed = completedFilter;

      const response = await api.get('/tasks', { params });
      setTasks(response.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login');
        return;
      }
      setError('Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [priorityFilter, completedFilter, logout, navigate]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    loadTasks();
  }, [user, authLoading, navigate, loadTasks]);

  const deleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError('Failed to delete task.');
    }
  };

  const toggleCompletion = async (id) => {
    try {
      const response = await api.patch(`/tasks/${id}/toggle`);
      setTasks((prev) => prev.map((t) => (t.id === id ? response.data : t)));
    } catch (err) {
      setError('Failed to update task.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (authLoading) return <div className="page">Loading…</div>;
  if (!user) return null;

  return (
    <div className="page">
      <header className="app-header">
        <div>
          <h1>
            <span className="material-symbols-outlined header-icon">task_alt</span>
            My Tasks
          </h1>
          <p className="muted">
            <span className="material-symbols-outlined inline-icon">account_circle</span>
            Signed in as <strong>{user}</strong>
          </p>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => navigate('/tasks/new')}>
            <span className="material-symbols-outlined">add</span>
            Add task
          </button>
          <button className="btn-ghost" onClick={handleLogout}>
            <span className="material-symbols-outlined">logout</span>
            Sign out
          </button>
        </div>
      </header>

      <div className="filters">
        <label>
          Priority
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="">All priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </label>
        <label>
          Status
          <select value={completedFilter} onChange={(e) => setCompletedFilter(e.target.value)}>
            <option value="">All</option>
            <option value="true">Completed</option>
            <option value="false">Pending</option>
          </select>
        </label>
      </div>

      {error && (
        <div className="error">
          <span className="material-symbols-outlined">error</span>
          {error}
        </div>
      )}

      {loading ? (
        <p className="muted">Loading tasks…</p>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <span className="material-symbols-outlined empty-icon">inbox</span>
          <p>No tasks found. Create your first task!</p>
        </div>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className="task-item">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleCompletion(task.id)}
                className="task-checkbox"
                aria-label={`Toggle ${task.title}`}
              />
              <div className="task-content">
                <span className={task.completed ? 'task-title completed' : 'task-title'}>
                  {task.title}
                </span>
                {task.description && <span className="task-description">{task.description}</span>}
                <span className="task-meta">
                  <span className={`badge priority-${(task.priority || 'LOW').toLowerCase()}`}>
                    {task.priority || 'LOW'}
                  </span>
                  {task.dueDate && (
                    <span className="due-date">
                      <span className="material-symbols-outlined inline-icon">event</span>
                      {task.dueDate}
                    </span>
                  )}
                </span>
              </div>
              <div className="task-actions">
                <button className="btn-text" onClick={() => navigate(`/tasks/${task.id}`)}>
                  <span className="material-symbols-outlined">edit</span>
                  Edit
                </button>
                <button className="btn-danger" onClick={() => deleteTask(task.id)}>
                  <span className="material-symbols-outlined">delete</span>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TaskList;
