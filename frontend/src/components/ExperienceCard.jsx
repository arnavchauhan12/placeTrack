import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Building2,
    UserRound,
    CalendarDays,
    ChevronDown,
    ChevronUp,
    Lightbulb
} from "lucide-react";

function ExperienceCard({ experience }) {

    const [expanded, setExpanded] = useState(false);

    const placement = experience.placementDrive;

    return (

        <article className="interview-card">

            <div className="interview-card-header">

                <div className="company-avatar">
                    <Building2 size={25} />
                </div>

                <div>
                    <h3>
                        {placement?.company?.name ||
                            "Unknown Company"}
                    </h3>

                    <p>
                        {placement?.jobRole ||
                            "Role unavailable"}
                    </p>
                </div>

                <span className={`result-tag ${experience.result}`}>
                    {experience.result || "Unknown"}
                </span>

            </div>

            <div className="interview-student">

                <UserRound size={17} />

                {experience.anonymous
                    ? "Anonymous"
                    : experience.studentName}

                {" · "}

                Batch {experience.batch}

                {experience.branch &&
                    ` · ${experience.branch}`}

            </div>

            <div className="interview-meta">

                <div>
                    <span>Difficulty</span>

                    <strong className={`difficulty-${experience.difficulty}`}>
                        {experience.difficulty || "Unknown"}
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
                        {experience.interviewDate
                            ? new Date(
                                experience.interviewDate
                            ).toLocaleDateString("en-IN", {
                                timeZone: "UTC"
                            })
                            : "Not disclosed"}
                    </strong>
                </div>

            </div>

            {expanded && (

                <div className="interview-expanded">

                    <h3>Interview Rounds</h3>

                    {experience.rounds?.map((round, index) => (

                        <div
                            className="experience-round"
                            key={index}
                        >

                            <h4>
                                Round {index + 1}: {round.roundName}
                            </h4>

                            <p>{round.description}</p>

                            {round.questions?.length > 0 && (

                                <div className="interview-questions">

                                    <strong>Questions Asked</strong>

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

                    ))}

                    {experience.preparationTips && (

                        <div className="preparation-tips">

                            <h4>
                                <Lightbulb size={19} />
                                Preparation Tips
                            </h4>

                            <p>{experience.preparationTips}</p>

                        </div>

                    )}

                    {placement?._id && (

                        <Link
                            className="details-link"
                            to={`/placements/${placement._id}`}
                        >
                            View Related Placement
                        </Link>

                    )}

                </div>

            )}

            <button
                className="expand-experience-btn"
                onClick={() => setExpanded(!expanded)}
                aria-expanded={expanded}
            >

                {expanded
                    ? "Show Less"
                    : "Read Full Experience"}

                {expanded
                    ? <ChevronUp size={18} />
                    : <ChevronDown size={18} />}

            </button>

        </article>

    );
}

export default ExperienceCard;