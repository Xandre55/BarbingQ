import { useNavigate } from "react-router-dom";
import { API_URL } from "./api";
import "./dashboard.css";

/* The frame shared by the barber and admin pages: header, pole stripe, logout.
   `children` is whatever you put between <StaffShell> and </StaffShell>. */
export default function StaffShell({ label, children }) {
  const navigate = useNavigate();

  const logout = async () => {
    await fetch(`${API_URL}/api/auth/logout`, { method: "POST", credentials: "include" });
    navigate("/login", { replace: true });
  };

  return (
    <div className="dash">
      <header className="bar">
        <div className="bar-in">
          <div className="brandmark">
            <img src="/Logo.svg" alt="" />
            <span>BarbingQ</span>
          </div>
          <div className="me">
            <span>{label}</span>
            <button className="btn quiet small" onClick={logout}>Log out</button>
          </div>
        </div>
        <div className="pole-strip" />
      </header>
      <main className="page">{children}</main>
    </div>
  );
}