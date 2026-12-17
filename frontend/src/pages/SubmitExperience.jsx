import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
    Plus,
    Trash2,
    CheckCircle2,
    ShieldCheck,
    Send
} from "lucide-react";

import api from "../services/api";

const initialForm = {
    studentName: "",
    studentEmail: "",
    batch: "",
    branch: "",
    placementDrive: "",
    interviewDate: "",
    difficulty: "medium",
    result: "waiting",
    preparationTips: "",
    anonymous: false
};

const emptyRound = {
    roundName: "",
    description: "",
    questions: ""
};

function SubmitExperience() {

    const [searchParams] = useSearchParams();

    const placementId = searchParams.get("placement");

    const [form, setForm] = useState({
        ...initialForm
    });

    const [placements, setPlacements] = useState([]);

    const [rounds, setRounds] = useState([
        { ...emptyRound }
    ]);

    const [website, setWebsite] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");

        api.get("/placements", {
            signal: controller.signal
        })
            .then(response => {

                const data = response.data.data;

                data.sort((a, b) =>
                    (a.company?.name || "").localeCompare(
                        b.company?.name || ""
                    )
                );

                setPlacements(data);

                if (placementId) {

                    const placement = data.find(
                        item => item._id === placementId
                    );

                    if (placement) {
                        setForm(previous => ({
                            ...previous,
                            placementDrive: placement._id,
                            batch: placement.batch
                        }));
                    }

                }

            })
            .catch(error => {
                if (error.code !== "ERR_CANCELED") {
                    setError("Unable to load placements.");
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [placementId]);

    const handleChange = event => {

        const {
            name,
            value,
            type,
            checked
        } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: type === "checkbox"
                ? checked
                : value
        }));

    };

    const handlePlacementChange = event => {

        const id = event.target.value;

        const placement = placements.find(
            item => item._id === id
        );

        setForm(previous => ({
            ...previous,
            placementDrive: id,
            batch: placement ? placement.batch : ""
        }));

    };

    const updateRound = (index, field, value) => {

        setRounds(previous =>
            previous.map((round, i) =>
                i === index
                    ? { ...round, [field]: value }
                    : round
            )
        );

    };

    const addRound = () => {

        if (rounds.length >= 20) return;

        setRounds(previous => [
            ...previous,
            { ...emptyRound }
        ]);

    };

    const removeRound = index => {

        if (rounds.length === 1) return;

        setRounds(previous =>
            previous.filter((round, i) => i !== index)
        );

    };

    const handleSubmit = async event => {

        event.preventDefault();

        setError("");

        if (
            !form.studentName.trim() ||
            !form.studentEmail.trim() ||
            !form.placementDrive ||
            !form.batch
        ) {
            setError("Please fill all required fields.");
            return;
        }

        if (
            rounds.some(round =>
                !round.roundName.trim() ||
                !round.description.trim()
            )
        ) {
            setError("Please complete all interview rounds.");
            return;
        }

        const payload = {
            ...form,

            studentName: form.studentName.trim(),

            studentEmail: form.studentEmail
                .trim()
                .toLowerCase(),

            batch: Number(form.batch),

            interviewDate: form.interviewDate || null,

            roundsAttended: rounds.length,

            website,

            rounds: rounds.map(round => ({
                roundName: round.roundName.trim(),

                description: round.description.trim(),

                questions: round.questions
                    .split("\n")
                    .map(question => question.trim())
                    .filter(Boolean)
            }))
        };

        setSubmitting(true);

        try {

            await api.post("/experiences", payload);

            setSuccess(true);

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to submit experience."
            );

        } finally {

            setSubmitting(false);

        }

    };

    if (success) {

        return (

            <main className="container">

                <div className="submission-success">

                    <CheckCircle2
                        size={65}
                        color="#16a34a"
                    />

                    <h1>Experience Submitted!</h1>

                    <p>
                        Your interview experience has been
                        submitted for admin approval.
                    </p>

                    <p>
                        It will appear publicly after
                        the administrator approves it.
                    </p>

                    <Link
                        to="/experiences"
                        className="primary-btn"
                    >
                        Browse Experiences
                    </Link>

                </div>

            </main>

        );

    }

    return (

        <main className="container">

            <div className="page-heading">

                <h1>Share Interview Experience</h1>

                <p>
                    Help other students prepare for their
                    upcoming placement interviews.
                </p>

            </div>

            <form
                className="experience-submit-form"
                onSubmit={handleSubmit}
            >

                {/* Honeypot spam protection */}

                <div
                    className="honeypot-field"
                    aria-hidden="true"
                >

                    <label htmlFor="website-field">
                        Leave this field empty
                    </label>

                    <input
                        id="website-field"
                        type="text"
                        name="website"
                        value={website}
                        onChange={e =>
                            setWebsite(e.target.value)
                        }
                        tabIndex={-1}
                        autoComplete="off"
                    />

                </div>

                {/* Student information */}

                <section className="details-section">

                    <h2>Student Information</h2>

                    <div className="form-grid">

                        <div className="filter-field">

                            <label>Full Name *</label>

                            <input
                                name="studentName"
                                value={form.studentName}
                                onChange={handleChange}
                                maxLength={100}
                                required
                            />

                        </div>

                        <div className="filter-field">

                            <label>Email Address *</label>

                            <input
                                type="email"
                                name="studentEmail"
                                value={form.studentEmail}
                                onChange={handleChange}
                                maxLength={254}
                                required
                            />

                        </div>

                        <div className="filter-field">

                            <label>Graduation Batch *</label>

                            <input
                                type="number"
                                name="batch"
                                value={form.batch}
                                onChange={handleChange}
                                min={2000}
                                max={2100}
                                required
                            />

                        </div>

                        <div className="filter-field">

                            <label>Branch</label>

                            <input
                                name="branch"
                                value={form.branch}
                                onChange={handleChange}
                                placeholder="CSE, AIML, ECE..."
                                maxLength={100}
                            />

                        </div>

                    </div>

                </section>

                {/* Placement information */}

                <section className="details-section">

                    <h2>Placement Information</h2>

                    <div className="form-grid">

                        <div className="filter-field">

                            <label>Company and Job Role *</label>

                            <select
                                name="placementDrive"
                                value={form.placementDrive}
                                onChange={handlePlacementChange}
                                disabled={loading}
                                required
                            >

                                <option value="">
                                    {loading
                                        ? "Loading placements..."
                                        : "Select placement"}
                                </option>

                                {placements.map(item => (

                                    <option
                                        key={item._id}
                                        value={item._id}
                                    >

                                        {item.company?.name}
                                        {" — "}
                                        {item.jobRole}
                                        {" — "}
                                        Batch {item.batch}

                                    </option>

                                ))}

                            </select>

                        </div>

                        <div className="filter-field">

                            <label>Interview Date</label>

                            <input
                                type="date"
                                name="interviewDate"
                                value={form.interviewDate}
                                onChange={handleChange}
                            />

                        </div>

                        <div className="filter-field">

                            <label>Difficulty *</label>

                            <select
                                name="difficulty"
                                value={form.difficulty}
                                onChange={handleChange}
                                required
                            >

                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>

                            </select>

                        </div>

                        <div className="filter-field">

                            <label>Interview Result *</label>

                            <select
                                name="result"
                                value={form.result}
                                onChange={handleChange}
                                required
                            >

                                <option value="selected">
                                    Selected
                                </option>

                                <option value="rejected">
                                    Rejected
                                </option>

                                <option value="waiting">
                                    Waiting for Result
                                </option>

                            </select>

                        </div>

                    </div>

                </section>

                {/* Interview rounds */}

                <section className="details-section">

                    <div className="experience-heading">

                        <h2>Interview Rounds</h2>

                        <button
                            type="button"
                            className="primary-btn"
                            onClick={addRound}
                            disabled={rounds.length >= 20}
                        >

                            <Plus size={18} />
                            Add Round

                        </button>

                    </div>

                    {rounds.map((round, index) => (

                        <div
                            className="experience-round"
                            key={index}
                        >

                            <div className="experience-heading">

                                <h3>Round {index + 1}</h3>

                                {rounds.length > 1 && (

                                    <button
                                        type="button"
                                        className="delete-btn"
                                        aria-label="Remove round"
                                        onClick={() =>
                                            removeRound(index)
                                        }
                                    >

                                        <Trash2 size={18} />

                                    </button>

                                )}

                            </div>

                            <div className="filter-field">

                                <label>Round Name *</label>

                                <input
                                    value={round.roundName}
                                    onChange={e =>
                                        updateRound(
                                            index,
                                            "roundName",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Technical Interview"
                                    maxLength={150}
                                    required
                                />

                            </div>

                            <div className="filter-field">

                                <label>Description *</label>

                                <textarea
                                    rows={5}
                                    value={round.description}
                                    onChange={e =>
                                        updateRound(
                                            index,
                                            "description",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Describe your interview round..."
                                    maxLength={5000}
                                    required
                                />

                            </div>

                            <div className="filter-field">

                                <label>Questions Asked</label>

                                <textarea
                                    rows={5}
                                    value={round.questions}
                                    onChange={e =>
                                        updateRound(
                                            index,
                                            "questions",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Enter one question per line"
                                    maxLength={30000}
                                />

                            </div>

                        </div>

                    ))}

                </section>

                {/* Preparation tips */}

                <section className="details-section">

                    <h2>Preparation Tips</h2>

                    <div className="filter-field">

                        <textarea
                            name="preparationTips"
                            value={form.preparationTips}
                            onChange={handleChange}
                            rows={6}
                            maxLength={5000}
                            placeholder="Share preparation advice for other students..."
                        />

                    </div>

                </section>

                {/* Privacy */}

                <section className="details-section">

                    <h2>Privacy Preferences</h2>

                    <label className="anonymous-checkbox">

                        <input
                            type="checkbox"
                            name="anonymous"
                            checked={form.anonymous}
                            onChange={handleChange}
                        />

                        Submit anonymously

                    </label>

                    <div className="submission-privacy-note">

                        <ShieldCheck size={22} />

                        <p>
                            Your email address is only available
                            to the administrator. If you select
                            anonymous submission, your name will
                            also be hidden from public view.
                            Avoid including identifying information
                            in your interview descriptions.
                        </p>

                    </div>

                </section>

                {error && (

                    <p
                        className="admin-error"
                        role="alert"
                    >
                        {error}
                    </p>

                )}

                <button
                    type="submit"
                    className="primary-btn submit-experience-btn"
                    disabled={submitting || loading}
                >

                    <Send size={18} />

                    {submitting
                        ? "Submitting..."
                        : "Submit Experience"}

                </button>

            </form>

        </main>

    );

}

export default SubmitExperience;