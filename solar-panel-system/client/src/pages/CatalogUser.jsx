import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { inr } from "../utils";

export default function CatalogUser() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ ok: true, text: "" });
  const [busy, setBusy] = useState("");

  useEffect(() => {
    api
      .get("/products")
      .then((r) => setItems(r.data))
      .catch(() => setMsg({ ok: false, text: "Failed to load panels" }))
      .finally(() => setLoading(false));
  }, []);

  const book = async (id) => {
    setBusy(id);
    setMsg({ ok: true, text: "" });
    try {
      await api.post("/bookings", { productId: id });
      setMsg({ ok: true, text: "Booking request sent! Wait for admin approval." });
    } catch (e) {
      setMsg({ ok: false, text: e.response?.data?.message || "Could not send request" });
    } finally {
      setBusy("");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Available Panels</h1>
        <Link to="/bookings" className="btn btn-light">My Bookings</Link>
      </div>

      {msg.text && (
        <p className={msg.ok ? "muted" : "error"} style={msg.ok ? { color: "#16a34a" } : undefined}>
          {msg.text}
        </p>
      )}

      {items.length === 0 ? (
        <div className="card"><p className="muted">No panels available right now.</p></div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
          {items.map((p) => (
            <div className="card" key={p._id}>
              <div style={{ fontSize: 36 }}>☀️</div>
              <h3>{p.name}</h3>
              <p className="muted">Capacity: <b>{p.capacity} kW</b></p>
              <div style={{ fontSize: 24, fontWeight: 700, margin: "8px 0 14px" }}>{inr(p.price)}</div>
              <button
                className="btn btn-primary"
                style={{ width: "100%" }}
                disabled={busy === p._id}
                onClick={() => book(p._id)}
              >
                {busy === p._id ? "Sending..." : "Book Now"}
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}