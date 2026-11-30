import "./Members.css";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";

function Members({ onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingMember, setEditingMember] = useState(null);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const isAdmin = localStorage.getItem("role") === "admin";

  useEffect(() => {
    const loadRecentMembers = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/members${isAdmin ? "?all=true" : ""}`
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load recent signups.");
        }
        setMembers(data.members);
      } catch (loadError) {
        setError(loadError.message || "Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    loadRecentMembers();
  }, [isAdmin]);

  const openMemberEditor = (member) => {
    setEditError("");
    setEditingMember({
      id: member.id || member._id,
      name: member.name,
      email: member.email,
      gender: member.gender || "",
    });
  };

  const handleMemberUpdate = async (event) => {
    event.preventDefault();
    setEditError("");
    setSavingEdit(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/members/${editingMember.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullname: editingMember.name.trim(),
            email: editingMember.email.trim().toLowerCase(),
            gender: editingMember.gender.trim(),
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to update member profile.");
      }

      setMembers((currentMembers) =>
        currentMembers.map((member) =>
          member.id === editingMember.id ? data.member : member
        )
      );
      setEditingMember(null);
    } catch (updateError) {
      setEditError(updateError.message || "Unable to connect to the server.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleMemberDelete = async (member) => {
    if (!window.confirm(`Delete ${member.name}'s member account? This cannot be undone.`)) {
      return;
    }

    setDeleteError("");
    try {
      const response = await fetch(`http://localhost:5000/api/members/${member.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to delete member account.");
      }
      setMembers((current) => current.filter((item) => item.id !== member.id));
    } catch (deleteFailure) {
      setDeleteError(deleteFailure.message || "Unable to connect to the server.");
    }
  };

  return (
    <div className="members-page">
      <header className="members-header">
        <button
          type="button"
          className="btn members-back-btn"
          onClick={() => navigate(location.key === "default" ? "/" : -1)}
          aria-label="Go back"
        >
          ← Back 
        </button>
        <div>
          <span className="eyebrow">Member Management</span>
          <h1>Members</h1>
        </div>
        <ThemeToggle className="members-theme-toggle" />
      </header>

      <main className="members-container">
        <section className="members-topbar">
          <div>
            <span className="eyebrow">Overview</span>
            <h2>Recent member signups</h2>
          </div>
          <button className="btn primary-soft-btn" onClick={() => (onNavigate ? onNavigate("login") : navigate("/login"))}>
            Add Member
          </button>
        </section>

        <section className="members-grid">
          {loading ? (
            <p className="members-list-message" role="status">Loading recent signups…</p>
          ) : error ? (
            <p className="members-list-message members-list-error" role="alert">{error}</p>
          ) : members.length ? (
            members.map((member) => (
              <article key={member.id} className="member-card">
                <div className="member-card-top">
                  <div className="member-avatar" aria-hidden="true">
                    {member.name?.trim().charAt(0).toUpperCase() || "M"}
                  </div>
                  <div>
                    <h3>{member.name}</h3>
                    <span>{member.email}</span>
                  </div>
                </div>
                <div className="member-meta">
                  <div>
                    <label>Role</label>
                    <strong>{member.role}</strong>
                  </div>
                  <div>
                    <label>Gender</label>
                    <strong>{member.gender || "Not provided"}</strong>
                  </div>
                </div>
                <div className="member-signup-date">
                  <label>Signed up</label>
                  <strong>
                    {member.joinedAt
                      ? new Date(member.joinedAt).toLocaleDateString()
                      : "Date unavailable"}
                  </strong>
                </div>
                {isAdmin && (
                  <div className="member-card-actions">
                    <button
                      type="button"
                      className="member-profile-edit"
                      onClick={() => openMemberEditor(member)}
                    >
                      Edit profile
                    </button>
                    <button
                      type="button"
                      className="member-profile-delete"
                      onClick={() => handleMemberDelete(member)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </article>
            ))
          ) : (
            <p className="members-list-message">No members have signed up yet.</p>
          )}
        </section>
        {deleteError && <p className="members-list-message members-list-error" role="alert">{deleteError}</p>}
        {editingMember && (
          <div className="member-edit-overlay">
            <section
              className="member-edit-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="member-edit-title"
            >
              <h2 id="member-edit-title">Edit member profile</h2>
              <form onSubmit={handleMemberUpdate}>
                <label>
                  Full name
                  <input
                    type="text"
                    value={editingMember.name}
                    onChange={(event) =>
                      setEditingMember({ ...editingMember, name: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    value={editingMember.email}
                    onChange={(event) =>
                      setEditingMember({ ...editingMember, email: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Gender
                  <input
                    type="text"
                    value={editingMember.gender}
                    onChange={(event) =>
                      setEditingMember({ ...editingMember, gender: event.target.value })
                    }
                    required
                  />
                </label>
                {editError && <p className="member-edit-error" role="alert">{editError}</p>}
                <div className="member-edit-actions">
                  <button type="button" onClick={() => setEditingMember(null)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={savingEdit}>
                    {savingEdit ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default Members;
