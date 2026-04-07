import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      padding: "15px 30px",
      backgroundColor: "#2f3640",
      color: "white"
    }}>
      <h3 style={{ margin: 0 }}>Expense Tracker</h3>

      <div style={{ display: "flex", gap: "15px" }}>
        <button onClick={() => navigate("/dashboard")}>Dashboard</button>
        <button onClick={() => navigate("/transactions")}>Transactions</button>
        <button onClick={() => {
          localStorage.removeItem("token");
          navigate("/");
        }}>
          Logout
        </button>
      </div>
    </div>
  );
}