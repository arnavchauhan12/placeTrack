import { useState } from "react";
import { Save, X } from "lucide-react";
import api from "../services/api";

const formatDate = value =>
    value ? String(value).slice(0, 10) : "";

const numberOrNull = value =>
    value === "" ? null : Number(value);

const splitLines = value =>
    value.split("\n").map(item => item.trim()).filter(Boolean);

function PlacementForm({
    companies,
    placement,
    onSuccess,
    onCancel
}) {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({

        company: placement?.company?._id ||
            placement?.company || "",

        batch: placement?.batch ?? "",
        driveDate: formatDate(placement?.driveDate),
        jobRole: placement?.jobRole || "",
        locations: placement?.locations?.join("\n") || "",

        ctcMin: placement?.ctcMin ?? "",
        ctcMax: placement?.ctcMax ?? "",

        stipendMin: placement?.stipendMin ?? "",
        stipendMax: placement?.stipendMax ?? "",

        numberOfRounds: placement?.numberOfRounds ?? "",
        roundDetails: placement?.roundDetails?.join("\n") || "",

        minimumCGPA: placement?.minimumCGPA ?? "",

        eligibleBranches:
            placement?.eligibleBranches?.join("\n") || "",

        registrationDeadline:
            formatDate(placement?.registrationDeadline),

        jobDescription: placement?.jobDescription || "",
        status: placement?.status || "unknown",

        needsReview: placement?.needsReview ?? false

    });

    const handleChange = e => {

        const { name, value, type, checked } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));

    };

    const handleSubmit = async e => {

        e.preventDefault();
        setError("");

        const payload = {

            ...form,

            batch: Number(form.batch),

            driveDate: form.driveDate || null,

            registrationDeadline:
                form.registrationDeadline || null,

            locations: splitLines(form.locations),

            roundDetails: splitLines(form.roundDetails),

            eligibleBranches:
                splitLines(form.eligibleBranches),

            ctcMin: numberOrNull(form.ctcMin),
            ctcMax: numberOrNull(form.ctcMax),

            stipendMin: numberOrNull(form.stipendMin),
            stipendMax: numberOrNull(form.stipendMax),

            numberOfRounds:
                numberOrNull(form.numberOfRounds),

            minimumCGPA:
                numberOrNull(form.minimumCGPA)

        };

        if (
            payload.ctcMin !== null &&
            payload.ctcMax !== null &&
            payload.ctcMin > payload.ctcMax
        ) {
            setError("Minimum CTC cannot exceed maximum CTC.");
            return;
        }

        if (
            payload.stipendMin !== null &&
            payload.stipendMax !== null &&
            payload.stipendMin > payload.stipendMax
        ) {
            setError("Minimum stipend cannot exceed maximum stipend.");
            return;
        }

        if (!payload.needsReview) {
            payload.reviewNotes = [];
        }

        setLoading(true);

        try {

            if (placement?._id) {

                await api.patch(
                    `/admin/placements/${placement._id}`,
                    payload
                );

            } else {

                await api.post("/admin/placements", payload);

            }

            onSuccess();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to save placement."
            );

        } finally {

            setLoading(false);

        }

    };

    const fields = [

        { name: "jobRole", label: "Job Role", required: true },

        {
            name: "batch",
            label: "Graduation Batch",
            type: "number",
            min: 2000,
            max: 2100,
            required: true
        },

        {
            name: "driveDate",
            label: "Placement Drive Date",
            type: "date"
        },

        {
            name: "registrationDeadline",
            label: "Registration Deadline",
            type: "date"
        },

        {
            name: "ctcMin",
            label: "Minimum CTC (LPA)",
            type: "number",
            min: 0,
            step: "any"
        },

        {
            name: "ctcMax",
            label: "Maximum CTC (LPA)",
            type: "number",
            min: 0,
            step: "any"
        },

        {
            name: "stipendMin",
            label: "Minimum Stipend (₹K/month)",
            type: "number",
            min: 0,
            step: "any"
        },

        {
            name: "stipendMax",
            label: "Maximum Stipend (₹K/month)",
            type: "number",
            min: 0,
            step: "any"
        },

        {
            name: "numberOfRounds",
            label: "Number of Interview Rounds",
            type: "number",
            min: 0
        },

        {
            name: "minimumCGPA",
            label: "Minimum CGPA",
            type: "number",
            min: 0,
            max: 10,
            step: "any"
        }

    ];

    return (

        <section className="admin-section">

            <div className="admin-page-heading">

                <h2>
                    {placement ? "Edit Placement" : "Add Placement"}
                </h2>

                <button
                    className="admin-icon-btn"
                    onClick={onCancel}
                    aria-label="Close form"
                    disabled={loading}
                >
                    <X size={22} />
                </button>

            </div>

            <form onSubmit={handleSubmit}>

                <div className="filter-field">

                    <label htmlFor="placementCompany">Company *</label>

                    <select
                        id="placementCompany"
                        name="company"
                        value={form.company}
                        onChange={handleChange}
                        required
                    >

                        <option value="">Select Company</option>

                        {companies.map(company => (

                            <option
                                key={company._id}
                                value={company._id}
                            >
                                {company.name}
                            </option>

                        ))}

                    </select>

                </div>

                <div className="form-grid admin-fields">

                    {fields.map(field => (

                        <div className="filter-field" key={field.name}>

                            <label htmlFor={`placement-${field.name}`}>
                                {field.label}
                            </label>

                            <input
                                id={`placement-${field.name}`}
                                name={field.name}
                                type={field.type || "text"}
                                value={form[field.name]}
                                onChange={handleChange}
                                min={field.min}
                                max={field.max}
                                step={field.step}
                                required={field.required}
                            />

                        </div>

                    ))}

                    <div className="filter-field">

                        <label>Status</label>

                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                        >
                            <option value="unknown">Unknown</option>
                            <option value="upcoming">Upcoming</option>
                            <option value="ongoing">Ongoing</option>
                            <option value="completed">Completed</option>
                        </select>

                    </div>

                </div>

                {[
                    {
                        name: "locations",
                        label: "Job Locations",
                        placeholder: "Bangalore\nHyderabad"
                    },
                    {
                        name: "eligibleBranches",
                        label: "Eligible Branches",
                        placeholder: "CSE\nAIML\nECE"
                    },
                    {
                        name: "roundDetails",
                        label: "Interview Round Details",
                        placeholder: "Online Assessment\nTechnical Interview\nHR Interview"
                    },
                    {
                        name: "jobDescription",
                        label: "Job Description",
                        placeholder: "Enter job description..."
                    }

                ].map(field => (

                    <div
                        className="filter-field admin-textarea"
                        key={field.name}
                    >

                        <label htmlFor={`placement-${field.name}`}>
                            {field.label}
                        </label>

                        <textarea
                            id={`placement-${field.name}`}
                            name={field.name}
                            value={form[field.name]}
                            onChange={handleChange}
                            placeholder={field.placeholder}
                            rows="4"
                        />

                        {field.name !== "jobDescription" && (
                            <small>Enter one item per line.</small>
                        )}

                    </div>

                ))}

                <label className="anonymous-checkbox">

                    <input
                        type="checkbox"
                        name="needsReview"
                        checked={form.needsReview}
                        onChange={handleChange}
                    />

                    This record requires further review

                </label>

                {error && (
                    <p className="admin-error">{error}</p>
                )}

                <div className="admin-form-actions">

                    <button
                        type="submit"
                        className="primary-btn"
                        disabled={loading}
                    >
                        <Save size={18} />

                        {loading ? "Saving..." : "Save Placement"}

                    </button>

                    <button
                        type="button"
                        className="admin-cancel-btn"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                </div>

            </form>

        </section>

    );
}

export default PlacementForm;