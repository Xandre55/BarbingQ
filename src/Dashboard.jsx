import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "./api";
import useLiveEvents from "./useLiveEvents";
import { homeFor } from "./roles";
import "./dashboard.css";

/* Past visits remain sample data until visit history is added to the API. */
const VISITS = [
  { id: 1, shop: "Royal Cuts", service: "Haircut", date: "28 Nov", waited: 18 },
  { id: 2, shop: "The Fade Lab", service: "Haircut and beard", date: "14 Nov", waited: 32 },
  { id: 3, shop: "Crown & Blade", service: "Beard trim", date: "2 Nov", waited: 6 },
  { id: 4, shop: "Royal Cuts", service: "Haircut", date: "19 Oct", waited: 21 },
];

const TABS = [
  { id: "overview", label: "Home" },
  { id: "shops", label: "Barbers" },
  { id: "history", label: "History" },
  { id: "profile", label: "Profile" },
];

const TRAVEL_MIN = 15; // how long the trip to the shop takes (make this a setting later)

/* ---------- helpers ---------- */
const titleCase = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
// seeded users are stored in capitals ("ALEX"); typed names are left alone
const displayName = (s) => (s === s.toUpperCase() ? titleCase(s) : s);

/* shows the profile picture, or the user's initials if there is none */
function Avatar({ user, size = "" }) {
  const [broken, setBroken] = useState(false);
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  if (user.avatar && !broken) {
    return (
      <img
        className={`avatar ${size}`}
        src={`${API_URL}${user.avatar}`}
        alt={displayName(user.name)}
        onError={() => setBroken(true)}
      />
    );
  }
  return (
    <span className={`avatar fallback ${size}`} aria-label={displayName(user.name)}>
      {initials}
    </span>
  );
}

/* one person standing in the line */
function Person({ you = false }) {
  return (
    <svg className={`person ${you ? "you" : ""}`} viewBox="0 0 20 28" aria-hidden="true">
      <circle cx="10" cy="7" r="5" />
      <path d="M1 27c0-7 4-11 9-11s9 4 9 11z" />
    </svg>
  );
}

/* ---------- the ticket: the one thing you check the app for ---------- */
function Ticket({ queue, onLeave, onBrowse }) {
  if (!queue) {
    return (
      <div className="ticket-wrap">
        <section className="ticket blank">
          <div className="stub">
            <span>-</span>
          </div>
          <div className="ticket-body">
            <h2>Take a number</h2>
            <p>Pick a barber and wait at home. We'll tell you when to leave.</p>
            <button className="btn" onClick={onBrowse}>Pick a barber</button>
          </div>
        </section>
      </div>
    );
  }

  const { shop, ahead, etaMin, leaveBy } = queue;
  let when;
  if (etaMin === 0) when = "No wait. Head over now.";
  else if (leaveBy) when = `About ${etaMin} min. Leave home by ${leaveBy}.`;
  else when = `About ${etaMin} min. Head over now.`;

  return (
    <div className="ticket-wrap print">
      <section className="ticket">
        <div className="stub">
          <span>{ahead + 1}</span>
        </div>
        <div className="ticket-body">
          <h2>Number {ahead + 1} at {shop.name}</h2>
          <p className="when">{when}</p>
          <div className="line" role="img" aria-label={`${ahead} people ahead of you`}>
            {Array.from({ length: ahead }, (_, i) => (
              <Person key={i} />
            ))}
            <Person you />
          </div>
          <p className="fine">
            {ahead === 0 ? "You're next." : `${ahead} ${ahead === 1 ? "person is" : "people are"} ahead of you.`}
            {" "}Based on a {TRAVEL_MIN} minute trip.
          </p>
          <button className="textbtn" onClick={onLeave}>Leave queue</button>
        </div>
      </section>
    </div>
  );
}

