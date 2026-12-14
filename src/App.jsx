import { Routes, Route, Navigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import SignIn from "./SignIn";
import Signup from "./SignUp";
import Dashboard from "./Dashboard";
import BarberDashboard from "./BarberDashboard";
import AdminDashboard from "./AdminDashboard";

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<SignIn />} />
        <Route path="/signup" element={<Signup />} />
      </Route>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/barber" element={<BarberDashboard />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
