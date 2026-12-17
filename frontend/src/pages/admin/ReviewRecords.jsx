import { useEffect, useState } from "react";

import {
    AlertTriangle,
    Pencil,
    CheckCircle2
} from "lucide-react";

import api from "../../services/api";
import PlacementForm from "../../components/PlacementForm";

function ReviewRecords() {

    const [records, setRecords] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [editing, setEditing] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchRecords = async () => {

        setLoading(true);
        setError("");

        try {

            const [recordResponse, companyResponse] =
                await Promise.all([
                    api.get("/admin/placements/review"),
                    api.get("/companies")
                ]);

            setRecords(recordResponse.data.data);
            setCompanies(companyResponse.data.data);

        } catch (error) {

            setError("Unable to load review records.");

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        fetchRecords();
    }, []);

    const handleSaved = () => {

        setEditing(null);
        setSuccess("Record updated successfully.");
        fetchRecords();

    };

    return (

        <div>

            <div className="admin-page-heading">

                <div>
                    <h1>Review Imported Records</h1>
                    <p>
                        Correct incomplete or uncertain placement data.
                    </p>
                </div>

            </div>

            {error && (
                <p className="admin-error">{error}</p>
            )}

            {success && (
                <p className="admin-success">{success}</p>
            )}

            {editing && (

                <PlacementForm
                    key={editing._id}
                    companies={companies}
                    placement={editing}
                    onSuccess={handleSaved}
                    onCancel={() => setEditing(null)}
                />

            )}

            {loading ? (

                <div className="empty-state">Loading records...</div>

            ) : records.length === 0 && !error ? (

                <div className="empty-state">

                    <CheckCircle2 size={45} color="#16a34a" />

                    <h2>All records reviewed</h2>

                    <p>No placement records require review.</p>

                </div>

            ) : (

                <div className="review-grid">

                    {records.map(record => (

                        <article
                            className="review-card"
                            key={record._id}
                        >

                            <div className="review-card-heading">

                                <AlertTriangle
                                    size={23}
                                    color="#d97706"
                                />

                                <h3>{record.company?.name}</h3>

                            </div>

                            <p>{record.jobRole}</p>

                            <span className="batch-tag">
                                Batch {record.batch}
                            </span>

                            <div className="review-notes">

                                <strong>Issues Detected</strong>

                                <ul>

                                    {record.reviewNotes?.map(
                                        (note, index) => (
                                            <li key={index}>{note}</li>
                                        )
                                    )}

                                </ul>

                            </div>

                            <div className="review-raw-values">

                                <p>
                                    Original minimum stipend:
                                    {" "}
                                    <strong>
                                        {record.rawStipendMin ?? "—"}
                                    </strong>
                                </p>

                                <p>
                                    Original maximum stipend:
                                    {" "}
                                    <strong>
                                        {record.rawStipendMax ?? "—"}
                                    </strong>
                                </p>

                                <small>
                                    Verify original units before editing.
                                </small>

                            </div>

                            <button
                                className="primary-btn"
                                onClick={() => {
                                    setEditing(record);
                                    setSuccess("");
                                    window.scrollTo(0, 0);
                                }}
                            >
                                <Pencil size={17} />
                                Edit & Review
                            </button>

                        </article>

                    ))}

                </div>

            )}

        </div>

    );
}

export default ReviewRecords;