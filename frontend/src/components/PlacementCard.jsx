import { Link } from "react-router-dom";
import {
  MapPin,
  CalendarDays,
  IndianRupee,
  ArrowRight,
  BriefcaseBusiness,
} from "lucide-react";

function PlacementCard({ placement }) {
  const formatRange = (min, max, unit) => {
    if (min == null && max == null) {
      return "Not disclosed";
    }

    if (min == null) {
      return `Up to ${max} ${unit}`;
    }

    if (max == null) {
      return `From ${min} ${unit}`;
    }

    if (min === max) {
      return `${max} ${unit}`;
    }

    return `${min} - ${max} ${unit}`;
  };

  const companyName = placement.company?.name || "Unknown Company";

  return (
    <div className="placement-card">
      <div className="placement-card-header">
        <div className="company-avatar">
          {companyName.charAt(0).toUpperCase()}
        </div>

        <div>
          <h3>{companyName}</h3>

          <p>{placement.company?.companyType || "Unknown"}</p>
        </div>
      </div>

      <div className="placement-role">
        <BriefcaseBusiness size={17} />
        {placement.jobRole}
      </div>

      <div className="placement-package">
        <span>Offered CTC</span>

        <h2>{formatRange(placement.ctcMin, placement.ctcMax, "LPA")}</h2>
      </div>

      <div className="placement-info">
        <p>
          <MapPin size={17} />
          {placement.locations?.join(", ") || "Not disclosed"}
        </p>

        <p>
          <CalendarDays size={17} />

          {placement.driveDate
            ? new Date(placement.driveDate).toLocaleDateString("en-IN", {
                timeZone: "UTC",
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "Date unavailable"}
        </p>

        <p>
          <IndianRupee size={17} />
          Stipend:{" "}
          {formatRange(placement.stipendMin, placement.stipendMax, "K/month")}
        </p>
      </div>

      <div className="placement-card-footer">
        <span className="batch-tag">Batch {placement.batch}</span>

        <Link
          to={`/placements/${placement._id}`}
          className="details-link"
          onClick={() => {
            console.log("Clicked placement:", placement._id);
          }}
        >
          View Details
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

export default PlacementCard;
