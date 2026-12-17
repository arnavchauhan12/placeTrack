const Experience = require("../models/Experience");
const PlacementDrive = require("../models/PlacementDrive");
const mongoose = require("mongoose");

// Submit interview experience

const submitExperience = async (req, res) => {
    try {
        const {
            studentName,
            studentEmail,
            batch,
            branch,
            placementDrive,
            interviewDate,
            roundsAttended,
            difficulty,
            rounds,
            preparationTips,
            result,
            anonymous
        } = req.body;

        if (
            typeof studentName !== "string" ||
            !studentName.trim() ||
            typeof studentEmail !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail) ||
            !Number.isInteger(batch) ||
            !placementDrive
        ) {
            return res.status(400).json({
                message: "Enter valid required fields"
            });
        }

        if (!mongoose.isValidObjectId(placementDrive)) {
            return res.status(400).json({
                message: "Invalid placement ID"
            });
        }

        const placement = await PlacementDrive.findById(
            placementDrive
        );

        if (!placement) {
            return res.status(404).json({
                message: "Placement drive not found"
            });
        }

        if (
            !Array.isArray(rounds) ||
            rounds.length === 0 ||
            rounds.length > 20 ||
            rounds.some(round =>
                !round ||
                typeof round.roundName !== "string" ||
                typeof round.description !== "string" ||
                !round.description.trim()
            )
        ) {
            return res.status(400).json({
                message: "Enter valid interview round details"
            });
        }

        const experience = await Experience.create({
            studentName,
            studentEmail,
            batch,
            branch,
            placementDrive,
            interviewDate,
            roundsAttended,
            difficulty,
            rounds,
            preparationTips,
            result,
            anonymous: anonymous === true,
            approvalStatus: "pending"
        });

        res.status(201).json({
            message: "Experience submitted for admin approval",
            id: experience._id,
            approvalStatus: experience.approvalStatus
        });

    } catch (error) {
        console.error(error);

        res.status(400).json({
            message: "Unable to submit experience"
        });
    }
};

// Get approved experiences

const getExperiences = async (req, res) => {
    try {
        const filter = {
            approvalStatus: "approved"
        };

        if (req.query.placementDrive) {
            if (!mongoose.isValidObjectId(
                req.query.placementDrive
            )) {
                return res.status(400).json({
                    message: "Invalid placement ID"
                });
            }

            filter.placementDrive = req.query.placementDrive;
        }

        const experiences = await Experience.find(filter)
            .select(
                "studentName batch branch placementDrive " +
                "interviewDate roundsAttended difficulty rounds " +
                "preparationTips result anonymous createdAt"
            )
            .populate({
                path: "placementDrive",
                select: "company jobRole batch driveDate",
                populate: {
                    path: "company",
                    select: "name companyType"
                }
            })
            .sort({ createdAt: -1 })
            .lean();

        const publicExperiences = experiences.map(exp => {
            if (exp.anonymous) {
                exp.studentName = "Anonymous";
            }

            return exp;
        });

        res.json({
            count: publicExperiences.length,
            data: publicExperiences
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve experiences"
        });
    }
};

// Admin: Get experiences

const getAdminExperiences = async (req, res) => {
    try {
        const filter = {};

        if (req.query.status) {
            if (!["pending", "approved", "rejected"]
                .includes(req.query.status)) {
                return res.status(400).json({
                    message: "Invalid status"
                });
            }

            filter.approvalStatus = req.query.status;
        }

        const experiences = await Experience.find(filter)
            .select("+studentEmail")
            .populate({
                path: "placementDrive",
                populate: {
                    path: "company"
                }
            })
            .sort({ createdAt: -1 });

        res.json({
            count: experiences.length,
            data: experiences
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve experiences"
        });
    }
};

// Admin: Approve experience

const approveExperience = async (req, res) => {
    try {
        const experience = await Experience.findByIdAndUpdate(
            req.params.id,
            {
                approvalStatus: "approved",
                reviewedBy: req.user._id,
                reviewedAt: new Date(),
                rejectionReason: ""
            },
            { new: true, runValidators: true }
        );

        if (!experience) {
            return res.status(404).json({
                message: "Experience not found"
            });
        }

        res.json({
            message: "Experience approved successfully",
            data: experience
        });

    } catch (error) {
        res.status(400).json({
            message: "Unable to approve experience"
        });
    }
};

// Admin: Reject experience

const rejectExperience = async (req, res) => {
    try {
        const experience = await Experience.findByIdAndUpdate(
            req.params.id,
            {
                approvalStatus: "rejected",
                reviewedBy: req.user._id,
                reviewedAt: new Date(),
                rejectionReason: req.body.reason || ""
            },
            { new: true, runValidators: true }
        );

        if (!experience) {
            return res.status(404).json({
                message: "Experience not found"
            });
        }

        res.json({
            message: "Experience rejected successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Unable to reject experience"
        });
    }
};

module.exports = {
    submitExperience,
    getExperiences,
    getAdminExperiences,
    approveExperience,
    rejectExperience
};