const express = require("express");

const {
    adminOnly
} = require("../middleware/authMiddleware");

const {

    addCompany,

    addPlacement,

    updatePlacement,

    deletePlacement,

    getReviewRecords,

    getStats

} = require("../controllers/adminController");

const {

    getAdminExperiences,

    approveExperience,

    rejectExperience

} = require("../controllers/experienceController");

const {

    validateId,

    validateCompany

} = require("../middleware/validationMiddleware");

const {

    validateNewPlacement,

    validateUpdatePlacement

} = require("../middleware/placementValidation");

const {
    validateRejection
} = require("../middleware/experienceValidation");

const {
    validateAdminExperienceQuery
} = require("../middleware/queryValidation");

const router = express.Router();


// Protect all admin routes

router.use(adminOnly);


// Dashboard statistics

router.get(
    "/stats",
    getStats
);


// Company management

router.post(
    "/companies",
    validateCompany,
    addCompany
);


// Placement review records

router.get(
    "/placements/review",
    getReviewRecords
);


// Add placement

router.post(
    "/placements",
    validateNewPlacement,
    addPlacement
);


// Update placement

router.patch(
    "/placements/:id",
    validateId,
    validateUpdatePlacement,
    updatePlacement
);


// Delete placement

router.delete(
    "/placements/:id",
    validateId,
    deletePlacement
);


// Get interview experiences

router.get(
    "/experiences",
    validateAdminExperienceQuery,
    getAdminExperiences
);


// Approve experience

router.patch(
    "/experiences/:id/approve",
    validateId,
    approveExperience
);


// Reject experience

router.patch(
    "/experiences/:id/reject",
    validateId,
    validateRejection,
    rejectExperience
);


module.exports = router;