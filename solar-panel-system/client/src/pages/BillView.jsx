import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import { inr, fmtDate } from "../utils";

export default function BillView() {
  const { id } = useParams();
  const [bill, setBill] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/bills/${id}`)
      .then((res) => setBill(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load bill"));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!bill) return <p>Loading...</p>;

  return (
    <>
      <div className="page-head no-print">
        <Link to="/bills" className="link">← Back to bills</Link>
        <button className="btn btn-primary" onClick={() => window.print()}>🖨 Print / Save PDF</button>
      </div>

      <div className="card invoice">
        <div className="invoice-head">
          <div>
            <h2>☀️ SolarPro</h2>
            <p className="muted">Solar Panel Management System</p>
          </div>
          <div className="invoice-meta">
            <h3>INVOICE</h3>
            <p>{bill.billNo}</p>
            <p>Date: {fmtDate(bill.createdAt)}</p>
            <p>Due: {fmtDate(bill.dueDate)}</p>
            <span className={`badge badge-${bill.status.toLowerCase()}`}>{bill.status}</span>
          </div>
        </div>

        <div className="invoice-to">
          <p className="muted small">BILL TO</p>
          <h3>{bill.customerName}</h3>
          {bill.panel?.address && <p>{bill.panel.address}</p>}
          {bill.panel?.phone && <p>{bill.panel.phone}</p>}
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Capacity</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{bill.description}</td>
                <td>{bill.panel?.panelCapacity ?? "-"} kW</td>
                <td>{inr(bill.amount)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="summary invoice-total">
          <div><span>Subtotal</span><strong>{inr(bill.amount)}</strong></div>
          <div><span>GST ({bill.gstPercent}%)</span><strong>{inr(bill.gstAmount)}</strong></div>
          <div className="summary-total"><span>Total</span><strong>{inr(bill.total)}</strong></div>
        </div>

        {bill.paidAt && <p className="muted small">Paid on {fmtDate(bill.paidAt)}</p>}
        <p className="muted small center">Thank you for choosing solar energy ☀️</p>
      </div>
    </>
  );
}