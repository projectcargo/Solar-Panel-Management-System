import { useEffect, useState } from "react";
import api from "../api";
import { inr } from "../utils";

const empty = { name: "", capacity: "", price: "" };

export default function CatalogAdmin() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () =>
    api
      .get("/products")
      .then((r) => setItems(r.data))
      .catch(() => setError("Failed to load panels"))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const body = { ...form, capacity: Number(form.capacity), price: Number(form.price) };
      if (editId) await api.put(`/products/${editId}`, body);
      else await api.post("/products", body);
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this panel from the catalog?")) return;
    try {
      await api.delete(`/products/${id}`);
      setItems((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const startEdit = (p) => {
    setEditId(p._id);
    setForm({ name: p.name, capacity: p.capacity, price: p.price });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) return <p>Loading...</p>;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Panel Catalog</h1>
      </div>

      <div className="card form-card" style={{ marginBottom: 20 }}>
        <h3>{editId ? "Edit Panel" : "Add Panel"}</h3>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div>
              <label>Panel Name</label>
              <input name="name" placeholder="e.g. Tata 5kW Rooftop" value={form.name} onChange={handleChange} required />
            </div>
            <div>
              <label>Capacity (kW)</label>
              <input name="capacity" type="number" step="0.1" min="0.1" value={form.capacity} onChange={handleChange} required />
            </div>
            <div>
              <label>Price (₹)</label>
              <input name="price" type="number" min="0" value={form.price} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-actions">
            {editId && (
              <button type="button" className="btn btn-light" onClick={() => { setEditId(null); setForm(empty); }}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">{editId ? "Update" : "Add Panel"}</button>
          </div>
        </form>
      </div>

      <div className="card">
        {items.length === 0 ? (
          <p className="muted">No panels added yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="responsive">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Capacity</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p, i) => (
                  <tr key={p._id}>
                    <td data-label="#">{i + 1}</td>
                    <td data-label="Name">{p.name}</td>
                    <td data-label="Capacity">{p.capacity} kW</td>
                    <td data-label="Price">{inr(p.price)}</td>
                    <td data-label="Actions">
                      <div className="actions">
                        <button className="btn btn-edit" onClick={() => startEdit(p)}>Edit</button>
                        <button className="btn btn-delete" onClick={() => handleDelete(p._id)}>Delete</button>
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