const express = require("express");

const {

    getPlacements,

    getPlacementById,

    getBatches

} = require("../controllers/placementController");

const {
    validatePlacementQuery
} = require("../middleware/queryValidation");

const {
    validateId
} = require("../middleware/validationMiddleware");

const router = express.Router();


router.get(
    "/",
    validatePlacementQuery,
    getPlacements
);


router.get(
    "/batches",
    getBatches
);


router.get(
    "/:id",
    validateId,
    getPlacementById
);


module.exports = router;