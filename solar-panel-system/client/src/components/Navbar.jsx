import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <h2>☀️ Solar Panel Management</h2>
      <div className="nav-links">
        <NavLink to="/" end>Add Panel</NavLink>
        <NavLink to="/panels">All Records</NavLink>
      </div>
    </nav>
  );
}

export default Navbar;