import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "./api";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const mismatch =
    form.confirmPassword !== "" && form.password !== form.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not create your account.");

      navigate("/login", { state: { registered: true } });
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
      <h1>Create your account</h1>
      <p className="gate-muted">Join BarbingQ in under a minute.</p>

      {error && <div className="gate-alert error" role="alert">{error}</div>}

      <label htmlFor="fullName">Full name</label>
      <input
        id="fullName"
        name="fullName"
        type="text"
        placeholder="Your full name"
        autoComplete="name"
        value={form.fullName}
        onChange={handleChange}
        required
      />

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
          placeholder="At least 8 characters"
          autoComplete="new-password"
          minLength={8}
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

      <label htmlFor="confirmPassword">Confirm password</label>
      <input
        id="confirmPassword"
        name="confirmPassword"
        type={showPassword ? "text" : "password"}
        placeholder="Repeat your password"
        autoComplete="new-password"
        className={mismatch ? "invalid" : ""}
        value={form.confirmPassword}
        onChange={handleChange}
        required
      />
      {mismatch && <p className="field-error">Passwords do not match.</p>}

      <button type="submit" className="gate-btn" disabled={loading}>
        {loading ? "Creating account…" : "Create account"}
      </button>

      <p className="gate-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </form>
  );
}
