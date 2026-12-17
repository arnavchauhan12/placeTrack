import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Building2,
    MapPin,
    CalendarDays,
    IndianRupee,
    BriefcaseBusiness,
    GraduationCap,
    Layers,
    MessageSquare,
    Plus
} from "lucide-react";

import api from "../services/api";
import ExperienceCard from "../components/ExperienceCard";

function PlacementDetails() {

    const { id } = useParams();

    const [placement, setPlacement] = useState(null);
    const [experiences, setExperiences] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [experienceError, setExperienceError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");
        setPlacement(null);

        window.scrollTo(0, 0);

        api.get(`/placements/${id}`, {
            signal: controller.signal
        })
            .then(response => {
                if (!controller.signal.aborted) {
                    setPlacement(response.data.data);
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setError("Unable to load placement details.");
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [id]);

    useEffect(() => {

        const controller = new AbortController();

        setExperiences([]);
        setExperienceError("");

        api.get("/experiences", {
            params: {
                placementDrive: id
            },
            signal: controller.signal
        })
            .then(response => {
                if (!controller.signal.aborted) {
                    setExperiences(response.data.data || []);
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setExperienceError(
                        "Unable to load interview experiences."
                    );
                }
            });

        return () => controller.abort();

    }, [id]);

    const formatRange = (min, max, unit) => {

        if (min == null && max == null) {
            return "Not disclosed";
        }

        if (min == null) {
            return `Up to ${max} ${unit}`;
        }

        if (max == null) {
            return `From ${min} ${unit}`;
        }

        if (min === max) {
            return `${max} ${unit}`;
        }

        return `${min} - ${max} ${unit}`;
    };

    const formatDate = date => {

        if (!date) {
            return "Not disclosed";
        }

        return new Date(date).toLocaleDateString("en-IN", {
            timeZone: "UTC",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    if (loading) {
        return (
            <main className="container">
                <div className="empty-state">
                    Loading placement details...
                </div>
            </main>
        );
    }

    if (error || !placement) {
        return (
            <main className="container">

                <div className="empty-state error">

                    <h2>{error || "Placement not found"}</h2>

                    <Link
                        to="/placements"
                        className="primary-btn"
                    >
                        Back to Placements
                    </Link>

                </div>

            </main>
        );
    }

    const companyName =
        placement.company?.name || "Unknown Company";

    return (

        <main className="container">

            <Link
                to="/placements"
                className="back-link"
            >
                <ArrowLeft size={18} />
                Back to Placements
            </Link>

            <section className="placement-details-header">

                <div className="company-avatar-large">
                    {companyName.charAt(0).toUpperCase()}
                </div>

                <div>

                    <h1>{companyName}</h1>

                    <p>{placement.jobRole}</p>

                    <span className="company-type-tag">
                        {placement.company?.companyType ||
                            "Unknown"}
                    </span>

                    <span className="batch-tag">
                        Batch {placement.batch}
                    </span>

                </div>

                {placement.company?._id && (

                    <Link
                        to={`/companies/${placement.company._id}`}
                        className="primary-btn"
                    >
                        <Building2 size={18} />
                        View Company
                    </Link>

                )}

            </section>

            <section className="details-stats-grid">

                <div className="details-stat-card">

                    <IndianRupee size={24} />

                    <span>Offered CTC</span>

                    <h2>
                        {formatRange(
                            placement.ctcMin,
                            placement.ctcMax,
                            "LPA"
                        )}
                    </h2>

                </div>

                <div className="details-stat-card">

                    <IndianRupee size={24} />

                    <span>Monthly Stipend</span>

                    <h2>
                        {formatRange(
                            placement.stipendMin,
                            placement.stipendMax,
                            "K/month"
                        )}
                    </h2>

                </div>

                <div className="details-stat-card">

                    <Layers size={24} />

                    <span>Selection Rounds</span>

                    <h2>
                        {placement.numberOfRounds ??
                            "Not disclosed"}
                    </h2>

                </div>

                <div className="details-stat-card">

                    <GraduationCap size={24} />

                    <span>Minimum CGPA</span>

                    <h2>
                        {placement.minimumCGPA ??
                            "Not disclosed"}
                    </h2>

                </div>

            </section>

            <section className="details-section">

                <h2>Placement Information</h2>

                <div className="details-info-grid">

                    <div className="details-info-item">

                        <BriefcaseBusiness size={20} />

                        <div>
                            <span>Job Role</span>
                            <p>{placement.jobRole}</p>
                        </div>

                    </div>

                    <div className="details-info-item">

                        <MapPin size={20} />

                        <div>
                            <span>Job Location</span>

                            <p>
                                {placement.locations?.join(", ") ||
                                    "Not disclosed"}
                            </p>
                        </div>

                    </div>

                    <div className="details-info-item">

                        <CalendarDays size={20} />

                        <div>
                            <span>Drive Date</span>
                            <p>{formatDate(placement.driveDate)}</p>
                        </div>

                    </div>

                    <div className="details-info-item">

                        <CalendarDays size={20} />

                        <div>
                            <span>Registration Deadline</span>

                            <p>
                                {formatDate(
                                    placement.registrationDeadline
                                )}
                            </p>
                        </div>

                    </div>

                    <div className="details-info-item">

                        <GraduationCap size={20} />

                        <div>
                            <span>Eligible Branches</span>

                            <p>
                                {placement.eligibleBranches?.join(", ") ||
                                    "Not disclosed"}
                            </p>
                        </div>

                    </div>

                    <div className="details-info-item">

                        <Building2 size={20} />

                        <div>
                            <span>Drive Status</span>

                            <p style={{ textTransform: "capitalize" }}>
                                {placement.status || "Unknown"}
                            </p>
                        </div>

                    </div>

                </div>

            </section>

            <section className="details-section">

                <h2>Job Description</h2>

                <p style={{ whiteSpace: "pre-wrap" }}>
                    {placement.jobDescription ||
                        "Job description has not been provided."}
                </p>

            </section>

            <section className="details-section">

                <h2>Selection Process</h2>

                {placement.roundDetails?.length > 0 ? (

                    <div className="rounds-list">

                        {placement.roundDetails.map((round, index) => (

                            <div
                                className="round-item"
                                key={index}
                            >

                                <span className="round-number">
                                    {index + 1}
                                </span>

                                <p>{round}</p>

                            </div>

                        ))}

                    </div>

                ) : (

                    <p>
                        Selection round details have not been
                        provided yet.
                    </p>

                )}

            </section>

            <section className="details-section">

                <div className="section-heading">

                    <h2>
                        <MessageSquare size={22} />
                        Interview Experiences
                    </h2>

                    <Link
                        to={`/submit-experience?placement=${id}`}
                        className="primary-btn"
                    >
                        <Plus size={18} />
                        Share Experience
                    </Link>

                </div>

                {experienceError ? (

                    <p>{experienceError}</p>

                ) : experiences.length === 0 ? (

                    <div className="empty-state">

                        <MessageSquare size={40} />

                        <h3>No interview experiences yet</h3>

                        <p>
                            Be the first to share your interview
                            experience for this placement drive.
                        </p>

                        <Link
                            to={`/submit-experience?placement=${id}`}
                            className="primary-btn"
                        >
                            Share Your Experience
                        </Link>

                    </div>

                ) : (

                    <div className="experiences-grid">

                        {experiences.map(experience => (

                            <ExperienceCard
                                key={experience._id}
                                experience={experience}
                            />

                        ))}

                    </div>

                )}

            </section>

        </main>

    );
}

export default PlacementDetails;