import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup, setAuth } from "../services/authService";
import "../Components/layout/AuthPage.css";

const signupPerks = [
  "Take a 10-question survey for interest-based recommendations",
  "Build trip budgets and save plans to your profile",
  "Track history, explore destinations, and read safety tips",
];

const SignUp = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userName, setUserName] = useState("");
  const [age, setAge] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await signup({
        email,
        password,
        name: userName,
        age,
      });
      setAuth(data.user, data.token);
      alert("Sign-up successful! Complete the travel interest survey to get personalized recommendations.");
      navigate("/interest-quiz");
    } catch (error) {
      console.error("Error signing up:", error.message);
      alert(`Error signing up: ${error.message}`);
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
          <h2>Start your Pakistan journey</h2>
          <p>
            Create an account to unlock personalized travel planning — from
            Lahore&apos;s heritage to Hunza&apos;s mountain trails.
          </p>
          <ul className="auth-visual__list">
            {signupPerks.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <div className="auth-brand">
            <h1>Create Account</h1>
            <p>Join Explore Pakistan — it only takes a minute</p>
          </div>
          <form onSubmit={handleSignUp} className="auth-form">
            <div className="auth-field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                type="text"
                placeholder="Your name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Create a secure password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="age">Age</label>
              <input
                id="age"
                type="number"
                placeholder="Your age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                min="1"
                required
              />
            </div>
            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
          <p className="auth-note">
            After signup you&apos;ll complete a short interest quiz so we can recommend
            destinations that match your travel style.
          </p>
          <p className="auth-footer">
            Already registered? <Link to="/login">Sign in instead</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
