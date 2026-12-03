import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { inr, fmtDate } from "../utils";

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const [panels, setPanels] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/panels"), api.get("/bills")])
      .then(([p, b]) => {
        setPanels(p.data);
        setBills(b.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;

  const totalKw = Math.round(panels.reduce((s, p) => s + p.panelCapacity, 0) * 10) / 10;
  const unpaid = bills.filter((b) => b.status === "Unpaid");
  const unpaidAmt = unpaid.reduce((s, b) => s + b.total, 0);
  const paidAmt = bills.filter((b) => b.status === "Paid").reduce((s, b) => s + b.total, 0);

  return (
    <>
      <h1 className="page-title">Hello, {user.name} 👋</h1>

      <div className="stats">
        <div className="stat">
          <span className="stat-label">Total Panels</span>
          <span className="stat-value">{panels.length}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Total Capacity</span>
          <span className="stat-value">{totalKw} kW</span>
        </div>
        <div className="stat">
          <span className="stat-label">Unpaid Bills</span>
          <span className="stat-value">{unpaid.length}</span>
          <span className="stat-sub">{inr(unpaidAmt)} pending</span>
        </div>
        <div className="stat">
          <span className="stat-label">{isAdmin ? "Revenue Received" : "Amount Paid"}</span>
          <span className="stat-value">{inr(paidAmt)}</span>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Recent Bills</h2>
          <Link to="/bills" className="link">View all</Link>
        </div>

        {bills.length === 0 ? (
          <p className="muted">No bills yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="responsive">
              <thead>
                <tr>
                  <th>Bill No</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Due</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bills.slice(0, 5).map((b) => (
                  <tr key={b._id}>
                    <td data-label="Bill No"><Link className="link" to={`/bills/${b._id}`}>{b.billNo}</Link></td>
                    <td data-label="Customer">{b.customerName}</td>
                    <td data-label="Total">{inr(b.total)}</td>
                    <td data-label="Due">{fmtDate(b.dueDate)}</td>
                    <td data-label="Status"><span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span></td>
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