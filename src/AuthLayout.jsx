import { Outlet, useLocation } from "react-router-dom";
import "./auth.css";

const STEPS = [
  { label: "Pick a barber", num: 1 },
  { label: "Wait at home", num: 2 },
  { label: "Leave when we say", num: 3 },
];

export default function AuthLayout() {
  const { pathname } = useLocation();
  const isSignup = pathname === "/signup";

  return (
    <div className="gate">
      <aside className="gate-brand">
        <div className="gate-mark">
          <span className="logo-badge">
            <img src={`${import.meta.env.BASE_URL}Logo.svg`} alt="" />
          </span>
          <span className="gate-word">BarbingQ</span>
        </div>

        <h2>{isSignup ? "Join the line." : "Welcome back."}</h2>
        <p>
          Join the barbershop line from home and get notified when it's almost
          your turn.
        </p>

        <ul className="gate-steps">
          {STEPS.map((s) => (
            <li key={s.num}>
              <b>{s.label}</b>
              <span className="leader" aria-hidden="true" />
              <span className="num">{s.num}</span>
            </li>
          ))}
        </ul>
      </aside>

      <main className="gate-main">
        {/* changing key remounts this div, which replays the animation */}
        <div key={pathname} className="gate-anim">
          <div className="gate-card">
            <div className="pole-strip" />
            <div className="gate-card-in">
              <Outlet />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
