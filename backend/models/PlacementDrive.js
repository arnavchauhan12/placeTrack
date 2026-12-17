const mongoose = require("mongoose");

const placementDriveSchema = new mongoose.Schema({

    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Company",
        required: true
    },

    batch: {
        type: Number,
        required: true
    },

    driveDate: {
        type: Date,
        default: null
    },

    jobRole: {
        type: String,
        trim: true,
        default: "Not available"
    },

    locations: {
        type: [String],
        default: []
    },

    ctcMin: {
        type: Number,
        default: null,
        min: 0
    },

    ctcMax: {
        type: Number,
        default: null,
        min: 0
    },

    stipendMin: {
        type: Number,
        default: null,
        min: 0
    },

    stipendMax: {
        type: Number,
        default: null,
        min: 0
    },

    numberOfRounds: {
        type: Number,
        default: null,
        min: 0
    },

    roundDetails: {
        type: [String],
        default: []
    },

    minimumCGPA: {
        type: Number,
        default: null,
        min: 0,
        max: 10
    },

    eligibleBranches: {
        type: [String],
        default: []
    },

    registrationDeadline: {
        type: Date,
        default: null
    },

    jobDescription: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: [
            "upcoming",
            "ongoing",
            "completed",
            "unknown"
        ],
        default: "unknown"
    },

    importKey: {
        type: String,
        unique: true,
        sparse: true
    },

    source: {
        type: String,
        default: "manual"
    },

    rawStipendMin: {
        type: Number,
        default: null
    },

    rawStipendMax: {
        type: Number,
        default: null
    },

    needsReview: {
        type: Boolean,
        default: false
    },

    reviewNotes: {
        type: [String],
        default: []
    }

}, {
    timestamps: true
});


// Validate salary ranges

placementDriveSchema.pre("validate", function () {

    if (
        this.ctcMin != null &&
        this.ctcMax != null &&
        this.ctcMin > this.ctcMax
    ) {

        this.invalidate(
            "ctcMin",
            "Minimum CTC cannot exceed maximum CTC"
        );

    }

    if (
        this.stipendMin != null &&
        this.stipendMax != null &&
        this.stipendMin > this.stipendMax
    ) {

        this.invalidate(
            "stipendMin",
            "Minimum stipend cannot exceed maximum stipend"
        );

    }

});


// Existing indexes

placementDriveSchema.index({
    batch: 1,
    driveDate: -1
});

placementDriveSchema.index({
    batch: 1,
    ctcMax: -1
});

placementDriveSchema.index({
    locations: 1
});


// Optimized indexes

placementDriveSchema.index({
    company: 1,
    driveDate: -1
});

placementDriveSchema.index({
    driveDate: -1
});

placementDriveSchema.index({
    ctcMax: -1
});

placementDriveSchema.index({
    stipendMax: -1
});

placementDriveSchema.index({
    status: 1,
    driveDate: -1
});

placementDriveSchema.index({
    needsReview: 1
});

// ========================================
// Compound indexes for stable pagination
// ========================================

// Latest and oldest placement drives

placementDriveSchema.index({
    driveDate: -1,
    _id: -1
});


// Batch-wise placement pagination

placementDriveSchema.index({
    batch: 1,
    driveDate: -1,
    _id: -1
});


// Highest and lowest CTC

placementDriveSchema.index({
    ctcMax: -1,
    _id: -1
});


// Batch-wise CTC sorting

placementDriveSchema.index({
    batch: 1,
    ctcMax: -1,
    _id: -1
});


// Highest stipend sorting

placementDriveSchema.index({
    stipendMax: -1,
    _id: -1
});


// Status-wise placement pagination

placementDriveSchema.index({
    status: 1,
    driveDate: -1,
    _id: -1
});

module.exports = mongoose.model(
    "PlacementDrive",
    placementDriveSchema
);