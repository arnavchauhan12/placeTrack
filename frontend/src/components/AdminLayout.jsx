import { useState } from "react";

import {
    NavLink,
    Outlet,
    Link,
    useNavigate
} from "react-router-dom";

import {
    LayoutDashboard,
    BriefcaseBusiness,
    Building2,
    MessageSquare,
    ClipboardList,
    LogOut,
    ShieldCheck,
    ExternalLink
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function AdminLayout() {

    const { admin, logout } = useAuth();

    const navigate = useNavigate();

    const [error, setError] = useState("");
    const [loggingOut, setLoggingOut] = useState(false);

    const handleLogout = async () => {

        setLoggingOut(true);
        setError("");

        try {

            await logout();

            navigate("/admin/login", {
                replace: true
            });

        } catch (error) {

            setError("Logout failed. Please try again.");

        } finally {

            setLoggingOut(false);

        }

    };

    return (

        <div className="admin-layout">

            <aside className="admin-sidebar">

                <div className="admin-brand">

                    <ShieldCheck size={30} />

                    <div>
                        <h2>PlaceTrack</h2>
                        <p>Admin Panel</p>
                    </div>

                </div>

                <div className="admin-user">

                    <div className="admin-user-avatar">
                        {admin?.name?.charAt(0) || "A"}
                    </div>

                    <div>
                        <strong>{admin?.name}</strong>
                        <p>Administrator</p>
                    </div>

                </div>

                <nav className="admin-navigation">

                    <NavLink to="/admin/dashboard">

                        <LayoutDashboard size={20} />
                        Dashboard

                    </NavLink>

                    <NavLink to="/admin/placements">

                        <BriefcaseBusiness size={20} />
                        Manage Placements

                    </NavLink>

                    <NavLink to="/admin/companies">

                        <Building2 size={20} />
                        Add Company

                    </NavLink>

                    <NavLink to="/admin/experiences">

                        <MessageSquare size={20} />
                        Interview Experiences

                    </NavLink>

                    <NavLink to="/admin/review">

                        <ClipboardList size={20} />
                        Review Records

                    </NavLink>

                </nav>

                <div className="admin-sidebar-bottom">

                    <Link to="/" className="admin-public-link">

                        <ExternalLink size={18} />
                        View Public Website

                    </Link>

                    <button
                        className="logout-btn"
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >

                        <LogOut size={19} />

                        {loggingOut
                            ? "Logging out..."
                            : "Logout"}

                    </button>

                    {error && (
                        <p className="error">{error}</p>
                    )}

                </div>

            </aside>

            <main className="admin-content">

                <Outlet />

            </main>

        </div>

    );
}

export default AdminLayout;