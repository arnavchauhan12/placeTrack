import { useState } from "react";
import { Building2, Plus, CheckCircle2 } from "lucide-react";
import api from "../../services/api";

const initialForm = {
    name: "",
    companyType: "",
    website: "",
    logo: ""
};

function AddCompany() {

    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = e => {
        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async e => {

        e.preventDefault();

        setLoading(true);
        setError("");
        setSuccess("");

        try {

            await api.post("/admin/companies", {
                ...form,
                name: form.name.trim(),
                companyType: form.companyType.trim() || "Unknown"
            });

            setSuccess("Company added successfully.");
            setForm(initialForm);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to add company."
            );

        } finally {

            setLoading(false);

        }

    };

    return (

        <div>

            <div className="admin-page-heading">
                <div>
                    <h1>Add Company</h1>
                    <p>Register a new company in PlaceTrack.</p>
                </div>
            </div>

            <section className="admin-section admin-form-container">

                <h2>
                    <Building2 size={24} />
                    Company Information
                </h2>

                <form onSubmit={handleSubmit}>

                    <div className="form-grid">

                        <div className="filter-field">
                            <label>Company Name *</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="e.g. Microsoft"
                                required
                            />
                        </div>

                        <div className="filter-field">
                            <label>Company Type</label>
                            <input
                                name="companyType"
                                value={form.companyType}
                                onChange={handleChange}
                                placeholder="e.g. Product Based"
                            />
                        </div>

                        <div className="filter-field">
                            <label>Official Website</label>
                            <input
                                type="url"
                                name="website"
                                value={form.website}
                                onChange={handleChange}
                                placeholder="https://example.com"
                            />
                        </div>

                        <div className="filter-field">
                            <label>Logo URL</label>
                            <input
                                type="url"
                                name="logo"
                                value={form.logo}
                                onChange={handleChange}
                                placeholder="https://example.com/logo.png"
                            />
                        </div>

                    </div>

                    {error && (
                        <p className="admin-error">{error}</p>
                    )}

                    {success && (
                        <p className="admin-success">
                            <CheckCircle2 size={19} />
                            {success}
                        </p>
                    )}

                    <button
                        className="primary-btn admin-form-submit"
                        disabled={loading}
                    >
                        <Plus size={18} />

                        {loading ? "Adding..." : "Add Company"}

                    </button>

                </form>

            </section>

        </div>

    );
}

export default AddCompany;