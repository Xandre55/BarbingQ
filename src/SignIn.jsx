import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { API_URL } from "./api";
import { homeFor } from "./roles";

export default function SignIn() {
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth`, {
        method: "POST",
        credentials: "include", // lets the browser keep the session cookie
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Login failed. Please try again.");

      navigate(homeFor(data.user?.role));
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot reach the server. Is your backend running?"
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="gate-form" onSubmit={handleSubmit}>
      <h1>Log in to your account</h1>
      <p className="gate-muted">Welcome back to BarbingQ.</p>

      {location.state?.registered && (
        <div className="gate-alert success" role="status">
          Account created. You can log in now.
        </div>
      )}

      {error && <div className="gate-alert error" role="alert">{error}</div>}

      <label htmlFor="email">Email</label>
      <input
        id="email"
        name="email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        value={form.email}
        onChange={handleChange}
        required
      />

      <label htmlFor="password">Password</label>
      <div className="gate-pw">
        <input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          placeholder="Your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <button
          type="button"
          className="gate-toggle"
          onClick={() => setShowPassword((s) => !s)}
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>

      <button type="submit" className="gate-btn" disabled={loading}>
        {loading ? "Logging in…" : "Log in"}
      </button>

      <p className="gate-switch">
        Don't have an account? <Link to="/signup">Sign up</Link>
      </p>
    </form>
  );
}