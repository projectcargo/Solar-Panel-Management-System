import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const isAdmin = user.role === "admin";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="app">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">☀️ SolarPro</div>

        <nav onClick={() => setOpen(false)}>
          <NavLink to="/" end>📊 Dashboard</NavLink>
          {!isAdmin && <NavLink to="/panels" end>🔆 Solar Panels</NavLink>}
          {!isAdmin && <NavLink to="/available">🛒 Available Panels</NavLink>}
          {!isAdmin && <NavLink to="/book">☀️ Book Solar</NavLink>}
          {isAdmin && <NavLink to="/catalog">📦 Panel Catalog</NavLink>}
          {isAdmin && <NavLink to="/panels/new">➕ Add Panel</NavLink>}
          <NavLink to="/bookings" end>
            {isAdmin ? "📩 Booking Requests" : "📩 My Bookings"}
          </NavLink>
          <NavLink to="/bills" end>🧾 Bills</NavLink>
          {isAdmin && <NavLink to="/bills/new">📝 Create Bill</NavLink>}
        </nav>

        <button className="btn btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      {open && <div className="backdrop" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(true)}>☰</button>
          <div className="user-chip">
            <span>{user.name}</span>
            <span className={`badge badge-${user.role}`}>{user.role}</span>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}