import MembershipPage from "./Pages/MembershipPage";
import HomePage from "./Pages/HomePage";
import PlanPage from "./Pages/PlanPage";
import DashboardPage from "./Pages/DashboardPage";
import Trainer from "./components/Trainer";
import TrainerDashboard from "./components/TrainerDashboard";
import MemberDashboard from "./components/MemberDashboard";
import Members from "./components/Members";
import Profile from "./components/Profile";
import Login from "./components/Login";
import ContactUs from "./components/ContactUs";
import { ThemeProvider } from "./components/ThemeProvider";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./components/Home.css";
import "./App.css";

const RequireAuth = ({ roles, children }) => {
  const role = localStorage.getItem("role");

  if (!role || (roles && !roles.includes(role))) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return(
    
  <>
   <BrowserRouter>
      <ThemeProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/membership" element={<MembershipPage />} />
          <Route path="/plan" element={<PlanPage />} />
          <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
          <Route path="/trainer" element={<RequireAuth roles={["admin"]}><Trainer /></RequireAuth>} />
          <Route path="/trainer-dashboard" element={<RequireAuth roles={["trainer"]}><TrainerDashboard /></RequireAuth>} />
          <Route path="/member-dashboard" element={<RequireAuth roles={["member"]}><MemberDashboard /></RequireAuth>} />
          <Route path="/members" element={<RequireAuth roles={["admin", "trainer"]}><Members /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/contact" element={<ContactUs />} />
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  </>
  )
}

export default App;