/* ---------- the price board: barbers listed like a window menu ---------- */
function MenuRow({ shop, queue, onJoin }) {
  const joined = queue?.shop.id === shop.id;
  const inAnotherQueue = Boolean(queue) && !joined;

  let wait = "Closed";
  if (shop.open) wait = shop.waiting === 0 ? "No wait" : `${shop.waitMin} min`;

  return (
    <li className="menu-row">
      <div className="menu-name">
        <b>{shop.name}</b>
        <span>{shop.open && shop.waiting > 0 ? `${shop.area}, ${shop.waiting} waiting` : shop.area}</span>
      </div>
      <span className="leader" aria-hidden="true" />
      <span className={`menu-wait ${shop.open ? "" : "closed"}`}>{wait}</span>
      <button
        className="btn gold small"
        disabled={!shop.open || joined || inAnotherQueue}
        title={inAnotherQueue ? "Leave your current queue first" : undefined}
        onClick={() => onJoin(shop)}
      >
        {joined ? "Joined" : "Join"}
      </button>
    </li>
  );
}

function MenuBoard({ shops, queue, onJoin, onSeeAll }) {
  return (
    <section className="board">
      <h2>Barbers near you</h2>
      <ul className="menu">
        {shops.map((shop) => (
          <MenuRow key={shop.id} shop={shop} queue={queue} onJoin={onJoin} />
        ))}
      </ul>
      {onSeeAll && (
        <button className="boardlink" onClick={onSeeAll}>See all barbers</button>
      )}
    </section>
  );
}

