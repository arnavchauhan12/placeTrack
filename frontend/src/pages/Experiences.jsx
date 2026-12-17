import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Search,
    MessageSquare,
    Plus,
    RotateCcw
} from "lucide-react";

import api from "../services/api";
import ExperienceCard from "../components/ExperienceCard";

function Experiences() {

    const [experiences, setExperiences] = useState([]);
    const [search, setSearch] = useState("");
    const [difficulty, setDifficulty] = useState("");
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        api.get("/experiences")
            .then(response => {
                setExperiences(response.data.data);
            })
            .catch(() => {
                setError("Unable to load interview experiences.");
            })
            .finally(() => {
                setLoading(false);
            });

    }, []);

    const filteredExperiences = experiences.filter(experience => {

        const companyName =
            experience.placementDrive?.company?.name || "";

        const jobRole =
            experience.placementDrive?.jobRole || "";

        const searchText =
            `${companyName} ${jobRole}`.toLowerCase();

        const matchesSearch =
            searchText.includes(search.toLowerCase());

        const matchesDifficulty =
            difficulty === "" ||
            experience.difficulty === difficulty;

        const matchesResult =
            result === "" ||
            experience.result === result;

        return (
            matchesSearch &&
            matchesDifficulty &&
            matchesResult
        );

    });

    const resetFilters = () => {
        setSearch("");
        setDifficulty("");
        setResult("");
    };

    return (

        <main className="container">

            <div className="experience-page-heading">

                <div className="page-heading">

                    <h1>Interview Experiences</h1>

                    <p>
                        Learn from your seniors and prepare
                        confidently for your placements.
                    </p>

                </div>

                <Link
                    to="/submit-experience"
                    className="primary-btn"
                >
                    <Plus size={20} />
                    Share Experience
                </Link>

            </div>

            <section className="filter-panel">

                <div className="search-box">

                    <Search size={22} />

                    <input
                        placeholder="Search company or job role..."
                        aria-label="Search company or job role"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                </div>

                <div className="experience-filters">

                    <div className="filter-field">

                        <label htmlFor="difficultyFilter">
                            Difficulty
                        </label>

                        <select
                            id="difficultyFilter"
                            value={difficulty}
                            onChange={e => setDifficulty(e.target.value)}
                        >
                            <option value="">All Difficulties</option>
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                        </select>

                    </div>

                    <div className="filter-field">

                        <label htmlFor="resultFilter">
                            Interview Result
                        </label>

                        <select
                            id="resultFilter"
                            value={result}
                            onChange={e => setResult(e.target.value)}
                        >
                            <option value="">All Results</option>
                            <option value="selected">Selected</option>
                            <option value="rejected">Rejected</option>
                            <option value="waiting">Waiting</option>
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
                    Loading interview experiences...
                </div>

            ) : error ? (

                <div className="empty-state error">
                    {error}
                </div>

            ) : (

                <>

                    <div className="results-heading">

                        <h3>
                            {filteredExperiences.length} Experiences
                        </h3>

                    </div>

                    {filteredExperiences.length === 0 ? (

                        <div className="empty-state">

                            <MessageSquare size={45} />

                            <h2>No interview experiences found</h2>

                            <p>
                                Try changing your filters or
                                share your own experience.
                            </p>

                            <Link
                                to="/submit-experience"
                                className="primary-btn"
                            >
                                Share Your Experience
                            </Link>

                        </div>

                    ) : (

                        <div className="interview-grid">

                            {filteredExperiences.map(experience => (

                                <ExperienceCard
                                    key={experience._id}
                                    experience={experience}
                                />

                            ))}

                        </div>

                    )}

                </>

            )}

        </main>

    );
}

export default Experiences;