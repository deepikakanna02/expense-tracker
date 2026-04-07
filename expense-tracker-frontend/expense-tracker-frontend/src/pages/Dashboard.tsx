import { useEffect, useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Dashboard() {
  const [data, setData] = useState<any>({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
  });

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    api.get("/dashboard")
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => {
        console.error("Error fetching dashboard:", err);
      });
  }, [navigate]);

  return (
    <>
      <Navbar />

      <div style={{ padding: "30px" }}>
        <h1 style={{ marginBottom: "20px" }}>Dashboard</h1>

        <div style={{
          display: "flex",
          gap: "20px",
          marginBottom: "30px"
        }}>

          {/* Income */}
          <div style={{
            flex: 1,
            padding: "20px",
            borderRadius: "12px",
            backgroundColor: "#2f3247",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)"
          }}>
            <h3 style={{ color: "#aaa" }}>Total Income</h3>
            <h2 style={{ color: "#55efc4" }}>₹{data.totalIncome}</h2>
          </div>

          {/* Expense */}
          <div style={{
            flex: 1,
            padding: "20px",
            borderRadius: "12px",
            backgroundColor: "#2f3247",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)"
          }}>
            <h3 style={{ color: "#aaa" }}>Total Expense</h3>
            <h2 style={{ color: "#ff7675" }}>₹{data.totalExpense}</h2>
          </div>

          {/* Balance */}
          <div style={{
            flex: 1,
            padding: "20px",
            borderRadius: "12px",
            backgroundColor: "#2f3247",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)"
          }}>
            <h3 style={{ color: "#aaa" }}>Balance</h3>
            <h2 style={{ color: "#00cec9" }}>₹{data.balance}</h2>
          </div>

        </div>

        <button onClick={() => navigate("/transactions")}>
          Go to Transactions
        </button>
      </div>
    </>
  );
}