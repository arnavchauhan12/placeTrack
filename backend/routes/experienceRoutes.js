const express = require("express");

const rateLimit = require("express-rate-limit");

const {

    submitExperience,

    getExperiences

} = require("../controllers/experienceController");

const {
    validateExperience
} = require("../middleware/experienceValidation");

const {
    preventSpam
} = require("../middleware/securityMiddleware");

const {
    validateExperienceQuery
} = require("../middleware/queryValidation");

const router = express.Router();


const submissionLimiter = rateLimit({

    windowMs: 60 * 60 * 1000,

    max: 5,

    standardHeaders: true,

    legacyHeaders: false,

    message: {
        message:
            "Too many submissions. Try again after one hour."
    }

});


router.get(
    "/",
    validateExperienceQuery,
    getExperiences
);


router.post(
    "/",
    submissionLimiter,
    preventSpam,
    validateExperience,
    submitExperience
);


module.exports = router;