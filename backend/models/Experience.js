const mongoose = require("mongoose");

const experienceSchema = new mongoose.Schema({

    studentName: {
        type: String,
        required: true,
        trim: true
    },

    studentEmail: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        select: false
    },

    batch: {
        type: Number,
        required: true
    },

    branch: {
        type: String
    },

    placementDrive: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PlacementDrive",
        required: true
    },

    interviewDate: {
        type: Date
    },

    roundsAttended: {
        type: Number
    },

    difficulty: {
        type: String,
        enum: ["easy", "medium", "hard"]
    },

    rounds: [

        {
            roundName: {
                type: String
            },

            description: {
                type: String
            },

            questions: {
                type: [String]
            }
        }

    ],

    preparationTips: {
        type: String
    },

    result: {
        type: String,
        enum: [
            "selected",
            "rejected",
            "waiting"
        ]
    },

    anonymous: {
        type: Boolean,
        default: false
    },

    approvalStatus: {
        type: String,
        enum: [
            "pending",
            "approved",
            "rejected"
        ],
        default: "pending"
    },

    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    reviewedAt: {
        type: Date,
        default: null
    },

    rejectionReason: {
        type: String,
        default: ""
    }

}, {
    timestamps: true
});


// Existing index

experienceSchema.index({
    placementDrive: 1,
    approvalStatus: 1
});


// Optimized indexes

experienceSchema.index({
    approvalStatus: 1,
    createdAt: -1
});

experienceSchema.index({
    placementDrive: 1,
    approvalStatus: 1,
    createdAt: -1
});

experienceSchema.index({
    createdAt: -1
});

module.exports = mongoose.model(
    "Experience",
    experienceSchema
);