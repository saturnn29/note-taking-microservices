import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchNotes, createNote, deleteNote } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import NoteCard from '../components/NoteCard';
import '../styles/dashboard.css';

export default function DashboardPage() {
  const { username, logout } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [newContent, setNewContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetchNotes();
      setNotes(res.data);
    } catch {
      setError('Failed to load notes. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    setAdding(true);
    try {
      const res = await createNote(newContent);
      setNotes((prev) => [res.data, ...prev]);
      setNewContent('');
    } catch {
      setError('Failed to add note.');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      await deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch {
      setError('Failed to delete note.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-brand">
          <span className="header-logo">📝</span>
          <span className="header-title">NoteSpace</span>
        </div>
        <div className="header-user">
          <span className="user-greeting">Hello, <strong>{username}</strong></span>
          <button id="logout-btn" className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="add-note-section">
          <h2 className="section-title">New Note</h2>
          <form id="add-note-form" className="add-note-form" onSubmit={handleAddNote}>
            <textarea
              id="note-content"
              className="note-textarea"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="What's on your mind? Start writing..."
              rows={4}
              required
            />
            <button id="add-note-btn" type="submit" className="btn-primary" disabled={adding}>
              {adding ? <span className="spinner" /> : '+ Add Note'}
            </button>
          </form>
        </section>

        {error && <div className="dashboard-error" role="alert">{error}</div>}

        <section className="notes-section">
          <h2 className="section-title">
            My Notes <span className="notes-count">{notes.length}</span>
          </h2>
          {loading ? (
            <div className="loading-state">
              <span className="spinner large" />
              <p>Loading your notes...</p>
            </div>
          ) : notes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-icon">🗒️</p>
              <p className="empty-text">No notes yet. Create your first one above!</p>
            </div>
          ) : (
            <div className="notes-grid">
              {notes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onDelete={handleDeleteNote}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
