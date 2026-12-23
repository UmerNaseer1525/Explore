import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, setAuth, checkQuizStatus } from "../services/authService";
import "../Components/layout/AuthPage.css";

const loginPerks = [
  "Access your personalized destination recommendations",
  "Continue saved budget plans and travel history",
  "Browse destinations, souvenirs, and safety guides",
];

const LogIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await login(email, password);
      setAuth(data.user, data.token);

      if (email.toLowerCase() === "admin@gmail.com" || data.user.role === "admin") {
        navigate("/adminDashBoard");
      } else if (!data.user.quizCompleted) {
        const status = await checkQuizStatus(data.user.uid);
        if (!status.quizCompleted) {
          navigate("/interest-quiz");
        } else {
          navigate("/dashboard");
        }
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Error logging in:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div
        className="auth-visual"
        style={{ backgroundImage: "url('/background.jpg')" }}
      >
        <div className="auth-visual__overlay" />
        <div className="auth-visual__content">
          <h2>Welcome back, explorer</h2>
          <p>
            Sign in to pick up where you left off, with your recommendations and budgets,
            and saved trips are waiting.
          </p>
          <ul className="auth-visual__list">
            {loginPerks.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <div className="auth-brand">
            <h1>Sign In</h1>
            <p>Enter your account details to access Explore Pakistan</p>
          </div>
          <form onSubmit={handleLogin} className="auth-form">
            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>
            {error && <p className="auth-error">{error}</p>}
            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
          <p className="auth-note">
            Admin access? Use your admin credentials to open the management dashboard.
          </p>
          <p className="auth-footer">
            New here? <Link to="/signup">Create a free account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LogIn;
