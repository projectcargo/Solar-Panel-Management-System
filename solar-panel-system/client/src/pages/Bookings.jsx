import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { inr } from "../utils";

// reuse your existing badge colours: pending = pending, approved = installed
const badgeClass = { pending: "badge-pending", approved: "badge-installed", rejected: "badge-maintenance" };

export default function Bookings() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () =>
    api
      .get("/bookings")
      .then((r) => setItems(r.data))
      .catch(() => setError("Failed to load bookings"))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const act = async (id, action) => {
    setError("");
    try {
      await api.put(`/bookings/${id}/${action}`);
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Action failed");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">{isAdmin ? "Booking Requests" : "My Bookings"}</h1>
        {!isAdmin && <Link to="/available" className="btn btn-primary">+ Book a Panel</Link>}
      </div>

      <div className="card">
        {error && <p className="error">{error}</p>}

        {items.length === 0 ? (
          <p className="muted">No bookings yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="responsive">
              <thead>
                <tr>
                  <th>#</th>
                  {isAdmin && <th>Customer</th>}
                  <th>Panel</th>
                  <th>Capacity</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((b, i) => (
                  <tr key={b._id}>
                    <td data-label="#">{i + 1}</td>
                    {isAdmin && <td data-label="Customer">{b.customerName}</td>}
                    <td data-label="Panel">{b.productName}</td>
                    <td data-label="Capacity">{b.capacity} kW</td>
                    <td data-label="Price">{inr(b.price)}</td>
                    <td data-label="Status">
                      <span className={`badge ${badgeClass[b.status]}`} style={{ textTransform: "capitalize" }}>
                        {b.status}
                      </span>
                    </td>
                    <td data-label="Actions">
                      {isAdmin && b.status === "pending" ? (
                        <div className="actions">
                          <button className="btn btn-bill" onClick={() => act(b._id, "approve")}>Approve</button>
                          <button className="btn btn-delete" onClick={() => act(b._id, "reject")}>Reject</button>
                        </div>
                      ) : b.status === "approved" && b.bill ? (
                        <Link to={`/bills/${b.bill}`} className="btn btn-bill">View Bill</Link>
                      ) : (
                        <span className="muted">—</span>
                      )}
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