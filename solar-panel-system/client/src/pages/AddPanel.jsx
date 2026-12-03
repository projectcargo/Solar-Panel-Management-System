import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";

function AddPanel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    customerName: "",
    panelCapacity: "",
    price: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api
        .get(`/${id}`)
        .then((res) =>
          setForm({
            customerName: res.data.customerName,
            panelCapacity: res.data.panelCapacity,
            price: res.data.price,
          })
        )
        .catch(() => setError("Could not load record"));
    } else {
      setForm({ customerName: "", panelCapacity: "", price: "" });
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.customerName.trim() || !form.panelCapacity || !form.price) {
      return setError("Please fill in all fields");
    }

    const payload = {
      customerName: form.customerName.trim(),
      panelCapacity: Number(form.panelCapacity),
      price: Number(form.price),
    };

    try {
      setLoading(true);
      if (isEdit) {
        await api.put(`/${id}`, payload);
        alert("Record updated successfully ✅");
      } else {
        await api.post("/", payload);
        alert("Record added successfully ✅");
      }
      navigate("/panels");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>{isEdit ? "Edit Solar Panel Details" : "Add Solar Panel Details"}</h2>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Customer Name</label>
        <input
          type="text"
          name="customerName"
          placeholder="e.g. Rahul Patel"
          value={form.customerName}
          onChange={handleChange}
        />

        <label>Panel Capacity (kW)</label>
        <input
          type="number"
          step="0.1"
          name="panelCapacity"
          placeholder="e.g. 5"
          value={form.panelCapacity}
          onChange={handleChange}
        />

        <label>Price (₹)</label>
        <input
          type="number"
          name="price"
          placeholder="e.g. 50000"
          value={form.price}
          onChange={handleChange}
        />

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Saving..." : isEdit ? "Update" : "Add"}
        </button>
      </form>
    </div>
  );
}

export default AddPanel;