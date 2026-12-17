import { useEffect, useState } from "react";

import {
    Search,
    SlidersHorizontal,
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    BriefcaseBusiness,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import api from "../services/api";
import PlacementCard from "../components/PlacementCard";

const PAGE_SIZE = 12;

const initialFilters = {
    search: "",
    batch: "",
    location: "",
    minCTC: "",
    maxCTC: "",
    status: "",
    sort: "date_new"
};

const initialPagination = {
    currentPage: 1,
    totalPages: 0,
    totalRecords: 0,
    limit: PAGE_SIZE,
    hasNextPage: false,
    hasPreviousPage: false
};

function Placements() {

    const [placements, setPlacements] = useState([]);

    const [batches, setBatches] = useState([]);

    const [filters, setFilters] = useState(initialFilters);

    const [page, setPage] = useState(1);

    const [pagination, setPagination] =
        useState(initialPagination);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [batchError, setBatchError] = useState("");

    const [retryCount, setRetryCount] = useState(0);


    // Fetch available batches

    useEffect(() => {

        const controller = new AbortController();

        const fetchBatches = async () => {

            try {

                const response = await api.get(
                    "/placements/batches",
                    {
                        signal: controller.signal
                    }
                );

                setBatches(response.data.data || []);

            } catch (err) {

                if (controller.signal.aborted) return;

                setBatchError(
                    "Unable to load graduation batches."
                );

            }

        };

        fetchBatches();

        return () => controller.abort();

    }, []);


    // Fetch paginated placements

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");

        const fetchPlacements = async () => {

            try {

                const params = {
                    page,
                    limit: PAGE_SIZE
                };

                Object.entries(filters).forEach(
                    ([key, value]) => {

                        if (value.trim() !== "") {

                            params[key] = value.trim();

                        }

                    }
                );

                const response = await api.get(
                    "/placements",
                    {
                        params,
                        signal: controller.signal
                    }
                );

                if (controller.signal.aborted) return;

                const result = response.data;

                const metadata = result.pagination;

                if (!metadata) {

                    throw new Error(
                        "Pagination metadata missing from API"
                    );

                }

                // Handle pages that no longer exist

                if (
                    page > 1 &&
                    page > metadata.totalPages
                ) {

                    setPage(
                        Math.max(1, metadata.totalPages)
                    );

                    return;

                }

                setPlacements(result.data || []);

                setPagination(metadata);

            } catch (err) {

                if (controller.signal.aborted) return;

                setError(
                    err.response?.data?.message ||
                    "Unable to fetch placement records."
                );

                setPlacements([]);

                setPagination(initialPagination);

            } finally {

                if (!controller.signal.aborted) {

                    setLoading(false);

                }

            }

        };

        // Debounce filter changes

        const timer = setTimeout(
            fetchPlacements,
            350
        );

        return () => {

            clearTimeout(timer);

            controller.abort();

        };

    }, [filters, page, retryCount]);


    // Handle filter changes

    const handleFilterChange = (event) => {

        const { name, value } = event.target;

        setLoading(true);

        setFilters(previous => ({
            ...previous,
            [name]: value
        }));

        setPage(1);

    };


    // Reset all filters

    const resetFilters = () => {

        setLoading(true);

        setFilters({ ...initialFilters });

        setPage(1);

    };


    // Change current page

    const changePage = (newPage) => {

        if (
            loading ||
            newPage < 1 ||
            newPage > pagination.totalPages ||
            newPage === page
        ) {

            return;

        }

        setLoading(true);

        setPage(newPage);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    };


    // Generate visible page numbers

    const getPageNumbers = () => {

        const total = pagination.totalPages;

        if (total <= 5) {

            return Array.from(
                { length: total },
                (_, index) => index + 1
            );

        }

        if (page <= 3) {

            return [1, 2, 3, 4, "...", total];

        }

        if (page >= total - 2) {

            return [
                1,
                "...",
                total - 3,
                total - 2,
                total - 1,
                total
            ];

        }

        return [
            1,
            "...",
            page - 1,
            page,
            page + 1,
            "...",
            total
        ];

    };


    const firstRecord =
        pagination.totalRecords === 0
            ? 0
            : (page - 1) * PAGE_SIZE + 1;

    const lastRecord = Math.min(
        page * PAGE_SIZE,
        pagination.totalRecords
    );


    return (

        <main className="container placements-page">

            {/* Page heading */}

            <div className="page-header">

                <h1>Placement Drives</h1>

                <p>
                    Explore placement opportunities,
                    company packages and recruitment details.
                </p>

            </div>


            {/* Filters */}

            <section className="filters-panel">

                <div className="pagination-filter-heading">

                    <h2>
                        <SlidersHorizontal size={20} />
                        Filters
                    </h2>

                    <button
                        type="button"
                        className="reset-filters-btn"
                        onClick={resetFilters}
                    >

                        <RotateCcw size={16} />

                        Reset Filters

                    </button>

                </div>


                <div className="filters-grid">

                    {/* Search */}

                    <div className="filter-field">

                        <label htmlFor="search">
                            Search Company
                        </label>

                        <div className="placement-search-input">

                            <Search size={18} />

                            <input
                                id="search"
                                type="text"
                                name="search"
                                placeholder="Search company..."
                                value={filters.search}
                                onChange={handleFilterChange}
                                maxLength={150}
                            />

                        </div>

                    </div>


                    {/* Batch */}

                    <div className="filter-field">

                        <label htmlFor="batch">
                            Graduation Batch
                        </label>

                        <select
                            id="batch"
                            name="batch"
                            value={filters.batch}
                            onChange={handleFilterChange}
                        >

                            <option value="">
                                All Batches
                            </option>

                            {batches.map(batch => (

                                <option
                                    key={batch}
                                    value={batch}
                                >

                                    {batch}

                                </option>

                            ))}

                        </select>

                        {batchError && (

                            <small className="batch-error">
                                {batchError}
                            </small>

                        )}

                    </div>


                    {/* Location */}

                    <div className="filter-field">

                        <label htmlFor="location">
                            Location
                        </label>

                        <input
                            id="location"
                            type="text"
                            name="location"
                            placeholder="e.g. Bangalore"
                            value={filters.location}
                            onChange={handleFilterChange}
                            maxLength={150}
                        />

                    </div>


                    {/* Minimum CTC */}

                    <div className="filter-field">

                        <label htmlFor="minCTC">
                            Minimum CTC (LPA)
                        </label>

                        <input
                            id="minCTC"
                            type="number"
                            name="minCTC"
                            placeholder="Minimum package"
                            min="0"
                            step="0.1"
                            value={filters.minCTC}
                            onChange={handleFilterChange}
                        />

                    </div>


                    {/* Maximum CTC */}

                    <div className="filter-field">

                        <label htmlFor="maxCTC">
                            Maximum CTC (LPA)
                        </label>

                        <input
                            id="maxCTC"
                            type="number"
                            name="maxCTC"
                            placeholder="Maximum package"
                            min="0"
                            step="0.1"
                            value={filters.maxCTC}
                            onChange={handleFilterChange}
                        />

                    </div>


                    {/* Placement status */}

                    <div className="filter-field">

                        <label htmlFor="status">
                            Drive Status
                        </label>

                        <select
                            id="status"
                            name="status"
                            value={filters.status}
                            onChange={handleFilterChange}
                        >

                            <option value="">
                                All Statuses
                            </option>

                            <option value="upcoming">
                                Upcoming
                            </option>

                            <option value="ongoing">
                                Ongoing
                            </option>

                            <option value="completed">
                                Completed
                            </option>

                            <option value="unknown">
                                Unknown
                            </option>

                        </select>

                    </div>


                    {/* Sorting */}

                    <div className="filter-field">

                        <label htmlFor="sort">
                            Sort By
                        </label>

                        <select
                            id="sort"
                            name="sort"
                            value={filters.sort}
                            onChange={handleFilterChange}
                        >

                            <option value="date_new">
                                Latest Drives
                            </option>

                            <option value="date_old">
                                Oldest Drives
                            </option>

                            <option value="ctc_high">
                                Highest CTC
                            </option>

                            <option value="ctc_low">
                                Lowest CTC
                            </option>

                            <option value="stipend_high">
                                Highest Stipend
                            </option>

                        </select>

                    </div>

                </div>

            </section>


            {/* Results heading */}

            <div
                className="placement-results-heading"
                aria-live="polite"
            >

                <h2>Available Placements</h2>

                {!loading && !error && (

                    <p>

                        Showing {firstRecord}–{lastRecord}
                        {" "}of{" "}
                        <strong>
                            {pagination.totalRecords}
                        </strong>
                        {" "}placements

                    </p>

                )}

            </div>


            {/* Loading state */}

            {loading && (

                <div
                    className="placement-loading-state"
                    role="status"
                >

                    <LoaderCircle
                        size={36}
                        className="placement-spinner"
                    />

                    <h3>Loading placements...</h3>

                    <p>
                        Fetching placement opportunities.
                    </p>

                </div>

            )}


            {/* Error state */}

            {!loading && error && (

                <div
                    className="placement-error-state"
                    role="alert"
                >

                    <AlertCircle size={36} />

                    <h3>Something went wrong</h3>

                    <p>{error}</p>

                    <button
                        className="primary-btn"
                        onClick={() => {

                            setLoading(true);

                            setRetryCount(
                                previous => previous + 1
                            );

                        }}
                    >

                        Try Again

                    </button>

                </div>

            )}


            {/* Empty state */}

            {!loading &&
                !error &&
                placements.length === 0 && (

                <div className="placement-empty-state">

                    <BriefcaseBusiness size={42} />

                    <h3>No placements found</h3>

                    <p>
                        Try changing your search or filters.
                    </p>

                    <button
                        className="primary-btn"
                        onClick={resetFilters}
                    >

                        Reset Filters

                    </button>

                </div>

            )}


            {/* Placement cards */}

            {!loading &&
                !error &&
                placements.length > 0 && (

                <div className="placements-grid">

                    {placements.map(placement => (

                        <PlacementCard
                            key={placement._id}
                            placement={placement}
                        />

                    ))}

                </div>

            )}


            {/* Pagination */}

            {!loading &&
                !error &&
                pagination.totalPages > 1 && (

                <nav
                    className="server-pagination"
                    aria-label="Placement pagination"
                >

                    <button
                        className="pagination-nav-btn"
                        disabled={
                            !pagination.hasPreviousPage
                        }
                        onClick={() => changePage(page - 1)}
                    >

                        <ChevronLeft size={18} />

                        Previous

                    </button>


                    <div className="pagination-numbers">

                        {getPageNumbers().map(
                            (pageNumber, index) => (

                                pageNumber === "..." ? (

                                    <span
                                        className="pagination-dots"
                                        key={`dots-${index}`}
                                    >

                                        ...

                                    </span>

                                ) : (

                                    <button
                                        key={pageNumber}
                                        className={
                                            `pagination-number ${
                                                pageNumber === page
                                                    ? "active"
                                                    : ""
                                            }`
                                        }
                                        aria-current={
                                            pageNumber === page
                                                ? "page"
                                                : undefined
                                        }
                                        aria-label={
                                            `Go to page ${pageNumber}`
                                        }
                                        onClick={() =>
                                            changePage(pageNumber)
                                        }
                                    >

                                        {pageNumber}

                                    </button>

                                )

                            )
                        )}

                    </div>


                    <button
                        className="pagination-nav-btn"
                        disabled={!pagination.hasNextPage}
                        onClick={() => changePage(page + 1)}
                    >

                        Next

                        <ChevronRight size={18} />

                    </button>

                </nav>

            )}


            {/* Page information */}

            {!loading &&
                !error &&
                pagination.totalPages > 0 && (

                <p className="pagination-page-info">

                    Page {page} of {pagination.totalPages}

                </p>

            )}

        </main>

    );

}

export default Placements;