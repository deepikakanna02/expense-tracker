import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";

interface Transaction {
  id: number;
  amount: number;
  type: "income" | "expense";
  description: string;
  date: string;
  category_id?: number;
  category_name?: string;
}

interface Category {
  id: number;
  name: string;
}

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category_id, setCategory_id] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Check auth and load data
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchTransactions();
    fetchCategories();
  }, [navigate]);

  // Fetch transactions from backend
  const fetchTransactions = async () => {
    try {
      const res = await api.get("/transactions");
      setTransactions(res.data || []);
    } catch (err: any) {
      setError("Failed to fetch transactions");
      console.error(err);
    }
  };

  // Fetch categories from backend
  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data || []);
    } catch (err: any) {
      console.error("Failed to fetch categories:", err);
    }
  };

  // Add transaction
  const addTransaction = async () => {
    if (!amount || !type || !description) {
      setError("Please fill all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const newTransaction = {
        amount: parseFloat(amount),
        type,
        description,
        date: new Date().toISOString().split("T")[0],
        category_id: category_id ? parseInt(category_id) : null,
      };

      const res = await api.post("/transactions", newTransaction);
      setTransactions([res.data, ...transactions]);
      setAmount("");
      setDescription("");
      setCategory_id("");
      setType("expense");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to add transaction");
    } finally {
      setLoading(false);
    }
  };

  // Delete transaction
  const deleteTransaction = async (id: number) => {
    if (!window.confirm("Are you sure?")) return;

    try {
      await api.delete(`/transactions/${id}`);
      setTransactions(transactions.filter((t) => t.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete transaction");
    }
  };

  return (
    <>
      <Navbar />

      <div style={{ padding: "30px" }}>
        <h2 style={{ marginBottom: "20px" }}>Transactions</h2>

        {error && (
          <div
            style={{
              padding: "12px",
              marginBottom: "15px",
              backgroundColor: "#d63031",
              borderRadius: "8px",
              color: "white",
            }}
          >
            {error}
          </div>
        )}

        {/* Form */}
        <div
          style={{
            marginBottom: "25px",
            background: "#2f3247",
            padding: "20px",
            borderRadius: "12px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <select value={category_id} onChange={(e) => setCategory_id(e.target.value)}>
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <button onClick={addTransaction} disabled={loading}>
            {loading ? "Adding..." : "Add"}
          </button>
        </div>

        {/* Create Category Button */}
        <div style={{ marginBottom: "20px" }}>
          <button
            onClick={() => {
              const newCat = prompt("Enter category name:");
              if (newCat) {
                api
                  .post("/categories", { name: newCat })
                  .then((res) => {
                    setCategories([...categories, res.data]);
                  })
                  .catch((err) =>
                    setError(err.response?.data?.message || "Failed to create category")
                  );
              }
            }}
            style={{
              backgroundColor: "#00b894",
              padding: "10px 15px",
              border: "none",
              borderRadius: "6px",
              color: "white",
              cursor: "pointer",
            }}
          >
            + New Category
          </button>
        </div>

        {/* Table */}
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "#2f3247",
            borderRadius: "12px",
            overflow: "hidden",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          }}
        >
          <thead style={{ backgroundColor: "#3a3f5c" }}>
            <tr>
              <th style={{ padding: "12px" }}>Amount</th>
              <th>Type</th>
              <th>Category</th>
              <th>Description</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: "20px", textAlign: "center", color: "#aaa" }}>
                  No transactions yet
                </td>
              </tr>
            ) : (
              transactions.map((t) => (
                <tr key={t.id} style={{ textAlign: "center" }}>
                  <td style={{ padding: "12px" }}>₹{t.amount}</td>
                  <td style={{ color: t.type === "income" ? "#55efc4" : "#ff7675" }}>
                    {t.type}
                  </td>
                  <td>{t.category_name || "Uncategorized"}</td>
                  <td>{t.description}</td>
                  <td>{t.date}</td>
                  <td>
                    <button
                      onClick={() => deleteTransaction(t.id)}
                      style={{ backgroundColor: "#d63031" }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
