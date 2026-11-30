import "./Trainer.css";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";

function Trainer({ onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingTrainer, setEditingTrainer] = useState(null);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const isAdmin = localStorage.getItem("role") === "admin";

  useEffect(() => {
    const loadTrainers = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/trainers");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load trainers.");
        }
        setTrainers(data.trainers.map((trainer) => ({
          ...trainer,
          id: trainer.id || trainer._id,
        })));
      } catch (loadError) {
        setError(loadError.message || "Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    loadTrainers();
  }, []);

  const getInitials = (name) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");

  const handleTrainerUpdate = async (event) => {
    event.preventDefault();
    setEditError("");
    setSavingEdit(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/trainers/${editingTrainer.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullname: editingTrainer.fullname.trim(),
            email: editingTrainer.email.trim().toLowerCase(),
            specialty: editingTrainer.specialty.trim(),
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to update trainer profile.");
      }

      setTrainers((currentTrainers) =>
        currentTrainers.map((trainer) =>
          trainer.id === editingTrainer.id ? data.trainer : trainer
        )
      );
      setEditingTrainer(null);
    } catch (updateError) {
      setEditError(updateError.message || "Unable to connect to the server.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleTrainerDelete = async (trainer) => {
    if (!window.confirm(`Delete ${trainer.fullname}'s trainer account? This cannot be undone.`)) {
      return;
    }

    setDeleteError("");
    try {
      const response = await fetch(`http://localhost:5000/api/trainers/${trainer.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to delete trainer account.");
      }
      setTrainers((current) => current.filter((item) => item.id !== trainer.id));
    } catch (deleteFailure) {
      setDeleteError(deleteFailure.message || "Unable to connect to the server.");
    }
  };

  return (
    <div className="trainer-page">
      <header className="trainer-header">
        <button
          type="button"
          className="btn trainer-back-btn"
          onClick={() => navigate(location.key === "default" ? "/" : -1)}
        >
          ← Back
        </button>

        <div className="trainer-heading">
          <span className="trainer-kicker">Our Coaches</span>
          <h1>Meet the Trainers</h1>
        </div>
        <ThemeToggle className="trainer-theme-toggle" />
      </header>

      <main className="trainer-container">
        <section className="trainer-hero">
          <div>
            <span className="mini-label">Certified experts</span>
            <h2>Train with professionals who know results.</h2>
          </div>
          <button className="btn trainer-cta" onClick={() => onNavigate && onNavigate("login")}>
            Book a Session
          </button>
        </section>

        <section className="trainer-grid">
          {loading ? (
            <p className="trainer-list-message" role="status">Loading trainers…</p>
          ) : error ? (
            <p className="trainer-list-message trainer-list-error" role="alert">{error}</p>
          ) : trainers.length ? (
            trainers.map((trainer) => (
              <article key={trainer.id} className="trainer-card-item">
                <div className="trainer-avatar">{getInitials(trainer.fullname)}</div>
                <h3>{trainer.fullname}</h3>
                <p className="trainer-specialty">{trainer.specialty}</p>
                {isAdmin && (
                  <div className="trainer-card-actions">
                    <button
                      type="button"
                      className="trainer-edit-button"
                      onClick={() => {
                        setEditError("");
                        setEditingTrainer({
                          id: trainer.id,
                          fullname: trainer.fullname,
                          email: trainer.email,
                          specialty: trainer.specialty,
                        });
                      }}
                    >
                      Edit profile
                    </button>
                    <button
                      type="button"
                      className="trainer-delete-button"
                      onClick={() => handleTrainerDelete(trainer)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </article>
            ))
          ) : (
            <p className="trainer-list-message">No trainers have been added yet.</p>
          )}
        </section>
        {deleteError && <p className="trainer-list-message trainer-list-error" role="alert">{deleteError}</p>}
      </main>
      {editingTrainer && (
        <div className="trainer-edit-overlay">
          <section
            className="trainer-edit-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="trainer-edit-title"
          >
            <div className="trainer-edit-heading">
              <h2 id="trainer-edit-title">Edit trainer profile</h2>
              <button
                type="button"
                className="trainer-edit-close"
                onClick={() => setEditingTrainer(null)}
                aria-label="Close edit trainer profile"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleTrainerUpdate}>
              <label>
                Full name
                <input
                  type="text"
                  value={editingTrainer.fullname}
                  onChange={(event) =>
                    setEditingTrainer({ ...editingTrainer, fullname: event.target.value })
                  }
                  required
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={editingTrainer.email}
                  onChange={(event) =>
                    setEditingTrainer({ ...editingTrainer, email: event.target.value })
                  }
                  required
                />
              </label>
              <label>
                Specialty
                <input
                  type="text"
                  value={editingTrainer.specialty}
                  onChange={(event) =>
                    setEditingTrainer({ ...editingTrainer, specialty: event.target.value })
                  }
                  required
                />
              </label>
              {editError && <p className="trainer-edit-error" role="alert">{editError}</p>}
              <div className="trainer-edit-actions">
                <button
                  type="button"
                  className="trainer-edit-cancel"
                  onClick={() => setEditingTrainer(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="trainer-edit-save" disabled={savingEdit}>
                  {savingEdit ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default Trainer;
