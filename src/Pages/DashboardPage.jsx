import { Navigate } from "react-router-dom";
import "../Pages/DashboardPage.css";
import AdminDashboard from "../components/AdminDashboard";
import TrainerDashboard from "../components/TrainerDashboard";
import MemberDashboard from "../components/MemberDashboard";

const DashboardPage = () => {
  const role = localStorage.getItem("role");

  if (role === "admin") return <AdminDashboard />;
  if (role === "trainer") return <TrainerDashboard />;
  if (role === "member") return <MemberDashboard />;

  return <Navigate to="/login" replace />;
};

export default DashboardPage;