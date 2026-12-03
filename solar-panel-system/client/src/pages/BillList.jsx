import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { inr, fmtDate } from "../utils";

export default function BillList() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/bills")
      .then((res) => setBills(res.data))
      .catch(() => setError("Failed to load bills"))
      .finally(() => setLoading(false));
  }, []);

  const toggleStatus = async (bill) => {
    const status = bill.status === "Paid" ? "Unpaid" : "Paid";
    try {
      const { data } = await api.patch(`/bills/${bill._id}/status`, { status });
      setBills((prev) => prev.map((b) => (b._id === bill._id ? { ...b, ...data } : b)));
    } catch (err) {
      alert(err.response?.data?.message || "Update failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this bill?")) return;
    try {
      await api.delete(`/bills/${id}`);
      setBills((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Bills</h1>
        {isAdmin && <Link to="/bills/new" className="btn btn-primary">+ Create Bill</Link>}
      </div>

      <div className="card">
        {error && <p className="error">{error}</p>}

        {bills.length === 0 ? (
          <p className="muted">No bills found.</p>
        ) : (
          <div className="table-wrap">
            <table className="responsive">
              <thead>
                <tr>
                  <th>Bill No</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>GST</th>
                  <th>Total</th>
                  <th>Due</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((b) => (
                  <tr key={b._id}>
                    <td data-label="Bill No">{b.billNo}</td>
                    <td data-label="Customer">{b.customerName}</td>
                    <td data-label="Amount">{inr(b.amount)}</td>
                    <td data-label="GST">{inr(b.gstAmount)} ({b.gstPercent}%)</td>
                    <td data-label="Total"><strong>{inr(b.total)}</strong></td>
                    <td data-label="Due">{fmtDate(b.dueDate)}</td>
                    <td data-label="Status">
                      <span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span>
                    </td>
                    <td data-label="Actions">
                      <div className="actions">
                        <Link className="btn btn-edit" to={`/bills/${b._id}`}>View</Link>
                        {isAdmin && (
                          <>
                            <button className="btn btn-bill" onClick={() => toggleStatus(b)}>
                              {b.status === "Paid" ? "Mark Unpaid" : "Mark Paid"}
                            </button>
                            <button className="btn btn-delete" onClick={() => handleDelete(b._id)}>Delete</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}