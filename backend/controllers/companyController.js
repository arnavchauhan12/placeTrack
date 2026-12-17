const Company = require("../models/Company");
const PlacementDrive = require("../models/PlacementDrive");
const mongoose = require("mongoose");

const getCompanies = async (req, res) => {
    try {
        const companies = await Company.find()
            .sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: companies.length,
            data: companies
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve companies"
        });
    }
};

const getCompanyById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid company ID"
            });
        }

        const company = await Company.findById(req.params.id);

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }

        const placements = await PlacementDrive.find({
            company: company._id
        })
        .sort({ driveDate: -1 })
        .select("-rawStipendMin -rawStipendMax -reviewNotes -importKey");

        res.status(200).json({
            success: true,
            company,
            placements
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve company"
        });
    }
};

module.exports = {
    getCompanies,
    getCompanyById
};