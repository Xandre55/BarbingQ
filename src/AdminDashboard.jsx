import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "./api";
import useLiveEvents from "./useLiveEvents";
import StaffShell from "./StaffShell";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await fetch(`${API_URL}/api/admin/dashboard`, { credentials: "include" });
      const body = await res.json().catch(() => ({}));
      if (res.status === 401) return navigate("/login", { replace: true });
      if (!res.ok) throw new Error(body.message || "You cannot view this page.");
      setData(body);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { load(); }, []);
  useLiveEvents(load);

  if (error) {
    return (
      <StaffShell label="Admin">
        <div>
          <h1 className="hello small">No access</h1>
          <p className="summary">{error}</p>
        </div>
        <button className="btn" style={{ justifySelf: "start" }} onClick={() => navigate("/dashboard", { replace: true })}>
          Go to my dashboard
        </button>
      </StaffShell>
    );
  }
  if (!data) return <div className="dash-loading">Loading…</div>;

  const { totals, shops, recentActivity } = data;

  return (
    <StaffShell label="Admin">
      <div>
        <h1 className="hello small">Site activity</h1>
        <p className="summary">Live queue traffic across BarbingQ.</p>
      </div>

      <div className="split">
        <div className="ticket-wrap">
          <section className="ticket">
            <div className="stub"><span>{totals.activeQueues}</span></div>
            <div className="ticket-body">
              <h2>Waiting right now</h2>
              <p>
                {totals.totalJoins} joins across {totals.shops} shops, and {totals.served} customers served.
              </p>
            </div>
          </section>
        </div>

        <section className="board">
          <h2>Per barber</h2>
          <ul className="menu">
            {shops.map((shop) => (
              <li className="menu-row" key={shop.id}>
                <div className="menu-name">
                  <b>{shop.name}</b>
                  <span>{shop.area}{shop.open ? "" : ", closed"}</span>
                </div>
                <span className="leader" aria-hidden="true" />
                <span className="menu-wait">{shop.waiting}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <div className="head"><h2>Recent activity</h2></div>
        <ul className="stamps">
          {recentActivity.length ? recentActivity.map((item) => (
            <li className="stamp-row" key={item.id}>
              <div className="stamp">
                <strong>{new Date(item.at).getDate()}</strong>
                <span>{new Date(item.at).toLocaleString("en", { month: "short" })}</span>
              </div>
              <div className="stamp-info">
                <b>{item.message}</b>
                <span>{new Date(item.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
              </div>
            </li>
          )) : <li className="stamp-row">No activity yet.</li>}
        </ul>
      </section>
    </StaffShell>
  );
}