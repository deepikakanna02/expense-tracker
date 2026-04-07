import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");
    } catch (err: any) {
      alert(err.response?.data?.message || "Invalid login");
    }
  };

  return (
    <div style={{
      height: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "linear-gradient(135deg, #1e1e2f, #2a2d43)"
    }}>
      <div style={{
        width: "340px",
        padding: "35px",
        borderRadius: "16px",
        backgroundColor: "#2a2d43",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)"
      }}>
        <h1 style={{
          textAlign: "center",
          marginBottom: "5px",
          fontSize: "24px"
        }}>
          Expense Tracker
        </h1>

        <p style={{
          textAlign: "center",
          marginBottom: "25px",
          color: "#aaa"
        }}>
          Manage your finances easily
        </p>

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%" }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%" }}
        />

        <button onClick={handleLogin} style={{ width: "100%" }}>
          Login
        </button>

        <button
          onClick={() => navigate("/register")}
          style={{
            width: "100%",
            backgroundColor: "#00a8ff"
          }}
        >
          Register
        </button>
      </div>
    </div>
  );
}