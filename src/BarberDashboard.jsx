import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "./api";
import useLiveEvents from "./useLiveEvents";
import StaffShell from "./StaffShell";

const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export default function BarberDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");           // the page cannot be shown at all
  const [actionError, setActionError] = useState(""); // a button press failed
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch(`${API_URL}/api/barber/dashboard`, { credentials: "include" });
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
  // a customer joined or left (or another screen served someone): fetch the fresh queue
  useLiveEvents(load);

  const serveNext = async () => {
    setBusy(true); // disables the button, so a double click cannot serve two people
    setActionError("");
    try {
      const res = await fetch(`${API_URL}/api/barber/serve-next`, { method: "POST", credentials: "include" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) setActionError(body.message || "Could not mark this customer as served.");
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <StaffShell label="Barber">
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

  const next = data.queue[0];
  const others = data.queue.length - 1;

  return (
    <StaffShell label="Barber">
      <div>
        <h1 className="hello small">{data.shop.name}</h1>
        <p className="summary">
          {data.queue.length} waiting now. {data.totalJoined} people have joined this shop in total.
        </p>
      </div>

      <div className="split">
        <div className="ticket-wrap">
          <section className={`ticket ${next ? "" : "blank"}`}>
            <div className="stub"><span>{next ? data.queue.length : "-"}</span></div>
            <div className="ticket-body">
              {next ? (
                <>
                  <h2>Next up: {next.userName}</h2>
                  <p className="when">Joined at {time(next.joinedAt)}.</p>
                  <p className="fine">{others === 0 ? "Nobody else is waiting." : `${others} more waiting after them.`}</p>
                  <button className="btn" onClick={serveNext} disabled={busy}>
                    {busy ? "Saving…" : "Mark as served"}
                  </button>
                </>
              ) : (
                <>
                  <h2>Nobody waiting</h2>
                  <p>New customers show up here the moment they join.</p>
                </>
              )}
              {actionError && <p className="field-error">{actionError}</p>}
            </div>
          </section>
        </div>

        <section className="board">
          <h2>Current queue</h2>
          <ul className="menu">
            {data.queue.length ? data.queue.map((entry) => (
              <li className="menu-row" key={entry.id}>
                <div className="menu-name">
                  <b>#{entry.position} · {entry.userName}</b>
                  <span>Joined {time(entry.joinedAt)}</span>
                </div>
                <span className="leader" aria-hidden="true" />
              </li>
            )) : <li className="menu-row">Nobody is waiting yet.</li>}
          </ul>
        </section>
      </div>

      <section>
        <div className="head"><h2>Served in the last {data.historyDays} days</h2></div>
        <ul className="stamps">
          {data.served.length ? data.served.map((item) => (
            <li className="stamp-row" key={item.id}>
              <div className="stamp">
                <strong>{new Date(item.servedAt).getDate()}</strong>
                <span>{new Date(item.servedAt).toLocaleString("en", { month: "short" })}</span>
              </div>
              <div className="stamp-info">
                <b>{item.userName}</b>
                <span>Served at {time(item.servedAt)}, waited {item.waitedMin} min</span>
              </div>
            </li>
          )) : <li className="stamp-row">Nobody served yet.</li>}
        </ul>
      </section>
    </StaffShell>
  );
}