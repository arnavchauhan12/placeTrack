import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Building2,
    BriefcaseBusiness,
    GraduationCap,
    ArrowRight,
    MessageSquare,
    Search
} from "lucide-react";

import api from "../services/api";

function Home() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchStats() {
            try {
                const [companies, placements, batches] =
                    await Promise.all([
                        api.get("/companies"),
                        api.get("/placements"),
                        api.get("/placements/batches")
                    ]);

                setStats({
                    companies: companies.data.count,
                    placements: placements.data.count,
                    batches: batches.data.data
                });

            } catch (error) {
                console.error(error);
                setError("Unable to load placement statistics.");
            }
        }

        fetchStats();
    }, []);

    return (
        <main className="container">

            <section className="hero">
                <span className="hero-label">
                    YOUR PLACEMENT COMPANION
                </span>

                <h1>
                    Your career starts here.
                </h1>

                <p>
                    Explore placement opportunities, discover
                    companies, compare packages and learn
                    from your seniors' interview experiences.
                </p>

                <div className="hero-buttons">
                    <Link
                        to="/placements"
                        className="primary-btn"
                    >
                        Explore Placements
                        <ArrowRight size={18} />
                    </Link>

                    <Link
                        to="/submit-experience"
                        className="secondary-btn"
                    >
                        Share Experience
                    </Link>
                </div>
            </section>

            {error && <p className="error">{error}</p>}

            <section className="stats-grid">

                <div className="stat-card">
                    <Building2 size={28} />
                    <h2>{stats?.companies ?? "—"}</h2>
                    <p>Companies</p>
                </div>

                <div className="stat-card">
                    <BriefcaseBusiness size={28} />
                    <h2>{stats?.placements ?? "—"}</h2>
                    <p>Placement Drives</p>
                </div>

                <div className="stat-card">
                    <GraduationCap size={28} />
                    <h2>{stats?.batches.join(", ") ?? "—"}</h2>
                    <p>Available Batches</p>
                </div>

            </section>

            <section className="features-section">

                <h2>Everything you need for placements</h2>

                <div className="features-grid">

                    <Link
                        to="/placements"
                        className="feature-card"
                    >
                        <Search size={30} />
                        <h3>Explore Placements</h3>
                        <p>
                            Search companies and filter by
                            package, location and batch.
                        </p>
                    </Link>

                    <Link
                        to="/companies"
                        className="feature-card"
                    >
                        <Building2 size={30} />
                        <h3>Company Insights</h3>
                        <p>
                            Explore historical placement
                            drives and offered job roles.
                        </p>
                    </Link>

                    <Link
                        to="/experiences"
                        className="feature-card"
                    >
                        <MessageSquare size={30} />
                        <h3>Interview Experiences</h3>
                        <p>
                            Learn from interview questions
                            and preparation tips.
                        </p>
                    </Link>

                </div>

            </section>

        </main>
    );
}

export default Home;