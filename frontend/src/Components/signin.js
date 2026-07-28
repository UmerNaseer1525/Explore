import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, setAuth, checkQuizStatus } from "../services/authService";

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

  const style = {
    signIn: {
      backgroundImage: "url(background.jpg)",
      backgroundPosition: "center",
      backgroundSize: "cover",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      height: "100vh",
      width: "100%",
    },
    parent_div: {
      backgroundColor: "rgba(193, 193, 193, 0.5)",
      WebkitBackdropFilter: "blur(5px)",
      backdropFilter: "blur(5px)",
      marginRight: "250px",
      width: "400px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      boxShadow: "1px 1px 2px rgba(255, 255, 255, 0.3) ,-1px -1px 2px rgba(255, 255, 255, 0.3)",
      color: "white",
      borderRadius: "20px",
    },
    title: { fontSize: "30px", color: "darkgreen" },
    form_div: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "10px",
      width: "100%",
      color: "black",
    },
    input_area: {
      borderRadius: "10px",
      padding: "15px 10px",
      width: "67%",
      border: "none",
      backgroundColor: "rgb(226, 226, 226)",
    },
    button: {
      width: "69%",
      borderRadius: "10px",
      padding: "15px 0px",
      marginTop: "20px",
      border: "none",
      backgroundColor: "darkgreen",
      color: "white",
      cursor: loading ? "not-allowed" : "pointer",
      opacity: loading ? 0.7 : 1,
    },
    errorText: {
      color: "red",
      marginTop: "10px",
      textAlign: "center",
      maxWidth: "80%",
    },
  };

  return (
    <div style={style.signIn}>
      <div style={style.parent_div}>
        <h2 style={style.title}>EXPLORE PAKISTAN</h2>
        <form onSubmit={handleLogin} style={style.form_div}>
          <label style={{ width: "67%" }}>Email</label>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={style.input_area}
            disabled={loading}
            required
          />
          <label style={{ width: "67%" }}>Password</label>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={style.input_area}
            disabled={loading}
            required
          />
          <button type="submit" style={style.button} disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
          {error && <p style={style.errorText}>{error}</p>}
        </form>
        <p style={{ marginBottom: "2rem", color: "black" }}>
          Don't have an account? <Link to={"/signup"}>Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default LogIn;
