const Company = require("../models/Company");
const PlacementDrive = require("../models/PlacementDrive");
const Experience = require("../models/Experience");
const mongoose = require("mongoose");

const allowedFields = [
    "company",
    "batch",
    "driveDate",
    "jobRole",
    "locations",
    "ctcMin",
    "ctcMax",
    "stipendMin",
    "stipendMax",
    "numberOfRounds",
    "roundDetails",
    "minimumCGPA",
    "eligibleBranches",
    "registrationDeadline",
    "jobDescription",
    "status",
    "needsReview",
    "reviewNotes"
];

const getAllowedData = (body) => {
    const data = {};

    for (const field of allowedFields) {
        if (Object.hasOwn(body, field)) {
            data[field] = body[field];
        }
    }

    return data;
};

// Add company

const addCompany = async (req, res) => {
    try {
        const { name, companyType, website, logo } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Company name is required"
            });
        }

        const existing = await Company.findOne({
            name: name.trim()
        }).collation({ locale: "en", strength: 2 });

        if (existing) {
            return res.status(409).json({
                message: "Company already exists"
            });
        }

        const company = await Company.create({
            name: name.trim(),
            companyType,
            website,
            logo
        });

        res.status(201).json({
            message: "Company added successfully",
            data: company
        });

    } catch (error) {
        res.status(error.code === 11000 ? 409 : 400).json({
            message: error.message
        });
    }
};

// Add placement drive

const addPlacement = async (req, res) => {
    try {
        const data = getAllowedData(req.body);

        if (!mongoose.isValidObjectId(data.company)) {
            return res.status(400).json({
                message: "Invalid company ID"
            });
        }

        const company = await Company.findById(data.company);

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }

        const placement = new PlacementDrive(data);

        if (
            placement.ctcMin != null &&
            placement.ctcMax != null &&
            placement.ctcMin > placement.ctcMax
        ) {
            return res.status(400).json({
                message: "Minimum CTC cannot exceed maximum CTC"
            });
        }

        await placement.save();

        res.status(201).json({
            message: "Placement added successfully",
            data: placement
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// Update placement

const updatePlacement = async (req, res) => {
    try {
        const data = getAllowedData(req.body);

        const placement = await PlacementDrive.findById(
            req.params.id
        );

        if (!placement) {
            return res.status(404).json({
                message: "Placement not found"
            });
        }

        if (Object.hasOwn(data, "company")) {
            if (
                !mongoose.isValidObjectId(data.company) ||
                !(await Company.exists({ _id: data.company }))
            ) {
                return res.status(400).json({
                    message: "Invalid company"
                });
            }
        }

        placement.set(data);

        if (
            placement.ctcMin != null &&
            placement.ctcMax != null &&
            placement.ctcMin > placement.ctcMax
        ) {
            return res.status(400).json({
                message: "Invalid CTC range"
            });
        }

        await placement.save();

        res.json({
            message: "Placement updated successfully",
            data: placement
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// Delete placement

const deletePlacement = async (req, res) => {
    try {
        const hasExperiences = await Experience.exists({
            placementDrive: req.params.id
        });

        if (hasExperiences) {
            return res.status(409).json({
                message: "Placement has linked interview experiences"
            });
        }

        const placement = await PlacementDrive.findByIdAndDelete(
            req.params.id
        );

        if (!placement) {
            return res.status(404).json({
                message: "Placement not found"
            });
        }

        res.json({
            message: "Placement deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// Get records requiring review

const getReviewRecords = async (req, res) => {
    try {
        const records = await PlacementDrive.find({
            needsReview: true
        }).populate("company");

        res.json({
            count: records.length,
            data: records
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Admin dashboard statistics

const getStats = async (req, res) => {
    try {
        const [
            totalCompanies,
            totalPlacements,
            reviewRecords,
            pendingExperiences,
            approvedExperiences
        ] = await Promise.all([
            Company.countDocuments(),
            PlacementDrive.countDocuments(),
            PlacementDrive.countDocuments({
                needsReview: true
            }),
            Experience.countDocuments({
                approvalStatus: "pending"
            }),
            Experience.countDocuments({
                approvalStatus: "approved"
            })
        ]);

        res.json({
            totalCompanies,
            totalPlacements,
            reviewRecords,
            pendingExperiences,
            approvedExperiences
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    addCompany,
    addPlacement,
    updatePlacement,
    deletePlacement,
    getReviewRecords,
    getStats
};