import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup, setAuth } from "../services/authService";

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

  const style = {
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
      boxShadow: "1px 1px 2px rgba(0,0,0,0.2) ,-1px -1px 2px rgba(0,0,0,0.2)",
      borderRadius: "15px",
    },
    title: { fontSize: "30px", color: "darkgreen" },
    form_div: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "10px",
      width: "100%",
    },
    input_area: {
      borderRadius: "10px",
      padding: "15px 10px",
      width: "65%",
      border: "none",
      backgroundColor: "rgb(226, 226, 226)",
    },
    label_style: { width: "65%" },
    button: {
      width: "67%",
      borderRadius: "10px",
      padding: "15px 0px",
      marginTop: "20px",
      border: "none",
      backgroundColor: "darkgreen",
      color: "white",
      cursor: loading ? "not-allowed" : "pointer",
    },
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        height: "100vh",
        width: "100%",
        backgroundImage: "url(background.jpg)",
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundClip: "content-box",
      }}
    >
      <div style={style.parent_div}>
        <h2 style={style.title}>EXPLORE PAKISTAN</h2>
        <form onSubmit={handleSignUp} style={style.form_div}>
          <label style={style.label_style}>Name</label>
          <input
            type="text"
            placeholder="Name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            style={style.input_area}
            required
          />
          <label style={style.label_style}>Email</label>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={style.input_area}
            required
          />
          <label style={style.label_style}>Password</label>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={style.input_area}
            required
          />
          <label style={style.label_style}>Age</label>
          <input
            type="number"
            placeholder="Age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            style={style.input_area}
            required
          />
          <button type="submit" style={style.button} disabled={loading}>
            {loading ? "Signing up..." : "Sign Up"}
          </button>
        </form>
        <p style={{ marginBottom: "2rem" }}>
          already have an account!<Link to={"/login"}> SignIn</Link>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
