import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { inr } from "../utils";

const RATE_PER_KW = 50000; // estimated price per kW, change as needed
const ADVANCE_PERCENT = 10;
const METHODS = ["UPI", "Card", "Net Banking", "Cash on Installation"];

export default function BookPanel() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    panelCapacity: "3",
    phone: "",
    address: "",
    installDate: "",
    paymentMethod: "UPI",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const estimate = Number(form.panelCapacity) * RATE_PER_KW;
  const advance = Math.round((estimate * ADVANCE_PERCENT) / 100);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.panelCapacity || !form.phone.trim() || !form.address.trim())
      return setError("Please fill in capacity, phone and address");

    try {
      setLoading(true);
      await api.post("/panels/book", {
        ...form,
        panelCapacity: Number(form.panelCapacity),
        advanceAmount: advance,
      });
      alert("Booking request sent! We will contact you soon.");
      navigate("/panels");
    } catch (err) {
      setError(err.response?.data?.message || "Could not send request");
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <h1 className="page-title">Book Solar Panel ☀️</h1>

      <div className="card form-card">
        <p className="muted">
          Send your request. Our team will review it, confirm the final price and
          contact you.
        </p>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div>
              <label>Required Capacity (kW)</label>
              <select name="panelCapacity" value={form.panelCapacity} onChange={handleChange}>
                <option value="1">1 kW</option>
                <option value="2">2 kW</option>
                <option value="3">3 kW</option>
                <option value="5">5 kW</option>
                <option value="7">7 kW</option>
                <option value="10">10 kW</option>
              </select>
            </div>

            <div>
              <label>Phone Number</label>
              <input type="tel" name="phone" placeholder="e.g. 9876543210"
                value={form.phone} onChange={handleChange} />
            </div>

            <div>
              <label>Preferred Installation Date</label>
              <input type="date" name="installDate" min={today}
                value={form.installDate} onChange={handleChange} />
            </div>

            <div>
              <label>Installation Address</label>
              <input type="text" name="address" placeholder="Ahmedabad, Gujarat"
                value={form.address} onChange={handleChange} />
            </div>
          </div>

          <h3 style={{ margin: "24px 0 8px" }}>Payment</h3>

          <div className="grid-2">
            <div>
              <label>Payment Method</label>
              <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange}>
                {METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div style={{ background: "#faf0c2", borderRadius: 10, padding: 14 }}>
              <div className="muted small">Estimated price ({form.panelCapacity} kW)</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{inr(estimate)}</div>
              <div className="muted small" style={{ marginTop: 6 }}>
                Advance to pay ({ADVANCE_PERCENT}%)
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{inr(advance)}</div>
            </div>
          </div>

          <p className="muted small">
            The final price is confirmed by our team. The advance is collected using the method you choose.
          </p>

          <div className="form-actions">
            <button type="button" className="btn btn-light" onClick={() => navigate("/panels")}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Sending..." : "Send Booking Request"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
} 