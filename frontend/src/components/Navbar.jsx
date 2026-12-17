import { Link, NavLink } from "react-router-dom";
import { GraduationCap, ShieldCheck } from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <GraduationCap size={30} />
        <span>PlaceTrack</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/">Home</NavLink>

        <NavLink to="/placements">Placements</NavLink>

        <NavLink to="/companies">Companies</NavLink>

        <NavLink to="/experiences">Experiences</NavLink>

        <NavLink to="/analytics">Analytics</NavLink>

        <NavLink to="/compare">Compare</NavLink>
      </div>

      {/* <Link to="/admin/login" className="admin-link">
        <ShieldCheck size={18} />
        Admin
      </Link> */}
    </nav>
  );
}

export default Navbar;
