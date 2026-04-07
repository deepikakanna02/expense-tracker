import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      // Backend doesn't use 'name' field, so only send email and password
      await api.post("/auth/register", { email, password });
      alert("Registered successfully");
      navigate("/");
    } catch (err: any) {
      alert(err.response?.data?.message || "Error registering");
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
        <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
          Create Account
        </h1>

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

        <button onClick={handleRegister} style={{ width: "100%" }}>
          Register
        </button>

        <button
          onClick={() => navigate("/")}
          style={{
            width: "100%",
            backgroundColor: "#636e72"
          }}
        >
          Back to Login
        </button>
      </div>
    </div>
  );
}