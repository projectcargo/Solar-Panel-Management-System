import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { inr, fmtDate } from "../utils";

export default function PanelList() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const navigate = useNavigate();

  const [panels, setPanels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    api
      .get("/panels")
      .then((res) => setPanels(res.data))
      .catch(() => setError("Failed to load records"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return panels;
    return panels.filter(
      (p) =>
        p.customerName.toLowerCase().includes(s) ||
        (p.status || "").toLowerCase().includes(s) ||
        (p.address || "").toLowerCase().includes(s)
    );
  }, [panels, q]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record and its bills?")) return;
    try {
      await api.delete(`/panels/${id}`);
      setPanels((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking request?")) return;
    try {
      await api.delete(`/panels/${id}/cancel`);
      setPanels((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Cancel failed");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Solar Panels</h1>
        {isAdmin ? (
          <Link to="/panels/new" className="btn btn-primary">+ Add Panel</Link>
        ) : (
          <Link to="/book" className="btn btn-primary">+ Book Solar</Link>
        )}
      </div>

      <div className="card">
        <input
          className="search"
          type="text"
          placeholder="Search by name, status or address..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />

        {error && <p className="error">{error}</p>}

        {filtered.length === 0 ? (
          <p className="muted">No records found.</p>
        ) : (
          <div className="table-wrap">
            <table className="responsive">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Capacity</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Installed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <tr key={p._id}>
                    <td data-label="#">{i + 1}</td>
                    <td data-label="Customer">
                      {p.customerName}
                      {p.owner && <div className="muted small">{p.owner.email}</div>}
                    </td>
                    <td data-label="Capacity">{p.panelCapacity} kW</td>
                    <td data-label="Price">{p.price > 0 ? inr(p.price) : "To be quoted"}</td>
                    <td data-label="Status">
                      <span className={`badge badge-${p.status.toLowerCase()}`}>{p.status}</span>
                    </td>
                    <td data-label="Installed">{fmtDate(p.installDate)}</td>
                    <td data-label="Actions">
                      {isAdmin ? (
                        <div className="actions">
                          <button className="btn btn-edit" onClick={() => navigate(`/panels/${p._id}/edit`)}>
                            {p.status === "Requested" ? "Review" : "Edit"}
                          </button>
                          <button className="btn btn-bill" onClick={() => navigate(`/bills/new?panel=${p._id}`)}>Bill</button>
                          <button className="btn btn-delete" onClick={() => handleDelete(p._id)}>Delete</button>
                        </div>
                      ) : p.status === "Requested" ? (
                        <button className="btn btn-delete" onClick={() => handleCancel(p._id)}>Cancel</button>
                      ) : (
                        <span className="muted">View only</span>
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
