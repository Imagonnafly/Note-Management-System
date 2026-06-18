const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Set up SQLite Database File
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './notes_database.sqlite',
  logging: false // keeps terminal clean
});

// Define Note Schema with Categories
const Note = sequelize.define('Note', {
  title: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  category: { type: DataTypes.STRING, defaultValue: 'General' }
});

// Sync Database
sequelize.sync().then(() => console.log('✓ SQLite Database Synced Successfully.'));

// ---- API ROUTES ----

// 1. READ ALL NOTES
app.get('/api/notes', async (req, res) => {
  try {
    const notes = await Note.findAll({ order: [['updatedAt', 'DESC']] });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. CREATE A NOTE
app.post('/api/notes', async (req, res) => {
  try {
    const newNote = await Note.create(req.body);
    res.json(newNote);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. EDIT/UPDATE A NOTE
app.put('/api/notes/:id', async (req, res) => {
  try {
    const note = await Note.findByPk(req.params.id);
    if (note) {
      await note.update(req.body);
      res.json(note);
    } else {
      res.status(404).json({ error: 'Note not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. DELETE A NOTE
app.delete('/api/notes/:id', async (req, res) => {
  try {
    const note = await Note.findByPk(req.params.id);
    if (note) {
      await note.destroy();
      res.json({ message: 'Note deleted' });
    } else {
      res.status(404).json({ error: 'Note not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => console.log('🚀 Server awake at http://localhost:5000'));