/* ---------- past visits, each with a date stamp ---------- */
function Stamps({ visits }) {
  return (
    <ul className="stamps">
      {visits.map((v) => {
        const [day, month] = v.date.split(" ");
        return (
          <li key={v.id} className="stamp-row">
            <div className="stamp">
              <strong>{day}</strong>
              <span>{month}</span>
            </div>
            <div className="stamp-info">
              <b>{v.shop}</b>
              <span>{v.service}, waited {v.waited} min</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- the four views ---------- */
function Overview({ first, shops, queue, onJoin, onLeave, goTo, error }) {
  const avg = Math.round(VISITS.reduce((sum, v) => sum + v.waited, 0) / VISITS.length);
  const counts = {};
  VISITS.forEach((v) => {
    counts[v.shop] = (counts[v.shop] || 0) + 1;
  });
  const usual = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

  return (
    <>
      <div>
        <h1 className="hello">Hello, {first}.</h1>
        <p className="summary">
          {VISITS.length} cuts so far, and the wait usually runs about {avg} minutes. {usual} is your usual.
        </p>
        <p className="sample">Queue availability is live. Visit history is currently sample data.</p>
        {error && <p className="field-error">{error}</p>}
      </div>

      <div className="split">
        <Ticket queue={queue} onLeave={onLeave} onBrowse={() => goTo("shops")} />
        <MenuBoard shops={shops.slice(0, 3)} queue={queue} onJoin={onJoin} onSeeAll={() => goTo("shops")} />
      </div>

      <section>
        <div className="head">
          <h2>Past tickets</h2>
          <button className="textbtn plain" onClick={() => goTo("history")}>See all</button>
        </div>
        <Stamps visits={VISITS.slice(0, 3)} />
      </section>
    </>
  );
}

function Shops({ shops, queue, onJoin, error }) {
  return (
    <>
      <h1 className="hello small">Barbers</h1>
      {error && <p className="field-error">{error}</p>}
      <MenuBoard shops={shops} queue={queue} onJoin={onJoin} />
    </>
  );
}

function History() {
  return (
    <>
      <h1 className="hello small">Past tickets</h1>
      <Stamps visits={VISITS} />
    </>
  );
}

function Profile({ user, name, onLogout }) {
  return (
    <>
      <h1 className="hello small">Your card</h1>
      <section className="idcard">
        <div className="pole-strip" />
        <div className="idcard-in">
          <Avatar user={user} size="xl" />
          <div className="idcard-info">
            <h2>{name}</h2>
            <p>{user.email}</p>
            <p className="fine">Member #{String(user.Userid).padStart(4, "0")}</p>
            <button className="btn quiet" onClick={onLogout}>Log out</button>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------- the page ---------- */
export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [shops, setShops] = useState([]);
  const [view, setView] = useState("overview");
  const [queue, setQueue] = useState(null);
  const [queueError, setQueueError] = useState("");

  // ask the backend who is logged in; no session means back to the login page
  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/auth/status`, { credentials: "include" }),
      fetch(`${API_URL}/api/shops`),
      fetch(`${API_URL}/api/queues/me`, { credentials: "include" }),
    ])
      .then(async ([status, shopsResponse, queueResponse]) => {
        if (!status.ok) throw new Error("Not logged in");
        const [statusData, shopsData, queueData] = await Promise.all([
          status.json(), shopsResponse.json(), queueResponse.json(),
        ]);
        // barbers and admins have their own pages; send them there instead of the customer view
        const home = homeFor(statusData.user.role);
        if (home !== "/dashboard") return navigate(home, { replace: true });
        setUser(statusData.user);
        setShops(shopsData.shops || []);
        setQueue(queueData.queue);
      })
      .catch(() => navigate("/login", { replace: true }));
  }, [navigate]);

  const logout = async () => {
    await fetch(`${API_URL}/api/auth/logout`, { method: "POST", credentials: "include" });
    navigate("/login", { replace: true });
  };

  const refreshShops = async () => {
    const res = await fetch(`${API_URL}/api/shops`);
    const data = await res.json();
    setShops(data.shops || []);
  };

  const refreshQueue = async () => {
    const res = await fetch(`${API_URL}/api/queues/me`, { credentials: "include" });
    if (res.ok) setQueue((await res.json()).queue);
  };

  const joinShop = async (shop) => {
    setQueueError("");
    const res = await fetch(`${API_URL}/api/queues`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopId: shop.id }),
    });
    const data = await res.json();
    if (!res.ok) return setQueueError(data.message || "Could not join the queue.");
    setQueue(data.queue);
    refreshShops();
  };
  const leaveQueue = async () => {
    setQueueError("");
    const res = await fetch(`${API_URL}/api/queues/me`, { method: "DELETE", credentials: "include" });
    const data = await res.json();
    if (!res.ok) return setQueueError(data.message || "Could not leave the queue.");
    setQueue(null);
    refreshShops();
  };

  // the server says "something changed" -> ask it for fresh data.
  // Hooks must run on every render, so this sits ABOVE the early return below.
  useLiveEvents(() => {
    refreshShops();
    refreshQueue();
  });

  if (!user) return <div className="dash-loading">Loading…</div>;

  const name = displayName(user.name);
  const first = name.split(" ")[0];

  let content;
  if (view === "overview") {
    content = (
      <Overview first={first} shops={shops} queue={queue} onJoin={joinShop} onLeave={leaveQueue} goTo={setView} error={queueError} />
    );
  } else if (view === "shops") {
      content = <Shops shops={shops} queue={queue} onJoin={joinShop} error={queueError} />;
  } else if (view === "history") {
    content = <History />;
  } else {
    content = <Profile user={user} name={name} onLogout={logout} />;
  }

  return (
    <div className="dash">
      <header className="bar">
        <div className="bar-in">
          <button className="brandmark" onClick={() => setView("overview")}>
            <img src="/Logo.svg" alt="" />
            <span>BarbingQ</span>
          </button>
          <nav className="tabs" aria-label="Main">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`tab ${view === t.id ? "on" : ""}`}
                aria-current={view === t.id ? "page" : undefined}
                onClick={() => setView(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <button className="me" onClick={() => setView("profile")} aria-label="Your profile">
            <Avatar user={user} />
            <span>{first}</span>
          </button>
        </div>
        <div className="pole-strip" />
      </header>

      <main className="page">{content}</main>
    </div>
  );
}