import { useEffect, useState } from "react";

import {
    Search,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Clock,
    ChevronDown,
    ChevronUp,
    ShieldCheck,
    Building2,
    Inbox
} from "lucide-react";

import api from "../../services/api";

function ManageExperiences() {

    const [experiences, setExperiences] = useState([]);
    const [status, setStatus] = useState("pending");
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [expanded, setExpanded] = useState(null);
    const [processing, setProcessing] = useState(null);

    const [rejecting, setRejecting] = useState(null);
    const [reason, setReason] = useState("");

    const fetchExperiences = async () => {

        setLoading(true);
        setError("");

        try {

            const response = await api.get("/admin/experiences");

            setExperiences(response.data.data);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to load interview experiences."
            );

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        fetchExperiences();
    }, []);

    const counts = {

        pending: experiences.filter(
            item => item.approvalStatus === "pending"
        ).length,

        approved: experiences.filter(
            item => item.approvalStatus === "approved"
        ).length,

        rejected: experiences.filter(
            item => item.approvalStatus === "rejected"
        ).length

    };

    const filteredExperiences = experiences.filter(item => {

        const searchText = `
            ${item.studentName || ""}
            ${item.studentEmail || ""}
            ${item.placementDrive?.company?.name || ""}
            ${item.placementDrive?.jobRole || ""}
            ${item.branch || ""}
        `.toLowerCase();

        const matchesSearch =
            searchText.includes(search.toLowerCase());

        const matchesStatus =
            status === "all" ||
            item.approvalStatus === status;

        return matchesSearch && matchesStatus;

    });

    const approveExperience = async experience => {

        const confirmed = window.confirm(
            "Approve this experience and make it publicly visible?"
        );

        if (!confirmed) return;

        setProcessing(experience._id);
        setError("");
        setSuccess("");

        try {

            await api.patch(
                `/admin/experiences/${experience._id}/approve`
            );

            setSuccess("Experience approved successfully.");

            setRejecting(null);
            setReason("");

            await fetchExperiences();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to approve experience."
            );

        } finally {

            setProcessing(null);

        }

    };

    const rejectExperience = async experience => {

        if (!reason.trim()) {

            setError("Please enter a rejection reason.");
            return;

        }

        setProcessing(experience._id);
        setError("");
        setSuccess("");

        try {

            await api.patch(
                `/admin/experiences/${experience._id}/reject`,
                {
                    reason: reason.trim()
                }
            );

            setSuccess("Experience rejected successfully.");

            setRejecting(null);
            setReason("");

            await fetchExperiences();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to reject experience."
            );

        } finally {

            setProcessing(null);

        }

    };

    const formatDate = date => {

        if (!date) return "Not disclosed";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC"
        });

    };

    const statCards = [

        {
            label: "Pending Experiences",
            value: counts.pending,
            icon: Clock,
            color: "orange",
            status: "pending"
        },

        {
            label: "Approved Experiences",
            value: counts.approved,
            icon: CheckCircle2,
            color: "green",
            status: "approved"
        },

        {
            label: "Rejected Experiences",
            value: counts.rejected,
            icon: XCircle,
            color: "red",
            status: "rejected"
        }

    ];

    return (

        <div>

            <div className="admin-page-heading">

                <div>

                    <h1>Manage Interview Experiences</h1>

                    <p>
                        Review and moderate student submissions.
                    </p>

                </div>

                <button
                    className="admin-refresh-btn"
                    onClick={fetchExperiences}
                    disabled={loading || Boolean(processing)}
                >

                    <RefreshCw size={18} />
                    Refresh

                </button>

            </div>

            <div className="admin-stats-grid">

                {statCards.map(card => {

                    const Icon = card.icon;

                    return (

                        <button
                            key={card.status}
                            className="admin-stat-card moderation-stat"
                            onClick={() => setStatus(card.status)}
                        >

                            <div className={`admin-stat-icon ${card.color}`}>

                                <Icon size={25} />

                            </div>

                            <p>{card.label}</p>

                            <h2>
                                {loading ? "..." : card.value}
                            </h2>

                        </button>

                    );

                })}

            </div>

            <section className="admin-section">

                <div className="search-box">

                    <Search size={20} />

                    <input
                        placeholder="Search student, company or role..."
                        aria-label="Search experiences"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                </div>

                <div className="moderation-tabs">

                    {["pending", "approved", "rejected", "all"]
                        .map(item => (

                            <button
                                key={item}
                                className={
                                    status === item ? "active" : ""
                                }
                                onClick={() => {
                                    setStatus(item);
                                    setRejecting(null);
                                    setReason("");
                                }}
                            >

                                {item.charAt(0).toUpperCase() +
                                    item.slice(1)}

                                {" ("}

                                {item === "all"
                                    ? experiences.length
                                    : counts[item]}

                                {")"}

                            </button>

                        ))}

                </div>

            </section>

            {error && (
                <p className="admin-error" role="alert">
                    {error}
                </p>
            )}

            {success && (
                <p className="admin-success" role="status">
                    <CheckCircle2 size={18} />
                    {success}
                </p>
            )}

            {loading ? (

                <div className="empty-state">
                    Loading experiences...
                </div>

            ) : filteredExperiences.length === 0 ? (

                <div className="empty-state">

                    <Inbox size={45} />

                    <h2>No experiences found</h2>

                    <p>
                        No submissions match the selected filters.
                    </p>

                </div>

            ) : (

                <div className="moderation-list">

                    {filteredExperiences.map(experience => (

                        <article
                            key={experience._id}
                            className="moderation-card"
                        >

                            <div className="moderation-header">

                                <div className="company-avatar">

                                    <Building2 size={24} />

                                </div>

                                <div className="moderation-company">

                                    <h3>
                                        {experience.placementDrive
                                            ?.company?.name ||
                                            "Unknown Company"}
                                    </h3>

                                    <p>
                                        {experience.placementDrive
                                            ?.jobRole ||
                                            "Role unavailable"}
                                    </p>

                                </div>

                                <span
                                    className={
                                        `approval-tag ${experience.approvalStatus}`
                                    }
                                >

                                    {experience.approvalStatus}

                                </span>

                            </div>

                            <div className="private-student-info">

                                <h4>
                                    <ShieldCheck size={18} />
                                    Private Student Information
                                </h4>

                                <div className="form-grid">

                                    <div>

                                        <span>Student Name</span>

                                        <strong>
                                            {experience.studentName}
                                        </strong>

                                    </div>

                                    <div>

                                        <span>Email Address</span>

                                        <strong>
                                            {experience.studentEmail ||
                                                "Unavailable"}
                                        </strong>

                                    </div>

                                    <div>

                                        <span>Graduation Batch</span>

                                        <strong>
                                            {experience.batch}
                                        </strong>

                                    </div>

                                    <div>

                                        <span>Branch</span>

                                        <strong>
                                            {experience.branch ||
                                                "Not disclosed"}
                                        </strong>

                                    </div>

                                </div>

                                {experience.anonymous && (

                                    <p className="anonymous-notice">

                                        This student requested anonymous
                                        publication.

                                    </p>

                                )}

                            </div>

                            <div className="moderation-meta">

                                <div>

                                    <span>Difficulty</span>

                                    <strong
                                        className={
                                            `difficulty-${experience.difficulty}`
                                        }
                                    >
                                        {experience.difficulty ||
                                            "Unknown"}
                                    </strong>

                                </div>

                                <div>

                                    <span>Interview Result</span>

                                    <strong>
                                        {experience.result ||
                                            "Unknown"}
                                    </strong>

                                </div>

                                <div>

                                    <span>Rounds Attended</span>

                                    <strong>
                                        {experience.roundsAttended ??
                                            experience.rounds?.length ??
                                            0}
                                    </strong>

                                </div>

                                <div>

                                    <span>Interview Date</span>

                                    <strong>
                                        {formatDate(
                                            experience.interviewDate
                                        )}
                                    </strong>

                                </div>

                                <div>

                                    <span>Submitted On</span>

                                    <strong>
                                        {formatDate(
                                            experience.createdAt
                                        )}
                                    </strong>

                                </div>

                            </div>

                            <button
                                className="expand-experience-btn"
                                aria-expanded={
                                    expanded === experience._id
                                }
                                onClick={() =>
                                    setExpanded(
                                        expanded === experience._id
                                            ? null
                                            : experience._id
                                    )
                                }
                            >

                                {expanded === experience._id
                                    ? "Hide Interview Details"
                                    : "Read Complete Experience"}

                                {expanded === experience._id
                                    ? <ChevronUp size={18} />
                                    : <ChevronDown size={18} />}

                            </button>

                            {expanded === experience._id && (

                                <div className="moderation-details">

                                    <h3>Interview Rounds</h3>

                                    {experience.rounds?.map(
                                        (round, index) => (

                                            <div
                                                className="experience-round"
                                                key={index}
                                            >

                                                <h4>

                                                    Round {index + 1}:
                                                    {" "}
                                                    {round.roundName}

                                                </h4>

                                                <p>
                                                    {round.description}
                                                </p>

                                                {round.questions?.length > 0 && (

                                                    <div className="interview-questions">

                                                        <strong>
                                                            Questions Asked
                                                        </strong>

                                                        <ul>

                                                            {round.questions.map(
                                                                (question, i) => (

                                                                    <li key={i}>
                                                                        {question}
                                                                    </li>

                                                                )
                                                            )}

                                                        </ul>

                                                    </div>

                                                )}

                                            </div>

                                        )
                                    )}

                                    {experience.preparationTips && (

                                        <div className="preparation-tips">

                                            <h4>Preparation Tips</h4>

                                            <p>
                                                {experience.preparationTips}
                                            </p>

                                        </div>

                                    )}

                                </div>

                            )}

                            {experience.approvalStatus === "rejected" &&
                                experience.rejectionReason && (

                                    <div className="rejection-notice">

                                        <strong>Rejection Reason</strong>

                                        <p>
                                            {experience.rejectionReason}
                                        </p>

                                    </div>

                                )}

                            {experience.reviewedAt && (

                                <p className="reviewed-date">

                                    Last reviewed:
                                    {" "}
                                    {formatDate(experience.reviewedAt)}

                                </p>

                            )}

                            {rejecting === experience._id ? (

                                <div className="rejection-form">

                                    <div className="filter-field">

                                        <label htmlFor={`reason-${experience._id}`}>
                                            Rejection Reason *
                                        </label>

                                        <textarea
                                            id={`reason-${experience._id}`}
                                            rows="3"
                                            value={reason}
                                            onChange={e =>
                                                setReason(e.target.value)
                                            }
                                            placeholder="Explain why this submission is being rejected..."
                                            maxLength={1000}
                                        />

                                    </div>

                                    <div className="moderation-actions">

                                        <button
                                            className="reject-experience-btn"
                                            disabled={
                                                Boolean(processing) ||
                                                !reason.trim()
                                            }
                                            onClick={() =>
                                                rejectExperience(experience)
                                            }
                                        >

                                            <XCircle size={18} />

                                            {processing === experience._id
                                                ? "Rejecting..."
                                                : "Confirm Rejection"}

                                        </button>

                                        <button
                                            className="admin-cancel-btn"
                                            disabled={Boolean(processing)}
                                            onClick={() => {
                                                setRejecting(null);
                                                setReason("");
                                            }}
                                        >

                                            Cancel

                                        </button>

                                    </div>

                                </div>

                            ) : (

                                <div className="moderation-actions">

                                    {experience.approvalStatus !== "approved" && (

                                        <button
                                            className="approve-experience-btn"
                                            disabled={Boolean(processing)}
                                            onClick={() =>
                                                approveExperience(experience)
                                            }
                                        >

                                            <CheckCircle2 size={18} />

                                            {processing === experience._id
                                                ? "Processing..."
                                                : "Approve Experience"}

                                        </button>

                                    )}

                                    {experience.approvalStatus !== "rejected" && (

                                        <button
                                            className="reject-experience-btn"
                                            disabled={Boolean(processing)}
                                            onClick={() => {
                                                setRejecting(experience._id);
                                                setReason("");
                                            }}
                                        >

                                            <XCircle size={18} />

                                            {experience.approvalStatus === "approved"
                                                ? "Remove from Public View"
                                                : "Reject Experience"}

                                        </button>

                                    )}

                                </div>

                            )}

                        </article>

                    ))}

                </div>

            )}

        </div>

    );

}

export default ManageExperiences;