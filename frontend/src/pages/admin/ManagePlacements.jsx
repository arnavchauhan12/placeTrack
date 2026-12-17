import { useEffect, useState } from "react";

import {
    Plus,
    Pencil,
    Trash2,
    Search,
    RefreshCw
} from "lucide-react";

import api from "../../services/api";
import PlacementForm from "../../components/PlacementForm";

function ManagePlacements() {

    const [placements, setPlacements] = useState([]);
    const [companies, setCompanies] = useState([]);

    const [search, setSearch] = useState("");
    const [batch, setBatch] = useState("");
    const [page, setPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const recordsPerPage = 15;

    const fetchData = async () => {

        setLoading(true);
        setError("");

        try {

            const [placementResponse, companyResponse] =
                await Promise.all([
                    api.get("/placements"),
                    api.get("/companies")
                ]);

            setPlacements(placementResponse.data.data);
            setCompanies(companyResponse.data.data);
            setPage(1);

        } catch (error) {

            setError("Unable to load placement records.");

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        fetchData();
    }, []);

    const batches = [
        ...new Set(placements.map(item => item.batch))
    ].sort((a, b) => b - a);

    const filtered = placements.filter(item => {

        const text =
            `${item.company?.name || ""} ${item.jobRole || ""}`;

        return (
            text.toLowerCase().includes(search.toLowerCase()) &&
            (batch === "" || item.batch === Number(batch))
        );

    });

    const totalPages = Math.ceil(
        filtered.length / recordsPerPage
    );

    const visible = filtered.slice(
        (page - 1) * recordsPerPage,
        page * recordsPerPage
    );

    const openAddForm = () => {

        setEditing(null);
        setShowForm(true);
        setSuccess("");

        window.scrollTo(0, 0);

    };

    const openEditForm = placement => {

        setEditing(placement);
        setShowForm(true);
        setSuccess("");

        window.scrollTo(0, 0);

    };

    const handleSaved = () => {

        setShowForm(false);
        setEditing(null);
        setSuccess("Placement saved successfully.");

        fetchData();

    };

    const deletePlacement = async placement => {

        const confirmed = window.confirm(
            `Delete ${placement.company?.name} - ${placement.jobRole}?`
        );

        if (!confirmed) return;

        setDeleting(placement._id);
        setError("");
        setSuccess("");

        try {

            await api.delete(
                `/admin/placements/${placement._id}`
            );

            setSuccess("Placement deleted successfully.");

            await fetchData();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to delete placement."
            );

        } finally {

            setDeleting(null);

        }

    };

    const formatCTC = placement => {

        const min = placement.ctcMin;
        const max = placement.ctcMax;

        if (min == null && max == null) return "—";
        if (min == null) return `Up to ${max}`;
        if (max == null) return `From ${min}`;
        if (min === max) return String(min);

        return `${min} - ${max}`;

    };

    return (

        <div>

            <div className="admin-page-heading">

                <div>
                    <h1>Manage Placements</h1>
                    <p>Add, edit and delete placement records.</p>
                </div>

                <button
                    className="primary-btn"
                    onClick={openAddForm}
                    disabled={loading || companies.length === 0}
                >
                    <Plus size={18} />
                    Add Placement
                </button>

            </div>

            {showForm && (

                <PlacementForm
                    key={editing?._id || "new"}
                    companies={companies}
                    placement={editing}
                    onSuccess={handleSaved}
                    onCancel={() => setShowForm(false)}
                />

            )}

            {error && (
                <p className="admin-error">{error}</p>
            )}

            {success && (
                <p className="admin-success">{success}</p>
            )}

            <section className="admin-section">

                <div className="admin-table-toolbar">

                    <div className="search-box">

                        <Search size={20} />

                        <input
                            placeholder="Search company or role..."
                            value={search}
                            onChange={e => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />

                    </div>

                    <div className="filter-field">

                        <select
                            value={batch}
                            onChange={e => {
                                setBatch(e.target.value);
                                setPage(1);
                            }}
                        >

                            <option value="">All Batches</option>

                            {batches.map(year => (

                                <option key={year} value={year}>
                                    {year}
                                </option>

                            ))}

                        </select>

                    </div>

                    <button
                        className="admin-refresh-btn"
                        onClick={fetchData}
                        disabled={loading}
                    >
                        <RefreshCw size={18} />
                    </button>

                </div>

                <p className="admin-record-count">
                    {filtered.length} placement records
                </p>

                {loading ? (

                    <div className="empty-state">Loading...</div>

                ) : (

                    <div className="admin-table-wrapper">

                        <table className="admin-table">

                            <thead>

                                <tr>
                                    <th>Company</th>
                                    <th>Job Role</th>
                                    <th>Batch</th>
                                    <th>CTC (LPA)</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {visible.map(placement => (

                                    <tr key={placement._id}>

                                        <td>
                                            <strong>
                                                {placement.company?.name}
                                            </strong>
                                        </td>

                                        <td>{placement.jobRole}</td>

                                        <td>{placement.batch}</td>

                                        <td>{formatCTC(placement)}</td>

                                        <td>
                                            <span className="batch-tag">
                                                {placement.status}
                                            </span>
                                        </td>

                                        <td>

                                            <div className="table-actions">

                                                <button
                                                    className="edit-btn"
                                                    title="Edit placement"
                                                    onClick={() =>
                                                        openEditForm(placement)
                                                    }
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    className="delete-btn"
                                                    title="Delete placement"
                                                    disabled={
                                                        deleting === placement._id
                                                    }
                                                    onClick={() =>
                                                        deletePlacement(placement)
                                                    }
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                                {visible.length === 0 && (

                                    <tr>
                                        <td colSpan="6">
                                            No placement records found.
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                )}

                {totalPages > 1 && (

                    <div className="pagination">

                        <button
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                        >
                            Previous
                        </button>

                        <span>{page} / {totalPages}</span>

                        <button
                            disabled={page === totalPages}
                            onClick={() => setPage(page + 1)}
                        >
                            Next
                        </button>

                    </div>

                )}

            </section>

        </div>

    );
}

export default ManagePlacements;