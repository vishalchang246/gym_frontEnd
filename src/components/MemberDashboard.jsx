import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../Pages/DashboardPage.css";
import "./AdminDashboard.css";
import "./MemberDashboard.css";
import ThemeToggle from "./ThemeToggle";

const MemberDashboard = () => {
  const navigate = useNavigate();
  const [profile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("profile") || "{}");
    } catch {
      return {};
    }
  });
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [trainingLoading, setTrainingLoading] = useState(Boolean(profile.memberId));
  const [trainingError, setTrainingError] = useState("");
  const memberName = profile.name || "Gym Member";
  const initials = memberName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
  useEffect(() => {
    if (!profile.memberId) {
      return;
    }

    let cancelled = false;
    const loadTraining = async () => {
      try {
        const query = `memberId=${encodeURIComponent(profile.memberId)}`;
        const [plansResponse, sessionsResponse] = await Promise.all([
          fetch(`http://localhost:5000/api/training/workouts?${query}`),
          fetch(`http://localhost:5000/api/training/sessions?${query}`),
        ]);
        const [plansData, sessionsData] = await Promise.all([
          plansResponse.json(),
          sessionsResponse.json(),
        ]);
        if (!plansResponse.ok) {
          throw new Error(plansData.message || "Unable to load your workout plans.");
        }
        if (!sessionsResponse.ok) {
          throw new Error(sessionsData.message || "Unable to load your scheduled sessions.");
        }
        if (!cancelled) {
          setWorkoutPlans(plansData.plans);
          setSessions(sessionsData.sessions);
        }
      } catch (error) {
        if (!cancelled) {
          setTrainingError(error.message || "Unable to connect to the server.");
        }
      } finally {
        if (!cancelled) {
          setTrainingLoading(false);
        }
      }
    };

    loadTraining();
    return () => {
      cancelled = true;
    };
  }, [profile.memberId]);

  const handleLogout = () => {
    localStorage.removeItem("role");
    localStorage.removeItem("profile");
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-layout member-dashboard-layout">
      <aside className="dashboard-sidebar" aria-label="Member navigation">
        <div className="sidebar-brand"><img className="sidebar-brand-mark" src="/gym-logo.svg" alt="Gym Site logo" /><span>GYM SITE</span></div>
        <nav className="sidebar-nav">
          <NavLink to="/member-dashboard" className="sidebar-link"><span aria-hidden="true">▦</span>Dashboard</NavLink>
          <NavLink to="/profile" className="sidebar-link"><span aria-hidden="true">◉</span>Profile</NavLink>
        </nav>
        <button type="button" className="sidebar-link sidebar-logout" onClick={handleLogout}><span aria-hidden="true">↪</span>Logout</button>
      </aside>
      <main className="dashboard">
        <div className="dashboard-page-heading">
          <h2>Welcome, {memberName}</h2>
          <ThemeToggle />
        </div>
        <section className="member-welcome-banner" aria-label="Member dashboard welcome">
          <div className="member-welcome-copy">
            <span className="dashboard-eyebrow">Your fitness journey</span>
            <h2>Every rep takes you closer to your goals.</h2>
            <p>Stay consistent, celebrate progress, and enjoy the process.</p>
          </div>
          <div className="member-welcome-art" aria-hidden="true">
            <span className="member-twinkle member-twinkle-one">✦</span>
            <span className="member-twinkle member-twinkle-two">✧</span>
            <span className="member-twinkle member-twinkle-three">✦</span>
            <span className="member-twinkle member-twinkle-four">✧</span>
            <span className="member-twinkle member-twinkle-five">✦</span>
            <img className="member-hero-cartoon member-hero-dumbbell" src="/gym-barbell-buddy.svg" alt="" />
            <img className="member-hero-cartoon member-hero-sneaker" src="/gym-water-bottle-buddy.svg" alt="" />
          </div>
        </section>
        <section className="member-profile-card" aria-label="Your profile">
          <div className="member-profile-avatar" aria-hidden="true">{initials || "GM"}</div>
          <div className="member-profile-copy">
            <span className="dashboard-eyebrow">Member profile</span>
            <h3>{memberName}</h3>
            <p>{profile.email || "No email provided"}</p>
          </div>
          <div className="member-profile-meta">
            <span>Account type</span>
            <strong>Gym Member</strong>
          </div>
          {profile.gender && (
            <div className="member-profile-meta">
              <span>Gender</span>
              <strong>{profile.gender}</strong>
            </div>
          )}
        </section>
        <div className="stats-grid">
          <div className="stat-card"><img className="member-stat-cartoon" src="/gym-sneaker-buddy.svg" alt="" aria-hidden="true" /><h3>{profile.selectedPlan || "No plan selected"}</h3><p>Membership Plan</p></div>
          <div className="stat-card"><img className="member-stat-cartoon" src="/gym-kettlebell-buddy.svg" alt="" aria-hidden="true" /><h3>24</h3><p>Workouts Completed</p></div>
          <div className="stat-card"><img className="member-stat-cartoon" src="/gym-stopwatch-buddy.svg" alt="" aria-hidden="true" /><h3>82%</h3><p>Fitness Progress</p><small>+12% this month</small></div>
        </div>

        <section className="member-dashboard-grid">
          <div className="trainer-panel">
            <div className="trainer-panel-heading">
              <div><span className="dashboard-eyebrow">Your calendar</span><h3>Scheduled Sessions</h3></div>
              <span className="trainer-panel-count">{sessions.length} sessions</span>
            </div>
            {trainingLoading ? <p role="status">Loading your sessions…</p> : sessions.length ? (
              <div className="member-workout-list">
                {sessions.map((session) => (
                  <div className="member-workout-item" key={session.id}>
                    <strong>{new Date(session.startsAt).toLocaleDateString()}</strong>
                    <div><b>{session.title}</b><span>{new Date(session.startsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} · {session.durationMinutes} minutes</span></div>
                    <em>{session.trainerName}</em>
                  </div>
                ))}
              </div>
            ) : <p>No sessions have been scheduled for you yet.</p>}
          </div>

          <div className="trainer-panel focus-panel">
            <div className="trainer-panel-heading">
              <div><span className="dashboard-eyebrow">Made for you</span><h3>Your Workout Plans</h3></div>
              <span className="trainer-panel-count">{workoutPlans.length} plans</span>
            </div>
            {trainingLoading ? <p role="status">Loading your plans…</p> : workoutPlans.length ? (
              <div className="assigned-plan-list">
                {workoutPlans.map((plan) => (
                  <article className="assigned-plan-item" key={plan.id}>
                    <div><strong>{plan.title}</strong><span>{plan.duration} · Coach {plan.trainerName}</span></div>
                    <p>{plan.description}</p>
                  </article>
                ))}
              </div>
            ) : <p>Your trainer has not assigned a workout plan yet.</p>}
          </div>
        </section>
        {trainingError && <p className="trainer-form-message error" role="alert">{trainingError}</p>}

        <h3>Membership Details</h3>
        <table>
          <tbody>
            <tr><th>Member</th><td>{memberName}</td></tr>
            <tr><th>Email</th><td>{profile.email || "Not provided"}</td></tr>
            <tr><th>Selected Plan</th><td>{profile.selectedPlan || "No plan selected"}</td></tr>
            {profile.memberId && <tr><th>Member ID</th><td>{profile.memberId}</td></tr>}
            {profile.gender && <tr><th>Gender</th><td>{profile.gender}</td></tr>}
            <tr><th>Trainer</th><td>Aarav Sharma</td></tr>
            <tr><th>Membership Expires</th><td>15 Dec 2026</td></tr>
          </tbody>
        </table>
      </main>
    </div>
  );
};

export default MemberDashboard;