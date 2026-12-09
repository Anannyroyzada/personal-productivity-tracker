import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const EMPTY_TASK = {
  title: '',
  description: '',
  priority: 'LOW',
  dueDate: '',
  completed: false,
};

const TaskForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [task, setTask] = useState(EMPTY_TASK);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isEdit = !!id;

  const loadTask = useCallback(async () => {
    try {
      const response = await api.get(`/tasks/${id}`);
      const data = response.data;
      setTask({
        title: data.title || '',
        description: data.description || '',
        priority: data.priority || 'LOW',
        dueDate: data.dueDate || '',
        completed: !!data.completed,
      });
    } catch (err) {
      setError('Unable to load this task.');
    }
  }, [id]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (isEdit) loadTask();
  }, [isEdit, loadTask, navigate, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTask((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const payload = {
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate : null,
    };

    try {
      if (isEdit) {
        payload.completed = task.completed;
        await api.put(`/tasks/${id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      navigate('/');
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/login');
        return;
      }
      setError(err.response?.data?.message || 'Failed to save task.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page narrow">
      <div className="auth-header">
        <span className="material-symbols-outlined auth-icon">
          {isEdit ? 'edit_note' : 'add_task'}
        </span>
        <h1>{isEdit ? 'Edit task' : 'Create task'}</h1>
        <p className="muted">
          {isEdit ? 'Update the details of your task.' : 'Add a new task to your list.'}
        </p>
      </div>
      {error && (
        <div className="error">
          <span className="material-symbols-outlined">error</span>
          {error}
        </div>
      )}
      <form className="task-form" onSubmit={onSubmit}>
        <label>
          Title
          <input
            type="text"
            name="title"
            value={task.title}
            onChange={handleChange}
            required
            autoComplete="off"
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            value={task.description}
            onChange={handleChange}
            rows={4}
          />
        </label>
        <label>
          Priority
          <select name="priority" value={task.priority} onChange={handleChange}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </label>
        <label>
          Due Date
          <input
            type="date"
            name="dueDate"
            value={task.dueDate}
            onChange={handleChange}
          />
        </label>
        {isEdit && (
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={(e) => setTask((prev) => ({ ...prev, completed: e.target.checked }))}
            />
            Mark as completed
          </label>
        )}
        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            <span className="material-symbols-outlined">{isEdit ? 'save' : 'add'}</span>
            {loading ? 'Saving…' : isEdit ? 'Update task' : 'Create task'}
          </button>
          <button type="button" className="btn-ghost" onClick={() => navigate('/')}>
            <span className="material-symbols-outlined">close</span>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;
