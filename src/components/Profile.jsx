import { NavLink, Navigate, useNavigate } from "react-router-dom";
import "../Pages/DashboardPage.css";
import "./AdminDashboard.css";
import "./Profile.css";
import ThemeToggle from "./ThemeToggle";

const roleDetails = {
  admin: {
    label: "Administrator",
    dashboard: "/dashboard",
    navigation: [
      { to: "/dashboard", label: "Dashboard", icon: "▦" },
      { to: "/trainer", label: "Trainer", icon: "♙" },
      { to: "/members", label: "Members", icon: "♧" },
    ],
  },
  trainer: {
    label: "Trainer",
    dashboard: "/trainer-dashboard",
    navigation: [
      { to: "/trainer-dashboard", label: "Dashboard", icon: "▦" },
      { to: "/members", label: "My Members", icon: "♧" },
      { to: "/plan", label: "Workout Plans", icon: "✦" },
    ],
  },
  member: {
    label: "Gym Member",
    dashboard: "/member-dashboard",
    navigation: [
      { to: "/member-dashboard", label: "Dashboard", icon: "▦" },
    ],
  },
};

const Profile = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  let profile = {};

  try {
    profile = JSON.parse(localStorage.getItem("profile") || "{}");
  } catch {
    profile = {};
  }

  const account = roleDetails[role];
  if (!account) {
    return <Navigate to="/login" replace />;
  }

  const details = [
    { label: "Full name", value: profile.name },
    { label: "Email", value: profile.email },
    { label: "Account type", value: account.label },
    ...(profile.gender ? [{ label: "Gender", value: profile.gender }] : []),
    ...(profile.specialty ? [{ label: "Specialty", value: profile.specialty }] : []),
    ...(profile.memberId ? [{ label: "Member ID", value: profile.memberId }] : []),
    ...(profile.trainerId ? [{ label: "Trainer ID", value: profile.trainerId }] : []),
  ];

  const handleLogout = () => {
    localStorage.removeItem("role");
    localStorage.removeItem("profile");
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-layout profile-dashboard-layout">
      <aside className="dashboard-sidebar" aria-label={`${account.label} navigation`}>
        <div className="sidebar-brand">
          <img className="sidebar-brand-mark" src="/gym-logo.svg" alt="Gym Site logo" />
          <span>GYM SITE</span>
        </div>
        <nav className="sidebar-nav">
          {account.navigation.map((item) => (
            <NavLink key={item.to} to={item.to} className="sidebar-link">
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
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

      <main className="dashboard profile-dashboard">
        <div className="profile-page-heading">
          <div>
            <span className="dashboard-eyebrow">Account</span>
            <h2>My Profile</h2>
          </div>
          <ThemeToggle />
        </div>
        <section className="profile-account-card" aria-label="Your account details">
          <div className="member-profile-avatar" aria-hidden="true">
            {profile.name?.trim().charAt(0).toUpperCase() || "U"}
          </div>
          <div className="profile-account-details">
            {details.map((detail) => (
              <div className="profile-detail" key={detail.label}>
                <span>{detail.label}</span>
                <strong>{detail.value || "Not provided"}</strong>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Profile;
