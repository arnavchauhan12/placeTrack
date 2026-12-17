import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Search,
    Building2,
    ArrowRight,
    RotateCcw
} from "lucide-react";

import api from "../services/api";

function Companies() {

    const [companies, setCompanies] = useState([]);
    const [search, setSearch] = useState("");
    const [companyType, setCompanyType] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);

    const recordsPerPage = 15;

    useEffect(() => {

        api.get("/companies")
            .then(response => {
                setCompanies(response.data.data);
            })
            .catch(() => {
                setError("Unable to load companies.");
            })
            .finally(() => {
                setLoading(false);
            });

    }, []);

    const companyTypes = [
        ...new Set(
            companies.map(
                company => company.companyType || "Unknown"
            )
        )
    ].sort();

    const filteredCompanies = companies.filter(company => {

        const matchesSearch = company.name
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesType =
            companyType === "" ||
            (company.companyType || "Unknown") === companyType;

        return matchesSearch && matchesType;
    });

    const totalPages = Math.ceil(
        filteredCompanies.length / recordsPerPage
    );

    const visibleCompanies = filteredCompanies.slice(
        (page - 1) * recordsPerPage,
        page * recordsPerPage
    );

    const resetFilters = () => {
        setSearch("");
        setCompanyType("");
        setPage(1);
    };

    return (

        <main className="container">

            <div className="page-heading">

                <h1>Explore Companies</h1>

                <p>
                    Discover companies and explore their
                    historical placement records.
                </p>

            </div>

            <section className="filter-panel">

                <div className="search-box">

                    <Search size={22} />

                    <input
                        placeholder="Search company name..."
                        aria-label="Search company name"
                        value={search}
                        onChange={e => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />

                </div>

                <div className="company-filter-row">

                    <div className="filter-field">

                        <label htmlFor="companyType">
                            Company Type
                        </label>

                        <select
                            id="companyType"
                            value={companyType}
                            onChange={e => {
                                setCompanyType(e.target.value);
                                setPage(1);
                            }}
                        >

                            <option value="">
                                All Company Types
                            </option>

                            {companyTypes.map(type => (

                                <option key={type} value={type}>
                                    {type}
                                </option>

                            ))}

                        </select>

                    </div>

                    <button
                        className="reset-btn"
                        onClick={resetFilters}
                    >
                        <RotateCcw size={16} />
                        Reset Filters
                    </button>

                </div>

            </section>

            {loading ? (

                <div className="empty-state">
                    Loading companies...
                </div>

            ) : error ? (

                <div className="empty-state error">
                    {error}
                </div>

            ) : (

                <>

                    <div className="results-heading">

                        <h3>
                            {filteredCompanies.length} Companies
                        </h3>

                        <span>
                            Page {totalPages ? page : 0}
                            {" "}of {totalPages}
                        </span>

                    </div>

                    {visibleCompanies.length === 0 ? (

                        <div className="empty-state">

                            <Building2 size={40} />

                            <h2>No companies found</h2>

                            <button
                                className="primary-btn"
                                onClick={resetFilters}
                            >
                                Clear Filters
                            </button>

                        </div>

                    ) : (

                        <div className="companies-grid">

                            {visibleCompanies.map(company => (

                                <Link
                                    key={company._id}
                                    to={`/companies/${company._id}`}
                                    className="company-card"
                                >

                                    <div className="company-avatar-large">

                                        {company.name
                                            .charAt(0)
                                            .toUpperCase()}

                                    </div>

                                    <h3>{company.name}</h3>

                                    <span className="company-type-tag">

                                        {company.companyType ||
                                            "Unknown"}

                                    </span>

                                    <div className="company-card-footer">

                                        View Company

                                        <ArrowRight size={17} />

                                    </div>

                                </Link>

                            ))}

                        </div>

                    )}

                    {totalPages > 1 && (

                        <div className="pagination">

                            <button
                                disabled={page === 1}
                                onClick={() => {
                                    setPage(page - 1);
                                    window.scrollTo(0, 0);
                                }}
                            >
                                Previous
                            </button>

                            <span>
                                {page} / {totalPages}
                            </span>

                            <button
                                disabled={page === totalPages}
                                onClick={() => {
                                    setPage(page + 1);
                                    window.scrollTo(0, 0);
                                }}
                            >
                                Next
                            </button>

                        </div>

                    )}

                </>

            )}

        </main>

    );
}

export default Companies;