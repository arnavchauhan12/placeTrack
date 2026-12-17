import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import {
    ArrowLeft,
    Building2,
    ExternalLink
} from "lucide-react";

import api from "../services/api";
import PlacementCard from "../components/PlacementCard";

function CompanyDetails() {

    const { id } = useParams();

    const [company, setCompany] = useState(null);
    const [placements, setPlacements] = useState([]);
    const [batch, setBatch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");
        setBatch("");

        api.get(`/companies/${id}`, {
            signal: controller.signal
        })
            .then(response => {

                setCompany(response.data.company);
                setPlacements(response.data.placements);

            })
            .catch(() => {

                if (!controller.signal.aborted) {
                    setError("Unable to load company details.");
                }

            })
            .finally(() => {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            });

        return () => controller.abort();

    }, [id]);

    if (loading) {
        return (
            <main className="container">
                <div className="empty-state">
                    Loading company details...
                </div>
            </main>
        );
    }

    if (error || !company) {
        return (
            <main className="container">
                <p className="error">
                    {error || "Company not found"}
                </p>
            </main>
        );
    }

    const batches = [
        ...new Set(
            placements.map(placement => placement.batch)
        )
    ].sort((a, b) => b - a);

    const packages = placements
        .map(placement => placement.ctcMax)
        .filter(value => Number.isFinite(value));

    const highestCTC = packages.length
        ? Math.max(...packages)
        : null;

    const locations = [
        ...new Set(
            placements.flatMap(
                placement => placement.locations || []
            )
        )
    ];

    const filteredPlacements = placements.filter(
        placement =>
            batch === "" ||
            placement.batch === Number(batch)
    );

    const website = /^https?:\/\//i.test(company.website || "")
        ? company.website
        : null;

    return (

        <main className="container">

            <Link to="/companies" className="back-link">
                <ArrowLeft size={18} />
                Back to Companies
            </Link>

            <section className="details-hero">

                <Building2 size={45} />

                <h1>{company.name}</h1>

                <p>
                    {company.companyType || "Unknown Company Type"}
                </p>

                {website && (

                    <a
                        href={website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="company-website"
                    >

                        Visit Official Website
                        <ExternalLink size={16} />

                    </a>

                )}

            </section>

            <div className="details-stats">

                <div className="stat-card">

                    <p>Total Placement Drives</p>

                    <h2>{placements.length}</h2>

                </div>

                <div className="stat-card">

                    <p>Highest Offered CTC</p>

                    <h2>
                        {highestCTC !== null
                            ? `${highestCTC} LPA`
                            : "Not disclosed"}
                    </h2>

                </div>

                <div className="stat-card">

                    <p>Available Batches</p>

                    <h2>{batches.join(", ") || "None"}</h2>

                </div>

                <div className="stat-card">

                    <p>Recorded Locations</p>

                    <h2>{locations.length}</h2>

                </div>

            </div>

            <section className="details-section">

                <h2>Job Locations</h2>

                {locations.length > 0 ? (

                    <div className="location-tags">

                        {locations.map(location => (

                            <span key={location}>
                                {location}
                            </span>

                        ))}

                    </div>

                ) : (

                    <p>Locations not disclosed.</p>

                )}

            </section>

            <section className="details-section">

                <h2>Offered Packages</h2>

                {packages.length === 0 ? (

                    <p>Package information unavailable.</p>

                ) : (

                    <div className="package-chart">

                        {placements
                            .filter(placement =>
                                Number.isFinite(placement.ctcMax)
                            )
                            .map(placement => (

                                <div
                                    className="package-chart-row"
                                    key={placement._id}
                                >

                                    <div className="package-chart-label">

                                        <span>
                                            {placement.jobRole}
                                            {" · "}
                                            {placement.batch}
                                        </span>

                                        <strong>
                                            {placement.ctcMax} LPA
                                        </strong>

                                    </div>

                                    <div className="package-chart-track">

                                        <div
                                            className="package-chart-bar"
                                            style={{
                                                width: `${
                                                    highestCTC > 0
                                                        ? Math.max(
                                                            0,
                                                            placement.ctcMax /
                                                            highestCTC * 100
                                                        )
                                                        : 0
                                                }%`
                                            }}
                                        />

                                    </div>

                                </div>

                            ))}

                    </div>

                )}

            </section>

            <div className="company-history-heading">

                <div>

                    <h2>Historical Placement Drives</h2>

                    <p>
                        {filteredPlacements.length} placement records
                    </p>

                </div>

                <div className="filter-field">

                    <label htmlFor="historyBatch">
                        Filter by Batch
                    </label>

                    <select
                        id="historyBatch"
                        value={batch}
                        onChange={e => setBatch(e.target.value)}
                    >

                        <option value="">All Batches</option>

                        {batches.map(year => (

                            <option key={year} value={year}>
                                {year}
                            </option>

                        ))}

                    </select>

                </div>

            </div>

            {filteredPlacements.length === 0 ? (

                <div className="empty-state">
                    No placement records available.
                </div>

            ) : (

                <div className="placements-grid">

                    {filteredPlacements.map(placement => (

                        <PlacementCard
                            key={placement._id}
                            placement={{
                                ...placement,
                                company: company
                            }}
                        />

                    ))}

                </div>

            )}

        </main>

    );
}

export default CompanyDetails;