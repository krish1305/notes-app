import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/notes";

  // Get all notes
  const fetchNotes = async () => {
    try {
      const response = await axios.get(API_URL);
      setNotes(response.data);
    } catch (error) {
      console.error("Error fetching notes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // Create / Update Note
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      alert("Please enter both title and description.");
      return;
    }

    try {
      if (editingId) {
        // Update existing note
        const response = await axios.put(
          `${API_URL}/${editingId}`,
          {
            title,
            description,
          }
        );

        setNotes(
          notes.map((note) =>
            note._id === editingId ? response.data : note
          )
        );

        setEditingId(null);
      } else {
        // Create new note
        const response = await axios.post(API_URL, {
          title,
          description,
        });

        setNotes([response.data, ...notes]);
      }

      setTitle("");
      setDescription("");
    } catch (error) {
      console.error("Error saving note:", error);
    }
  };

  // Start editing
  const editNote = (note) => {
    setEditingId(note._id);
    setTitle(note.title);
    setDescription(note.description);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete note
  const deleteNote = async (id) => {
    const confirmed = window.confirm(
    "Are you sure you want to delete this note?"
  );

  if (!confirmed) {
    return;
  }
    try {
      await axios.delete(`${API_URL}/${id}`);

      setNotes(notes.filter((note) => note._id !== id));

      if (editingId === id) {
        setEditingId(null);
        setTitle("");
        setDescription("");
      }
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
  };

  const filteredNotes = notes.filter((note) => {
  const searchText = search.toLowerCase();

  return (
    note.title.toLowerCase().includes(searchText) ||
    note.description.toLowerCase().includes(searchText)
  );
});

  return (
    <div className={darkMode ? "app dark-mode" : "app"}>
<header>
  <div className="header-content">
    <div className="header-top">
      <div>
        <h1>📝 My Notes</h1>
        <p>Organize your thoughts. Keep your ideas. Stay productive.</p>
      </div>

      <button
        className="theme-btn"
        onClick={() => setDarkMode(!darkMode)}
      >
        {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>
    </div>
  </div>
</header>

      <main>
        <section className="note-form">
          <h2>{editingId ? "Edit Note" : "Add New Note"}</h2>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Note title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              placeholder="Write your note..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="5"
            />

            <button type="submit">
              {editingId ? "Update Note" : "+ Add Note"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="notes-section">
  <div className="notes-header">
  <div className="notes-title">
    <h2>My Notes</h2>

    <span className="notes-count">
      {notes.length} {notes.length === 1 ? "Note" : "Notes"}
    </span>
  </div>

    <input
      type="text"
      className="search-input"
      placeholder="🔍 Search notes..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
  </div>

          {loading ? (
  <p>Loading notes...</p>
) : notes.length === 0 ? (
  <p>No notes found. Create your first note!</p>
) : filteredNotes.length === 0 ? (
  <p>No notes match your search.</p>
) : (
            <div className="notes-grid">
              {filteredNotes.map((note) => (
                <div className="note-card" key={note._id}>
                  <h3>{note.title}</h3>

                  <p>{note.description}</p>

                  <small>
                    {new Date(note.createdAt).toLocaleString()}
                  </small>

                  <div className="note-actions">
                    <button
                      className="edit-btn"
                      onClick={() => editNote(note)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteNote(note._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;