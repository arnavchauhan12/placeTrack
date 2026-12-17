const express = require("express");

const {
    getAnalytics
} = require("../controllers/analyticsController");

const {
    validateAnalyticsQuery
} = require("../middleware/queryValidation");

const router = express.Router();


router.get(
    "/",
    validateAnalyticsQuery,
    getAnalytics
);


module.exports = router;