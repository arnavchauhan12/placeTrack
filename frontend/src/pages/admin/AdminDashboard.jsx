import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Building2,
    BriefcaseBusiness,
    ClipboardList,
    MessageSquare,
    CheckCircle2,
    ArrowRight,
    RefreshCw
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function AdminDashboard() {

    const { admin } = useAuth();

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchStats = async () => {

        setLoading(true);
        setError("");

        try {

            const response = await api.get("/admin/stats");

            setStats(
                response.data.data ||
                response.data.stats ||
                response.data
            );

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to load dashboard statistics."
            );

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        fetchStats();
    }, []);

    const cards = [

        {
            title: "Total Companies",
            value: stats?.companies,
            icon: Building2,
            path: "/admin/companies",
            color: "blue"
        },

        {
            title: "Placement Drives",
            value: stats?.placements,
            icon: BriefcaseBusiness,
            path: "/admin/placements",
            color: "purple"
        },

        {
            title: "Records Needing Review",
            value: stats?.reviewRecords,
            icon: ClipboardList,
            path: "/admin/review",
            color: "orange"
        },

        {
            title: "Pending Experiences",
            value: stats?.pendingExperiences,
            icon: MessageSquare,
            path: "/admin/experiences",
            color: "orange"
        },

        {
            title: "Approved Experiences",
            value: stats?.approvedExperiences,
            icon: CheckCircle2,
            path: "/admin/experiences",
            color: "green"
        }

    ];

    return (

        <div>

            <div className="admin-page-heading">

                <div>

                    <h1>Dashboard Overview</h1>

                    <p>
                        Welcome back, {admin?.name}.
                    </p>

                </div>

                <button
                    className="admin-refresh-btn"
                    onClick={fetchStats}
                    disabled={loading}
                >

                    <RefreshCw size={18} />

                    Refresh

                </button>

            </div>

            {error && (
                <p className="error">{error}</p>
            )}

            <div className="admin-stats-grid">

                {cards.map(card => {

                    const Icon = card.icon;

                    return (

                        <Link
                            key={card.title}
                            to={card.path}
                            className="admin-stat-card"
                        >

                            <div className={`admin-stat-icon ${card.color}`}>

                                <Icon size={25} />

                            </div>

                            <p>{card.title}</p>

                            <h2>

                                {loading
                                    ? "..."
                                    : card.value ?? "—"}

                            </h2>

                            <div className="admin-stat-link">

                                Manage

                                <ArrowRight size={16} />

                            </div>

                        </Link>

                    );

                })}

            </div>

            <section className="admin-section">

                <h2>Quick Actions</h2>

                <div className="quick-actions-grid">

                    <Link to="/admin/placements">

                        <BriefcaseBusiness size={25} />

                        <div>

                            <h3>Manage Placement Drives</h3>

                            <p>
                                Add, update or delete placement records.
                            </p>

                        </div>

                        <ArrowRight size={18} />

                    </Link>

                    <Link to="/admin/companies">

                        <Building2 size={25} />

                        <div>

                            <h3>Add New Company</h3>

                            <p>
                                Register a company in PlaceTrack.
                            </p>

                        </div>

                        <ArrowRight size={18} />

                    </Link>

                    <Link to="/admin/experiences">

                        <MessageSquare size={25} />

                        <div>

                            <h3>Review Interview Experiences</h3>

                            <p>
                                Approve or reject student submissions.
                            </p>

                        </div>

                        <ArrowRight size={18} />

                    </Link>

                    <Link to="/admin/review">

                        <ClipboardList size={25} />

                        <div>

                            <h3>Review Imported Records</h3>

                            <p>
                                Correct incomplete or uncertain Excel data.
                            </p>

                        </div>

                        <ArrowRight size={18} />

                    </Link>

                </div>

            </section>

        </div>

    );
}

export default AdminDashboard;