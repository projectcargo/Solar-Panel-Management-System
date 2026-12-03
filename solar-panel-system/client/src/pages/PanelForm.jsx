import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";

const empty = {
  customerName: "",
  owner: "",
  panelCapacity: "",
  price: "",
  phone: "",
  address: "",
  installDate: "",
  status: "Pending",
};

export default function PanelForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(empty);
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/users/customers").then((res) => setCustomers(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) {
      setForm(empty);
      return;
    }
    api
      .get(`/panels/${id}`)
      .then(({ data }) =>
        setForm({
          customerName: data.customerName,
          owner: data.owner?._id || "",
          panelCapacity: data.panelCapacity,
          price: data.price,
          phone: data.phone || "",
          address: data.address || "",
          installDate: data.installDate ? data.installDate.slice(0, 10) : "",
          status: data.status,
        })
      )
      .catch(() => setError("Could not load record"));
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleOwner = (e) => {
    const ownerId = e.target.value;
    const c = customers.find((u) => u._id === ownerId);
    setForm({
      ...form,
      owner: ownerId,
      customerName: c && !form.customerName ? c.name : form.customerName,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.customerName.trim() || !form.panelCapacity || form.price === "")
      return setError("Customer name, capacity and price are required");

    const payload = {
      ...form,
      customerName: form.customerName.trim(),
      panelCapacity: Number(form.panelCapacity),
      price: Number(form.price),
    };

    try {
      setLoading(true);
      if (isEdit) await api.put(`/panels/${id}`, payload);
      else await api.post("/panels", payload);
      navigate("/panels");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="page-title">{isEdit ? "Edit Solar Panel" : "Add Solar Panel"}</h1>

      <div className="card form-card">
        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div>
              <label>Link to Customer Account (optional)</label>
              <select name="owner" value={form.owner} onChange={handleOwner}>
                <option value="">-- Not linked --</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>{c.name} ({c.email})</option>
                ))}
              </select>
            </div>

            <div>
              <label>Customer Name</label>
              <input type="text" name="customerName" placeholder="e.g. Rahul Patel"
                value={form.customerName} onChange={handleChange} />
            </div>

            <div>
              <label>Panel Capacity (kW)</label>
              <input type="number" step="0.1" name="panelCapacity" placeholder="e.g. 5"
                value={form.panelCapacity} onChange={handleChange} />
            </div>

            <div>
              <label>Price (₹)</label>
              <input type="number" name="price" placeholder="e.g. 50000"
                value={form.price} onChange={handleChange} />
            </div>

            <div>
              <label>Phone</label>
              <input type="text" name="phone" placeholder="e.g. 9876543210"
                value={form.phone} onChange={handleChange} />
            </div>

            <div>
              <label>Installation Date</label>
              <input type="date" name="installDate" value={form.installDate} onChange={handleChange} />
            </div>

            <div>
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option>Requested</option>
                <option>Pending</option>
                <option>Installed</option>
                <option>Maintenance</option>
              </select>
            </div>

            <div>
              <label>Address</label>
              <input type="text" name="address" placeholder="Ahmedabad, Gujarat"
                value={form.address} onChange={handleChange} />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-light" onClick={() => navigate("/panels")}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Saving..." : isEdit ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}