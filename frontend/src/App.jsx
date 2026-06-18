import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; // This imports the style rules we just created!

export default function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [viewingNote, setViewingNote] = useState(null);

  const fetchNotes = async () => {
    try {
      const res = await axios.get('https://notes-backend-yrve.onrender.com/api/notes');
      setNotes(res.data);
    } catch (err) {
      console.error("Error communicating with API:", err);
    }
  };

  useEffect(() => { fetchNotes(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return alert("Please fill out all fields!");

    try {
      if (editingId) {
        await axios.put(`https://notes-backend-yrve.onrender.com/api/notes/${editingId}`, { title, content, category });
        setEditingId(null);
      } else {
        await axios.post('https://notes-backend-yrve.onrender.com/api/notes', { title, content, category });
      }
      setTitle(''); setContent(''); setCategory('General');
      fetchNotes();
    } catch (err) {
      console.error("Error saving note:", err);
    }
  };

  const handleEditClick = (note, e) => {
    e.stopPropagation();
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
  };

  const handleDeleteClick = async (id, e) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this note?")) {
      try {
        await axios.delete(`https://notes-backend-yrve.onrender.com/api/notes/${id}`);
        if (viewingNote && viewingNote.id === id) setViewingNote(null);
        fetchNotes();
      } catch (err) {
        console.error("Error deleting note:", err);
      }
    }
  };

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(search.toLowerCase()) || 
                          note.content.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'All' || note.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app-container">
      
      {/* HEADER & CONTROLS */}
      <header className="app-header">
        <h2 className="app-title">📝 NoteStream</h2>
        <div className="controls-group">
          <input 
            type="text" 
            className="search-input"
            placeholder="🔍 Search title or text..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select 
            className="filter-select"
            value={filterCategory} 
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="General">General</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Study">Study</option>
          </select>
        </div>
      </header>

      {/* MAIN LAYOUT CORES */}
      <main className="main-workspace">
        
        {/* PANEL 1: CREATION FORM */}
        <section className="workspace-panel">
          <h3 className="panel-title">{editingId ? '✏️ Modify Note' : '➕ New Note'}</h3>
          <form onSubmit={handleSubmit} className="note-form">
            <input 
              type="text" 
              className="form-input"
              placeholder="Title" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea 
              className="form-textarea"
              placeholder="Write something..." 
              value={content} 
              onChange={(e) => setContent(e.target.value)}
              rows="6"
            />
            <div className="form-actions">
              <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="General">General</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Study">Study</option>
              </select>
              <button type="submit" className={`btn ${editingId ? 'btn-warning' : 'btn-primary'}`}>
                {editingId ? 'Update' : 'Save'}
              </button>
            </div>
            {editingId && (
              <button type="button" className="btn-cancel" onClick={() => { setEditingId(null); setTitle(''); setContent(''); }}>
                Cancel Edit
              </button>
            )}
          </form>
        </section>

        {/* PANEL 2: LISTING AREA */}
        <section className="workspace-panel">
          <h3 className="panel-title">📋 Library Catalog</h3>
          <div className="notes-list-container">
            {filteredNotes.length === 0 ? (
              <p style={{ color: '#888', textAlign: 'center' }}>No notes found.</p>
            ) : (
              filteredNotes.map(note => (
                <div 
                  key={note.id} 
                  className={`note-card ${viewingNote?.id === note.id ? 'active' : ''}`}
                  onClick={() => setViewingNote(note)}
                >
                  <div className="card-header">
                    <h4 className="card-title">{note.title}</h4>
                    <span className="badge">{note.category}</span>
                  </div>
                  <p className="card-snippet">{note.content}</p>
                  <div className="card-actions">
                    <button onClick={(e) => handleEditClick(note, e)} className="action-link action-edit">✏️ Edit</button>
                    <button onClick={(e) => handleDeleteClick(note.id, e)} className="action-link action-delete">🗑️ Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* PANEL 3: DEDICATED VIEW AREA */}
        <section className="workspace-panel">
          <h3 className="panel-title">🔍 View Workspace</h3>
          {viewingNote ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="view-header">
                <h2 style={{ margin: 0 }}>{viewingNote.title}</h2>
                <span className="badge-large">{viewingNote.category}</span>
              </div>
              <p className="timestamp">Modified: {new Date(viewingNote.updatedAt).toLocaleString()}</p>
              <div className="view-content-box">{viewingNote.content}</div>
            </div>
          ) : (
            <div className="empty-view">
              <span className="empty-icon">📖</span>
              <p>Select a note from the library catalog to view details here.</p>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}