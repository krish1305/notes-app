import { useEffect, useState } from "react";
import axios from "axios";
import Login from "./Login";
import Register from "./Register";
import "./App.css";

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [showRegister, setShowRegister] = useState(false);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user) {
    return showRegister ? (
      <Register
        onRegister={handleLogin}
        onShowLogin={() => setShowRegister(false)}
      />
    ) : (
      <Login
        onLogin={handleLogin}
        onShowRegister={() => setShowRegister(true)}
      />
    );
  }

  return <NotesApp user={user} onLogout={handleLogout} />;
}

function NotesApp({ user, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/notes";

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  // Get notes
  const fetchNotes = async () => {
    try {
      const response = await axios.get(API_URL, getConfig());
      setNotes(response.data);
    } catch (error) {
      console.error("Error fetching notes:", error);

      if (error.response?.status === 401) {
        onLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // Create / Update
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      alert("Please enter both title and description.");
      return;
    }

    try {
      if (editingId) {
        const response = await axios.put(
          `${API_URL}/${editingId}`,
          {
            title,
            description,
          },
          getConfig()
        );

        setNotes((prevNotes) =>
          prevNotes.map((note) =>
            note._id === editingId ? response.data : note
          )
        );

        setEditingId(null);
      } else {
        const response = await axios.post(
          API_URL,
          {
            title,
            description,
          },
          getConfig()
        );

        setNotes((prevNotes) => [response.data, ...prevNotes]);
      }

      setTitle("");
      setDescription("");
    } catch (error) {
      console.error("Error saving note:", error);

      if (error.response?.status === 401) {
        onLogout();
      } else {
        alert(
          error.response?.data?.message ||
            "Something went wrong while saving the note."
        );
      }
    }
  };

  // Edit
  const editNote = (note) => {
    setEditingId(note._id);
    setTitle(note.title);
    setDescription(note.description);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete
  const deleteNote = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${API_URL}/${id}`, getConfig());

      setNotes((prevNotes) =>
        prevNotes.filter((note) => note._id !== id)
      );

      if (editingId === id) {
        cancelEdit();
      }
    } catch (error) {
      console.error("Error deleting note:", error);

      if (error.response?.status === 401) {
        onLogout();
      } else {
        alert(
          error.response?.data?.message ||
            "Something went wrong while deleting the note."
        );
      }
    }
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
  };

  // Search
  const filteredNotes = notes.filter((note) => {
    const searchText = search.toLowerCase();

    return (
      note.title.toLowerCase().includes(searchText) ||
      note.description.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className={darkMode ? "app dark-mode" : "app"}>

      {/* HEADER */}
      <header>
        <div className="header-content">

          <div className="header-top">
            <div className="brand">
              <div className="brand-icon">📝</div>

              <div>
                <h1>My Notes</h1>
                <p>
                  Welcome, {user.name}! Keep your thoughts organized.
                </p>
              </div>
            </div>

            <div className="header-actions">
              <button
                className="theme-btn"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? "☀️ Light" : "🌙 Dark"}
              </button>

              <button
                className="logout-btn"
                onClick={onLogout}
              >
                Logout
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* MAIN */}
      <main>

        {/* FORM */}
        <section className="note-form">

          <div className="form-heading">
            <div>
              <span className="section-label">
                {editingId ? "EDIT" : "CREATE"}
              </span>

              <h2>
                {editingId ? "Edit Your Note" : "Add New Note"}
              </h2>
            </div>

            <div className="form-icon">
              {editingId ? "✏️" : "➕"}
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="input-group">
              <label>Title</label>

              <input
                type="text"
                placeholder="Give your note a title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>Description</label>

              <textarea
                placeholder="Write your thoughts here..."
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                rows="5"
              />
            </div>

            <div className="form-actions">

              <button
                type="submit"
                className="primary-btn"
              >
                {editingId ? "✓ Update Note" : "+ Add Note"}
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

            </div>

          </form>
        </section>

        {/* NOTES */}
        <section className="notes-section">

          <div className="notes-header">

            <div className="notes-title">
              <div>
                <span className="section-label">
                  YOUR COLLECTION
                </span>

                <h2>My Notes</h2>
              </div>

              <span className="notes-count">
                {notes.length}{" "}
                {notes.length === 1 ? "Note" : "Notes"}
              </span>
            </div>

            <div className="search-wrapper">
              <span>🔍</span>

              <input
                type="text"
                className="search-input"
                placeholder="Search your notes..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />
            </div>

          </div>

          {loading ? (
            <div className="empty-state">
              <div className="loading-spinner"></div>
              <p>Loading your notes...</p>
            </div>
          ) : notes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3>No notes yet</h3>
              <p>
                Create your first note and start organizing
                your thoughts.
              </p>
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔎</div>
              <h3>No matching notes</h3>
              <p>
                Try searching with a different keyword.
              </p>
            </div>
          ) : (
            <div className="notes-grid">

              {filteredNotes.map((note) => (
                <div
                  className="note-card"
                  key={note._id}
                >

                  <div className="note-card-top">
                    <div className="note-dot"></div>

                    <span className="note-date">
                      {new Date(
                        note.createdAt
                      ).toLocaleDateString()}
                    </span>
                  </div>

                  <h3>{note.title}</h3>

                  <p>{note.description}</p>

                  <small>
                    {new Date(
                      note.createdAt
                    ).toLocaleString()}
                  </small>

                  <div className="note-actions">

                    <button
                      className="edit-btn"
                      onClick={() => editNote(note)}
                    >
                      ✏️ Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() =>
                        deleteNote(note._id)
                      }
                    >
                      🗑 Delete
                    </button>

                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

      </main>

      <footer>
        <p>
          Built with ❤️ using MERN Stack
        </p>
      </footer>

    </div>
  );
}

export default App;