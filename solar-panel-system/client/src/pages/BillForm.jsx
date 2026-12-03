import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api";
import { inr } from "../utils";

const defaultDue = () => {
  const d = new Date();
  d.setDate(d.getDate() + 15);
  return d.toISOString().slice(0, 10);
};

export default function BillForm() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [panels, setPanels] = useState([]);
  const [form, setForm] = useState({
    panel: params.get("panel") || "",
    gstPercent: 12,
    dueDate: defaultDue(),
    description: "Solar panel installation",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get("/panels")
      .then((res) => setPanels(res.data.filter((p) => p.price > 0)))
      .catch(() => setError("Could not load panels"));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const selected = panels.find((p) => p._id === form.panel);
  const amount = selected ? selected.price : 0;
  const gstAmount = Math.round(amount * (Number(form.gstPercent) || 0)) / 100;
  const total = amount + gstAmount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.panel) return setError("Please select a panel");

    try {
      setLoading(true);
      const { data } = await api.post("/bills", form);
      navigate(`/bills/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create bill");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="page-title">Create Bill</h1>

      <div className="card form-card">
        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label>Solar Panel / Customer</label>
          <select name="panel" value={form.panel} onChange={handleChange}>
            <option value="">-- Select --</option>
            {panels.map((p) => (
              <option key={p._id} value={p._id}>
                {p.customerName} - {p.panelCapacity} kW - {inr(p.price)} ({p.status})
              </option>
            ))}
          </select>
          {panels.length === 0 && (
            <p className="muted small">No panels with a price yet. Set a price on the panel first.</p>
          )}

          <div className="grid-2">
            <div>
              <label>GST (%)</label>
              <input type="number" name="gstPercent" min="0" max="28"
                value={form.gstPercent} onChange={handleChange} />
            </div>
            <div>
              <label>Due Date</label>
              <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
            </div>
          </div>

          <label>Description</label>
          <input type="text" name="description" value={form.description} onChange={handleChange} />

          <div className="summary">
            <div><span>Amount</span><strong>{inr(amount)}</strong></div>
            <div><span>GST ({form.gstPercent || 0}%)</span><strong>{inr(gstAmount)}</strong></div>
            <div className="summary-total"><span>Total</span><strong>{inr(total)}</strong></div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-light" onClick={() => navigate("/bills")}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Creating..." : "Create Bill"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}