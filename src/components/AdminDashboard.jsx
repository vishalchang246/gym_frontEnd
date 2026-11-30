import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../Pages/DashboardPage.css";
import "./AdminDashboard.css";
import { useTheme } from "./useTheme";
import ThemeToggle from "./ThemeToggle";

const AdminDashboard = () => { 
  const navigate = useNavigate();
  const { theme } = useTheme();
  const activeMemberships = 95;
  const [recentMembers, setRecentMembers] = useState([]);
  const [totalMembers, setTotalMembers] = useState(null);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [membersError, setMembersError] = useState("");
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberPassword, setMemberPassword] = useState("");
  const [memberGender, setMemberGender] = useState("");
  const [memberSelectedPlan, setMemberSelectedPlan] = useState("");
  const [memberError, setMemberError] = useState("");
  const [memberNotice, setMemberNotice] = useState("");
  const [savingMember, setSavingMember] = useState(false);
  const [trainers, setTrainers] = useState([]);
  const [trainerName, setTrainerName] = useState("");
  const [trainerEmail, setTrainerEmail] = useState("");
  const [trainerPassword, setTrainerPassword] = useState("");
  const [trainerSpecialty, setTrainerSpecialty] = useState("");
  const [trainerError, setTrainerError] = useState("");
  const [trainerNotice, setTrainerNotice] = useState("");
  const [loadingTrainers, setLoadingTrainers] = useState(true);
  const [savingTrainer, setSavingTrainer] = useState(false);
  const [editingProfile, setEditingProfile] = useState(null);
  const [profileEditError, setProfileEditError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileActionError, setProfileActionError] = useState("");
  useEffect(() => {
    const loadMembers = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/members?all=true");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load members.");
        }
        setRecentMembers(data.members);
        setTotalMembers(data.total);
      } catch (error) {
        setMembersError(error.message || "Unable to connect to the server.");
      } finally {
        setLoadingMembers(false);
      }
    };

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
      } catch (error) {
        setTrainerError(error.message || "Unable to connect to the server.");
      } finally {
        setLoadingTrainers(false);
      }
    };

    loadMembers();
    loadTrainers();
  }, []);

  const handleCreateMember = async (event) => {
    event.preventDefault();
    setMemberError("");
    setMemberNotice("");
    setSavingMember(true);

    try {
      const response = await fetch("http://localhost:5000/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullname: memberName.trim(),
          email: memberEmail.trim().toLowerCase(),
          password: memberPassword,
          gender: memberGender.trim(),
          selectedPlan: memberSelectedPlan,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to create member account.");
      }

      setRecentMembers((current) => [data.member, ...current]);
      setTotalMembers((current) => (current ?? 0) + 1);
      setMemberName("");
      setMemberEmail("");
      setMemberPassword("");
      setMemberGender("");
      setMemberSelectedPlan("");
      setMemberNotice(`Member account created for ${data.member.name}.`);
    } catch (error) {
      setMemberError(error.message || "Unable to connect to the server.");
    } finally {
      setSavingMember(false);
    }
  };

  const handleCreateTrainer = async (event) => {
    event.preventDefault();
    setTrainerError("");
    setTrainerNotice("");
    setSavingTrainer(true);

    try {
      const response = await fetch("http://localhost:5000/api/trainers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullname: trainerName.trim(),
          email: trainerEmail.trim().toLowerCase(),
          password: trainerPassword,
          specialty: trainerSpecialty.trim(),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create trainer account.");
      }

      setTrainers((currentTrainers) => [data.trainer, ...currentTrainers]);
      setTrainerName("");
      setTrainerEmail("");
      setTrainerPassword("");
      setTrainerSpecialty("");
      setTrainerNotice(`Trainer account created for ${data.trainer.fullname}. They can now log in with the email and password you set.`);
    } catch (error) {
      setTrainerError(error.message || "Unable to connect to the server.");
    } finally {
      setSavingTrainer(false);
    }
  };

  const openProfileEditor = (type, profile) => {
    setProfileEditError("");
    setEditingProfile({
      type,
      id: profile.id,
      fullname: type === "member" ? profile.name : profile.fullname,
      email: profile.email,
      gender: profile.gender || "",
      selectedPlan: profile.selectedPlan || "",
      specialty: profile.specialty || "",
    });
  };

  const handleProfileUpdate = async (event) => {
    event.preventDefault();
    setProfileEditError("");
    setSavingProfile(true);
    const { type, id, ...profileFields } = editingProfile;
    const endpoint = type === "member" ? "members" : "trainers";

    try {
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileFields),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      if (type === "member") {
        setRecentMembers((current) =>
          current.map((member) => member.id === id ? data.member : member)
        );
      } else {
        setTrainers((current) =>
          current.map((trainer) => trainer.id === id ? data.trainer : trainer)
        );
      }
      setEditingProfile(null);
    } catch (error) {
      setProfileEditError(error.message || "Unable to connect to the server.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteProfile = async (type, profile) => {
    const name = type === "member" ? profile.name : profile.fullname;
    if (!window.confirm(`Delete ${name}'s ${type} account? This cannot be undone.`)) {
      return;
    }

    setProfileActionError("");
    const endpoint = type === "member" ? "members" : "trainers";
    try {
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${profile.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || `Unable to delete ${type} account.`);
      }

      if (type === "member") {
        setRecentMembers((current) => current.filter((member) => member.id !== profile.id));
        setTotalMembers((current) => Math.max(0, (current ?? 1) - 1));
      } else {
        setTrainers((current) => current.filter((trainer) => trainer.id !== profile.id));
      }
    } catch (error) {
      setProfileActionError(error.message || "Unable to connect to the server.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("role");
    localStorage.removeItem("profile");
    navigate("/login", { replace: true });
  };

  return (
    <div className={`dashboard-layout admin-dashboard-layout theme-${theme}`}>
      <aside className="dashboard-sidebar" aria-label="Admin navigation">
        <div className="sidebar-brand">
          <img className="sidebar-brand-mark" src="/gym-logo.svg" alt="Gym Site logo" />
          <span>GYM SITE</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className="sidebar-link">
            <span aria-hidden="true">▦</span>
            Dashboard
          </NavLink>
          <NavLink to="/trainer" className="sidebar-link">
            <span aria-hidden="true">♙</span>
            Trainer
          </NavLink>
          <NavLink to="/members" className="sidebar-link">
            <span aria-hidden="true">♧</span>
            Members
          </NavLink>
          <NavLink to="/profile" className="sidebar-link">
            <span aria-hidden="true">◉</span>
            Profile
          </NavLink>
        </nav>

        <button type="button" className="sidebar-link sidebar-logout" onClick={handleLogout}>
          <span aria-hidden="true">↪</span>
          Logout
        </button>
      </aside>

      <main className="dashboard">
        <section className="admin-welcome-banner" aria-label="Welcome to your gym dashboard">
          <ThemeToggle className="dashboard-theme-toggle" />
          <div className="admin-welcome-copy">
            <span className="dashboard-eyebrow">Your gym, in motion</span>
            <h2>Admin Dashboard</h2>
            <p>Strong community. Stronger results.</p>
          </div>
          <div className="admin-cartoon-art" aria-hidden="true">
            <span className="cartoon-sparkle sparkle-one">✦</span>
            <span className="cartoon-sparkle sparkle-two">✦</span>
            <img className="cartoon-buddy cartoon-buddy-dumbbell" src="/gym-dumbbell-buddy.svg" alt="" />
            <img className="cartoon-buddy cartoon-buddy-kettlebell" src="/gym-kettlebell-buddy.svg" alt="" />
          </div>
        </section>

        {/* Statistics */}
        <div className="stats-grid">

          <div className="stat-card">
            <img className="admin-stat-cartoon" src="/gym-member-buddy.svg" alt="" aria-hidden="true" />
            <h3>{loadingMembers ? "…" : totalMembers ?? "—"}</h3>
            <p>Total Members</p>
          </div>

          <div className="stat-card">
            <img className="admin-stat-cartoon" src="/gym-sneaker-buddy.svg" alt="" aria-hidden="true" />
            <h3>{loadingTrainers ? "…" : trainers.length}</h3>
            <p>Total Trainers</p>
          </div>

          <div className="stat-card">
            <img className="admin-stat-cartoon" src="/gym-stopwatch-buddy.svg" alt="" aria-hidden="true" />
            <h3>{activeMemberships}</h3>
            <p>Active Memberships</p>
          </div>

        </div>

        {/* Recent Members */}
        <h3>Member Accounts</h3>

        {membersError ? (
          <p className="trainer-form-message error" role="alert">{membersError}</p>
        ) : loadingMembers ? (
          <p>Loading recent members…</p>
        ) : recentMembers.length ? (
          <div
            className="member-accounts-table-wrap"
            role="region"
            aria-label="Member accounts"
            tabIndex={0}
          >
            <table className="member-accounts-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Member Plan</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentMembers.map((member) => (
                  <tr key={member.id}>
                    <td>{member.name}</td>
                    <td>{member.email}</td>
                    <td>{member.role}</td>
                    <td>
                      <span className={`member-plan-badge${member.selectedPlan ? "" : " is-empty"}`}>
                        {member.selectedPlan || "No plan selected"}
                      </span>
                    </td>
                    <td>{new Date(member.joinedAt).toLocaleDateString()}</td>
                    <td>
                      <div className="member-account-actions">
                        <button
                          type="button"
                          className="profile-edit-button"
                          onClick={() => openProfileEditor("member", member)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="profile-delete-button"
                          onClick={() => handleDeleteProfile("member", member)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No member accounts have been created yet.</p>
        )}
        {profileActionError && <p className="trainer-form-message error" role="alert">{profileActionError}</p>}

        <section className="trainer-panel admin-trainer-management">
          <div className="trainer-panel-heading">
            <div>
              <span className="dashboard-eyebrow">Member management</span>
              <h3>Add a member</h3>
            </div>
            <img className="admin-panel-cartoon" src="/gym-water-bottle-buddy.svg" alt="" aria-hidden="true" />
          </div>
          <p>Create login credentials for a new member account.</p>
          <form className="trainer-create-form" onSubmit={handleCreateMember}>
            <label>
              Full name
              <input type="text" value={memberName} onChange={(event) => setMemberName(event.target.value)} autoComplete="name" required />
            </label>
            <label>
              Email
              <input type="email" value={memberEmail} onChange={(event) => setMemberEmail(event.target.value)} autoComplete="email" required />
            </label>
            <label>
              Temporary password
              <input type="password" value={memberPassword} onChange={(event) => setMemberPassword(event.target.value)} autoComplete="new-password" minLength={6} required />
            </label>
            <label>
              Gender
              <input type="text" value={memberGender} onChange={(event) => setMemberGender(event.target.value)} required />
            </label>
            <label>
              Member plan
              <select
                className="member-plan-select"
                value={memberSelectedPlan}
                onChange={(event) => setMemberSelectedPlan(event.target.value)}
                required
              >
                <option value="" disabled>Select a membership plan</option>
                <option value="Beginner's Strength">Beginner's Strength</option>
                <option value="Muscle Builder">Muscle Builder</option>
                <option value="Endurance Challenge">Endurance Challenge</option>
              </select>
            </label>
            <button className="member-action-btn" type="submit" disabled={savingMember}>
              {savingMember ? "Creating account…" : "Create member account"}
            </button>
          </form>
          {memberError && <p className="trainer-form-message error" role="alert">{memberError}</p>}
          {memberNotice && <p className="trainer-form-message success" role="status">{memberNotice}</p>}
        </section>

        <section className="trainer-panel admin-trainer-management">
          <div className="trainer-panel-heading">
            <div>
              <span className="dashboard-eyebrow">Team management</span>
              <h3>Add a trainer</h3>
            </div>
            <img className="admin-panel-cartoon" src="/gym-barbell-buddy.svg" alt="" aria-hidden="true" />
          </div>
          <p>Create login credentials so the trainer can access their dashboard.</p>
          <form className="trainer-create-form" onSubmit={handleCreateTrainer}>
            <label>
              Full name
              <input
                type="text"
                value={trainerName}
                onChange={(event) => setTrainerName(event.target.value)}
                autoComplete="name"
                required
              />
            </label>
            <label>
              Email / login ID
              <input
                type="email"
                value={trainerEmail}
                onChange={(event) => setTrainerEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </label>
            <label>
              Temporary password
              <input
                type="password"
                value={trainerPassword}
                onChange={(event) => setTrainerPassword(event.target.value)}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </label>
            <label>
              Specialty
              <input
                type="text"
                value={trainerSpecialty}
                onChange={(event) => setTrainerSpecialty(event.target.value)}
                placeholder="e.g. Strength Coach"
                required
              />
            </label>
            <button className="member-action-btn" type="submit" disabled={savingTrainer}>
              {savingTrainer ? "Creating account…" : "Create trainer account"}
            </button>
          </form>
          {trainerError && <p className="trainer-form-message error" role="alert">{trainerError}</p>}
          {trainerNotice && <p className="trainer-form-message success" role="status">{trainerNotice}</p>}
        </section>

        <h3>Trainer Accounts</h3>
        {loadingTrainers ? (
          <p>Loading trainer accounts…</p>
        ) : trainers.length ? (
          <div
            className="trainer-accounts-table-wrap"
            role="region"
            aria-label="Trainer accounts"
            tabIndex={0}
          >
            <table className="trainer-accounts-table">
              <thead>
                <tr><th>Name</th><th>Email / Login ID</th><th>Specialty</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {trainers.map((trainer) => (
                  <tr key={trainer.id}>
                    <td>{trainer.fullname}</td>
                    <td>{trainer.email}</td>
                    <td>{trainer.specialty}</td>
                    <td>
                      <div className="member-account-actions">
                        <button
                          type="button"
                          className="profile-edit-button"
                          onClick={() => openProfileEditor("trainer", trainer)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="profile-delete-button"
                          onClick={() => handleDeleteProfile("trainer", trainer)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No trainer accounts have been created yet.</p>
        )}

        {editingProfile && (
          <div className="profile-edit-overlay">
            <section
              className="profile-edit-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="profile-edit-title"
            >
              <div className="profile-edit-heading">
                <h3 id="profile-edit-title">
                  Edit {editingProfile.type === "member" ? "Member" : "Trainer"} Profile
                </h3>
                <button
                  type="button"
                  className="profile-edit-close"
                  onClick={() => setEditingProfile(null)}
                  aria-label="Close edit profile"
                >
                  ×
                </button>
              </div>
              <form className="trainer-create-form" onSubmit={handleProfileUpdate}>
                <label>
                  Full name
                  <input
                    type="text"
                    value={editingProfile.fullname}
                    onChange={(event) => setEditingProfile({ ...editingProfile, fullname: event.target.value })}
                    autoComplete="name"
                    required
                  />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    value={editingProfile.email}
                    onChange={(event) => setEditingProfile({ ...editingProfile, email: event.target.value })}
                    autoComplete="email"
                    required
                  />
                </label>
                {editingProfile.type === "member" ? (
                  <>
                    <label>
                      Gender
                      <input
                        type="text"
                        value={editingProfile.gender}
                        onChange={(event) => setEditingProfile({ ...editingProfile, gender: event.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Member plan
                      <select
                        className="member-plan-select"
                        value={editingProfile.selectedPlan}
                        onChange={(event) => setEditingProfile({ ...editingProfile, selectedPlan: event.target.value })}
                      >
                        <option value="">No plan selected</option>
                        <option value="Beginner's Strength">Beginner's Strength</option>
                        <option value="Muscle Builder">Muscle Builder</option>
                        <option value="Endurance Challenge">Endurance Challenge</option>
                      </select>
                    </label>
                  </>
                ) : (
                  <label>
                    Specialty
                    <input
                      type="text"
                      value={editingProfile.specialty}
                      onChange={(event) => setEditingProfile({ ...editingProfile, specialty: event.target.value })}
                      required
                    />
                  </label>
                )}
                {profileEditError && <p className="trainer-form-message error" role="alert">{profileEditError}</p>}
                <div className="profile-edit-actions">
                  <button type="button" className="profile-edit-cancel" onClick={() => setEditingProfile(null)}>
                    Cancel
                  </button>
                  <button className="member-action-btn" type="submit" disabled={savingProfile}>
                    {savingProfile ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

      </main>
    </div>
  );
};

export default AdminDashboard;
