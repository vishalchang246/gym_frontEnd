import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../Pages/DashboardPage.css";
import "./AdminDashboard.css";
import "./TrainerDashboard.css";
import ThemeToggle from "./ThemeToggle";

const TrainerDashboard = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => {
    let savedProfile = {};
    try {
      savedProfile = JSON.parse(localStorage.getItem("profile") || "{}");
    } catch {
      savedProfile = {};
    }
    return savedProfile;
  });
  const [profileError, setProfileError] = useState("");
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [membersError, setMembersError] = useState("");
  const [plans, setPlans] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loadingTrainingData, setLoadingTrainingData] = useState(false);
  const [trainingDataError, setTrainingDataError] = useState("");
  const [planForm, setPlanForm] = useState({
    memberId: "",
    title: "",
    duration: "",
    description: "",
  });
  const [sessionForm, setSessionForm] = useState({
    memberId: "",
    title: "",
    startsAt: "",
    durationMinutes: "60",
    notes: "",
  });
  const [savingPlan, setSavingPlan] = useState(false);
  const [savingSession, setSavingSession] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");


  useEffect(() => {
    if (!profile.trainerId) {
      return;
    }

    const loadTrainerProfile = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/trainers/${profile.trainerId}`
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load trainer profile.");
        }

        const updatedProfile = {
          name: data.trainer.fullname,
          email: data.trainer.email,
          specialty: data.trainer.specialty,
          trainerId: data.trainer.id,
        };
        setProfile(updatedProfile);
        localStorage.setItem("profile", JSON.stringify(updatedProfile));
      } catch (error) {
        setProfileError(error.message || "Unable to connect to the server.");
      }
    };

    loadTrainerProfile();
  }, [profile.trainerId]);

  useEffect(() => {
    const loadMembers = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/members?all=true");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load members.");
        }
        if (!Array.isArray(data.members)) {
          throw new Error("The server returned an invalid member list.");
        }
        setMembers(data.members);
      } catch (error) {
        setMembersError(error.message || "Unable to connect to the server.");
      } finally {
        setLoadingMembers(false);
      }
    };

    loadMembers();
  }, []);

  useEffect(() => {
    if (!profile.email) {
      return;
    }

    let cancelled = false;
    const loadTrainingData = async () => {
      setLoadingTrainingData(true);
      setTrainingDataError("");
      try {
        const trainerQuery = `trainerEmail=${encodeURIComponent(profile.email)}`;
        const [plansResponse, sessionsResponse] = await Promise.all([
          fetch(`http://localhost:5000/api/training/workouts?${trainerQuery}`),
          fetch(`http://localhost:5000/api/training/sessions?${trainerQuery}`),
        ]);
        const [plansData, sessionsData] = await Promise.all([
          plansResponse.json(),
          sessionsResponse.json(),
        ]);
        if (!plansResponse.ok) {
          throw new Error(plansData.message || "Unable to load workout plans.");
        }
        if (!sessionsResponse.ok) {
          throw new Error(sessionsData.message || "Unable to load scheduled sessions.");
        }
        if (!cancelled) {
          setPlans(plansData.plans);
          setSessions(sessionsData.sessions);
        }
      } catch (error) {
        if (!cancelled) {
          setTrainingDataError(error.message || "Unable to connect to the server.");
        }
      } finally {
        if (!cancelled) {
          setLoadingTrainingData(false);
        }
      }
    };

    loadTrainingData();
    return () => {
      cancelled = true;
    };
  }, [profile.email]);

  const handleCreatePlan = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionNotice("");
    setSavingPlan(true);

    try {
      const response = await fetch("http://localhost:5000/api/training/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...planForm,
          trainerName: profile.name,
          trainerEmail: profile.email,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to create workout plan.");
      }
      setPlans((current) => [data.plan, ...current]);
      setPlanForm({ memberId: "", title: "", duration: "", description: "" });
      setActionNotice(`Workout plan assigned to ${data.plan.member.name}.`);
    } catch (error) {
      setActionError(error.message || "Unable to connect to the server.");
    } finally {
      setSavingPlan(false);
    }
  };

  const handleScheduleSession = async (event) => {
    event.preventDefault();
    setActionError("");
    setActionNotice("");
    setSavingSession(true);

    try {
      const response = await fetch("http://localhost:5000/api/training/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...sessionForm,
          startsAt: new Date(sessionForm.startsAt).toISOString(),
          trainerName: profile.name,
          trainerEmail: profile.email,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to schedule session.");
      }
      setSessions((current) =>
        [...current, data.session].sort(
          (first, second) => new Date(first.startsAt) - new Date(second.startsAt)
        )
      );
      setSessionForm({
        memberId: "",
        title: "",
        startsAt: "",
        durationMinutes: "60",
        notes: "",
      });
      setActionNotice(`Session scheduled for ${data.session.member.name}.`);
    } catch (error) {
      setActionError(error.message || "Unable to connect to the server.");
    } finally {
      setSavingSession(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("role");
    localStorage.removeItem("profile");
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-layout trainer-dashboard-layout">
      <aside className="dashboard-sidebar" aria-label="Trainer navigation">
        <div className="sidebar-brand">
          <img className="sidebar-brand-mark" src="/gym-logo.svg" alt="Gym Site logo" />
          <span>GYM SITE</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/trainer-dashboard" className="sidebar-link">
            <span aria-hidden="true">▦</span>
            Dashboard
          </NavLink>
          <NavLink to="/members" className="sidebar-link">
            <span aria-hidden="true">♧</span>
            My Members
          </NavLink>
          <NavLink to="/plan" className="sidebar-link">
            <span aria-hidden="true">✦</span>
            Workout Plans
          </NavLink>
          <a href="#schedule" className="sidebar-link">
            <span aria-hidden="true">◷</span>
            Schedule
          </a>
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
        <div className="dashboard-page-heading">
          <h2>Welcome, {profile.name || "Trainer"}</h2>
          <ThemeToggle />
        </div>
        {profile.specialty && <p className="trainer-dashboard-specialty">{profile.specialty}</p>}
        {profileError && <p className="trainer-form-message error" role="alert">{profileError}</p>}

        <section className="trainer-welcome-banner" aria-label="Trainer welcome">
          <div className="trainer-welcome-copy">
            <span className="dashboard-eyebrow">Your coaching corner</span>
            <h2>Build stronger routines, one member at a time.</h2>
            <p>Keep your team moving with thoughtful plans and personal sessions.</p>
          </div>
          <div className="trainer-welcome-art" aria-hidden="true">
            <span className="trainer-art-spark trainer-art-spark-one">✦</span>
            <span className="trainer-art-spark trainer-art-spark-two">✦</span>
            <img className="trainer-cartoon trainer-cartoon-barbell" src="/gym-barbell-buddy.svg" alt="" />
            <img className="trainer-cartoon trainer-cartoon-member" src="/gym-member-buddy.svg" alt="" />
          </div>
        </section>

        <div className="stats-grid">
          <div className="stat-card">
            <img className="trainer-stat-cartoon" src="/gym-member-buddy.svg" alt="" aria-hidden="true" />
            <h3>{loadingMembers ? "—" : members.length}</h3>
            <p>Saved Members</p>
          </div>
          <div className="stat-card">
            <img className="trainer-stat-cartoon" src="/gym-stopwatch-buddy.svg" alt="" aria-hidden="true" />
            <h3>—</h3>
            <p>Sessions This Week</p>
          </div>
          <div className="stat-card">
            <img className="trainer-stat-cartoon" src="/gym-dumbbell-buddy.svg" alt="" aria-hidden="true" />
            <h3>—</h3>
            <p>Average Progress</p>
          </div>
        </div>

        <h3>Saved Members</h3>
        {membersError && <p className="trainer-form-message error" role="alert">{membersError}</p>}
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Gender</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {loadingMembers ? (
              <tr><td colSpan="4" role="status">Loading saved members…</td></tr>
            ) : membersError ? (
              <tr><td colSpan="4">Member data could not be loaded.</td></tr>
            ) : members.length ? (
              members.map((member) => (
                <tr key={member.id}>
                  <td>{member.name}</td>
                  <td>{member.email}</td>
                  <td>{member.gender}</td>
                  <td>{member.joinedAt ? new Date(member.joinedAt).toLocaleDateString() : "—"}</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="4">No saved members yet.</td></tr>
            )}
          </tbody>
        </table>

        <section className="trainer-dashboard-grid trainer-action-grid" aria-label="Member training actions">
          <div className="trainer-panel">
            <div className="trainer-action-heading">
              <div>
                <span className="dashboard-eyebrow">Personalized coaching</span>
                <h3>Assign a workout plan</h3>
              </div>
              <img src="/gym-dumbbell-buddy.svg" alt="" aria-hidden="true" />
            </div>
            <form className="trainer-action-form" onSubmit={handleCreatePlan}>
              <label>
                Member
                <select
                  value={planForm.memberId}
                  onChange={(event) => setPlanForm({ ...planForm, memberId: event.target.value })}
                  required
                  disabled={loadingMembers || members.length === 0}
                >
                  <option value="">Choose a saved member</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>{member.name} ({member.email})</option>
                  ))}
                </select>
              </label>
              <label>
                Plan name
                <input
                  value={planForm.title}
                  onChange={(event) => setPlanForm({ ...planForm, title: event.target.value })}
                  maxLength="100"
                  required
                />
              </label>
              <label>
                Duration
                <input
                  value={planForm.duration}
                  onChange={(event) => setPlanForm({ ...planForm, duration: event.target.value })}
                  placeholder="e.g. 4 weeks"
                  maxLength="50"
                  required
                />
              </label>
              <label>
                Workout details
                <textarea
                  value={planForm.description}
                  onChange={(event) => setPlanForm({ ...planForm, description: event.target.value })}
                  rows="4"
                  maxLength="2000"
                  placeholder="Exercises, sets, reps, and recovery guidance"
                  required
                />
              </label>
              <button type="submit" className="member-action-btn" disabled={savingPlan || !profile.email || members.length === 0}>
                {savingPlan ? "Saving…" : "Assign workout plan"}
              </button>
            </form>
          </div>

          <div className="trainer-panel">
            <div className="trainer-action-heading">
              <div>
                <span className="dashboard-eyebrow">One-to-one coaching</span>
                <h3>Schedule a session</h3>
              </div>
              <img src="/gym-stopwatch-buddy.svg" alt="" aria-hidden="true" />
            </div>
            <form className="trainer-action-form" onSubmit={handleScheduleSession}>
              <label>
                Member
                <select
                  value={sessionForm.memberId}
                  onChange={(event) => setSessionForm({ ...sessionForm, memberId: event.target.value })}
                  required
                  disabled={loadingMembers || members.length === 0}
                >
                  <option value="">Choose a saved member</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>{member.name} ({member.email})</option>
                  ))}
                </select>
              </label>
              <label>
                Session
                <input
                  value={sessionForm.title}
                  onChange={(event) => setSessionForm({ ...sessionForm, title: event.target.value })}
                  maxLength="100"
                  placeholder="e.g. Strength coaching"
                  required
                />
              </label>
              <label>
                Date and time
                <input
                  type="datetime-local"
                  value={sessionForm.startsAt}
                  onChange={(event) => setSessionForm({ ...sessionForm, startsAt: event.target.value })}
                  required
                />
              </label>
              <label>
                Duration (minutes)
                <input
                  type="number"
                  min="1"
                  max="480"
                  value={sessionForm.durationMinutes}
                  onChange={(event) => setSessionForm({ ...sessionForm, durationMinutes: event.target.value })}
                  required
                />
              </label>
              <label>
                Notes (optional)
                <textarea
                  value={sessionForm.notes}
                  onChange={(event) => setSessionForm({ ...sessionForm, notes: event.target.value })}
                  rows="3"
                  maxLength="1000"
                />
              </label>
              <button type="submit" className="member-action-btn" disabled={savingSession || !profile.email || members.length === 0}>
                {savingSession ? "Saving…" : "Schedule session"}
              </button>
            </form>
          </div>
        </section>

        {actionError && <p className="trainer-form-message error" role="alert">{actionError}</p>}
        {actionNotice && <p className="trainer-action-notice" role="status">{actionNotice}</p>}
        {trainingDataError && <p className="trainer-form-message error" role="alert">{trainingDataError}</p>}

        <section className="trainer-dashboard-grid" id="schedule">
          <div className="trainer-panel">
            <div className="trainer-panel-heading">
              <div>
                <span className="dashboard-eyebrow">Your calendar</span>
                <h3>Scheduled Sessions</h3>
              </div>
              <span className="trainer-panel-count">{sessions.length} sessions</span>
            </div>
            {loadingTrainingData ? <p role="status">Loading sessions…</p> : sessions.length ? (
              <div className="session-list">
                {sessions.map((session) => (
                  <div className="session-item" key={session.id}>
                    <strong>{new Date(session.startsAt).toLocaleString()}</strong>
                    <div><b>{session.title} · {session.member.name}</b><span>{session.durationMinutes} minutes{session.notes ? ` · ${session.notes}` : ""}</span></div>
                  </div>
                ))}
              </div>
            ) : <p>No sessions scheduled yet.</p>}
          </div>

          <div className="trainer-panel focus-panel">
            <div className="trainer-panel-heading">
              <div>
                <span className="dashboard-eyebrow">Member programs</span>
                <h3>Assigned Workout Plans</h3>
              </div>
              <span className="trainer-panel-count">{plans.length} plans</span>
            </div>
            {loadingTrainingData ? <p role="status">Loading plans…</p> : plans.length ? (
              <div className="assigned-plan-list">
                {plans.map((plan) => (
                  <article className="assigned-plan-item" key={plan.id}>
                    <div><strong>{plan.title}</strong><span>{plan.member.name} · {plan.duration}</span></div>
                    <p>{plan.description}</p>
                  </article>
                ))}
              </div>
            ) : <p>No workout plans assigned yet.</p>}
          </div>
        </section>
      </main>
    </div>
  );
};

export default TrainerDashboard;