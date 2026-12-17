    import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, X, GitCompareArrows } from "lucide-react";
import api from "../services/api";

function Compare() {

    const [placements, setPlacements] = useState([]);
    const [selected, setSelected] = useState([]);
    const [search, setSearch] = useState("");
    const [batch, setBatch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        api.get("/placements")
            .then(response => {
                setPlacements(response.data.data);
            })
            .catch(() => {
                setError("Unable to load placements.");
            })
            .finally(() => {
                setLoading(false);
            });

    }, []);

    const batches = [
        ...new Set(placements.map(item => item.batch))
    ].sort((a, b) => b - a);

    const filtered = placements.filter(item => {

        const text = `
            ${item.company?.name || ""}
            ${item.jobRole || ""}
        `.toLowerCase();

        return (
            text.includes(search.toLowerCase()) &&
            (!batch || item.batch === Number(batch)) &&
            !selected.some(p => p._id === item._id)
        );

    });

    const addPlacement = placement => {

        if (selected.length >= 3) return;

        setSelected(previous => [
            ...previous,
            placement
        ]);

        setSearch("");

    };

    const removePlacement = id => {

        setSelected(previous =>
            previous.filter(item => item._id !== id)
        );

    };

    const formatRange = (min, max, unit) => {

        if (min == null && max == null)
            return "Not disclosed";

        if (min == null)
            return `Up to ${max} ${unit}`;

        if (max == null)
            return `From ${min} ${unit}`;

        if (min === max)
            return `${min} ${unit}`;

        return `${min} - ${max} ${unit}`;

    };

    const validPackages = selected
        .map(item => item.ctcMax)
        .filter(value => Number.isFinite(value));

    const highestCTC = validPackages.length
        ? Math.max(...validPackages)
        : null;

    const rows = [

        {
            label: "Job Role",
            value: p => p.jobRole
        },
        {
            label: "Graduation Batch",
            value: p => p.batch
        },
        {
            label: "Company Type",
            value: p => p.company?.companyType
        },
        {
            label: "CTC",
            value: p => formatRange(
                p.ctcMin,
                p.ctcMax,
                "LPA"
            ),
            highlight: p =>
                selected.length > 1 &&
                highestCTC !== null &&
                p.ctcMax === highestCTC
        },
        {
            label: "Monthly Stipend",
            value: p => formatRange(
                p.stipendMin,
                p.stipendMax,
                "K/month"
            )
        },
        {
            label: "Job Locations",
            value: p => p.locations?.join(", ")
        },
        {
            label: "Drive Date",
            value: p => p.driveDate
                ? new Date(p.driveDate)
                    .toLocaleDateString("en-IN", {
                        timeZone: "UTC"
                    })
                : "Not disclosed"
        },
        {
            label: "Minimum CGPA",
            value: p => p.minimumCGPA
        },
        {
            label: "Eligible Branches",
            value: p => p.eligibleBranches?.join(", ")
        },
        {
            label: "Interview Rounds",
            value: p => p.numberOfRounds
        },
        {
            label: "Round Details",
            value: p => p.roundDetails?.join("\n")
        },
        {
            label: "Status",
            value: p => p.status
        },
        {
            label: "Registration Deadline",
            value: p => p.registrationDeadline
                ? new Date(p.registrationDeadline)
                    .toLocaleDateString("en-IN", {
                        timeZone: "UTC"
                    })
                : "Not disclosed"
        }

    ];

    return (

        <main className="container compare-page">

            <div className="page-heading">

                <h1>Compare Placements</h1>

                <p>
                    Compare up to three placement opportunities
                    and make informed career decisions.
                </p>

            </div>

            <div className="compare-selection">

                <div className="compare-selection-heading">

                    <h2>Select Placements</h2>

                    <span>
                        {selected.length}/3 selected
                    </span>

                </div>

                <div className="compare-search">

                    <input
                        placeholder="Search company or job role..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        disabled={selected.length === 3}
                    />

                    <select
                        value={batch}
                        onChange={e => setBatch(e.target.value)}
                    >

                        <option value="">All Batches</option>

                        {batches.map(year => (

                            <option key={year} value={year}>
                                Batch {year}
                            </option>

                        ))}

                    </select>

                </div>

                {loading && <p>Loading placements...</p>}

                {error && <p className="error">{error}</p>}

                {!loading && selected.length < 3 && (

                    <div className="compare-search-results">

                        {filtered.slice(0, 10).map(item => (

                            <button
                                key={item._id}
                                className="compare-result"
                                onClick={() => addPlacement(item)}
                            >

                                <div>

                                    <strong>
                                        {item.company?.name}
                                    </strong>

                                    <p>
                                        {item.jobRole} · Batch {item.batch}
                                    </p>

                                </div>

                                <Plus size={20} />

                            </button>

                        ))}

                        {filtered.length === 0 && (
                            <p>No matching placements found.</p>
                        )}

                    </div>

                )}

            </div>

            <div className="compare-selected-grid">

                {[0, 1, 2].map(index => {

                    const item = selected[index];

                    return item ? (

                        <div
                            className="compare-selected-card"
                            key={item._id}
                        >

                            <button
                                className="compare-remove"
                                aria-label="Remove placement"
                                onClick={() =>
                                    removePlacement(item._id)
                                }
                            >
                                <X size={18} />
                            </button>

                            <div className="company-avatar">

                                {item.company?.name?.charAt(0)}

                            </div>

                            <h3>{item.company?.name}</h3>

                            <p>{item.jobRole}</p>

                            <strong>
                                {formatRange(
                                    item.ctcMin,
                                    item.ctcMax,
                                    "LPA"
                                )}
                            </strong>

                        </div>

                    ) : (

                        <div
                            className="compare-empty-slot"
                            key={`empty-${index}`}
                        >

                            <Plus size={30} />

                            <p>Select a placement</p>

                        </div>

                    );

                })}

            </div>

            {selected.length >= 2 ? (

                <section className="compare-table-section">

                    <div className="compare-selection-heading">

                        <h2>Side-by-Side Comparison</h2>

                        <button
                            className="reset-btn"
                            onClick={() => setSelected([])}
                        >
                            Clear All
                        </button>

                    </div>

                    <div className="compare-table-wrapper">

                        <table className="compare-table">

                            <thead>

                                <tr>

                                    <th>Criteria</th>

                                    {selected.map(item => (

                                        <th key={item._id}>
                                            {item.company?.name}
                                        </th>

                                    ))}

                                </tr>

                            </thead>

                            <tbody>

                                {rows.map(row => (

                                    <tr key={row.label}>

                                        <th>{row.label}</th>

                                        {selected.map(item => {

                                            const value = row.value(item);

                                            return (

                                                <td
                                                    key={item._id}
                                                    className={
                                                        row.highlight?.(item)
                                                            ? "compare-highlight"
                                                            : ""
                                                    }
                                                >

                                                    {value == null || value === ""
                                                        ? "Not disclosed"
                                                        : value}

                                                </td>

                                            );

                                        })}

                                    </tr>

                                ))}

                                <tr>

                                    <th>More Information</th>

                                    {selected.map(item => (

                                        <td key={item._id}>

                                            <Link
                                                className="details-link"
                                                to={`/placements/${item._id}`}
                                            >
                                                View Details & Experiences
                                            </Link>

                                        </td>

                                    ))}

                                </tr>

                            </tbody>

                        </table>

                    </div>

                    <p className="compare-note">

                        Highlighted CTC indicates the highest
                        disclosed maximum package among the
                        selected opportunities.

                    </p>

                </section>

            ) : (

                <div className="empty-state">

                    <GitCompareArrows size={45} />

                    <h2>Start Comparing</h2>

                    <p>
                        Select at least two placements to
                        view their comparison.
                    </p>

                </div>

            )}

        </main>

    );

}

export default Compare;