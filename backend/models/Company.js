const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    companyType: {
        type: String,
        default: "Unknown"
    },
    logo: {
        type: String,
        default: ""
    },
    website: {
        type: String,
        default: ""
    }
}, { timestamps: true });

module.exports = mongoose.model("Company", companySchema);