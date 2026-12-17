const { body } = require("express-validator");
const { validate } = require("./validationMiddleware");

const placementRules = (isUpdate = false) => [

    body("company")
        .optional({ values: isUpdate ? "undefined" : "null" })
        .isMongoId()
        .withMessage("Invalid company ID"),

    body("batch")
        .optional(isUpdate)
        .isInt({ min: 2000, max: 2100 })
        .withMessage("Invalid graduation batch")
        .toInt(),

    body("jobRole")
        .optional(isUpdate)
        .isString()
        .bail()
        .trim()
        .isLength({ min: 1, max: 200 })
        .withMessage("Invalid job role"),

    body("ctcMin")
        .optional({ nullable: true })
        .isFloat({ min: 0, max: 10000 })
        .withMessage("Invalid minimum CTC")
        .toFloat(),

    body("ctcMax")
        .optional({ nullable: true })
        .isFloat({ min: 0, max: 10000 })
        .withMessage("Invalid maximum CTC")
        .toFloat(),

    body("stipendMin")
        .optional({ nullable: true })
        .isFloat({ min: 0, max: 10000 })
        .withMessage("Invalid minimum stipend")
        .toFloat(),

    body("stipendMax")
        .optional({ nullable: true })
        .isFloat({ min: 0, max: 10000 })
        .withMessage("Invalid maximum stipend")
        .toFloat(),

    body("minimumCGPA")
        .optional({ nullable: true })
        .isFloat({ min: 0, max: 10 })
        .withMessage("CGPA must be between 0 and 10")
        .toFloat(),

    body("numberOfRounds")
        .optional({ nullable: true })
        .isInt({ min: 0, max: 30 })
        .withMessage("Invalid number of rounds")
        .toInt(),

    body("locations")
        .optional()
        .isArray({ max: 50 }),

    body("locations.*")
        .isString()
        .bail()
        .trim()
        .isLength({ min: 1, max: 300 }),

    body("eligibleBranches")
        .optional()
        .isArray({ max: 50 }),

    body("eligibleBranches.*")
        .isString()
        .bail()
        .trim()
        .isLength({ min: 1, max: 100 }),

    body("roundDetails")
        .optional()
        .isArray({ max: 30 }),

    body("roundDetails.*")
        .isString()
        .bail()
        .isLength({ max: 3000 }),

    body("jobDescription")
        .optional()
        .isString()
        .bail()
        .isLength({ max: 15000 }),

    body("driveDate")
        .optional({ nullable: true })
        .isISO8601()
        .withMessage("Invalid drive date"),

    body("registrationDeadline")
        .optional({ nullable: true })
        .isISO8601()
        .withMessage("Invalid registration deadline"),

    body("status")
        .optional()
        .isIn([
            "upcoming",
            "ongoing",
            "completed",
            "unknown"
        ])
        .withMessage("Invalid placement status"),

    body("needsReview")
        .optional()
        .isBoolean()
        .toBoolean(),

    body("reviewNotes")
        .optional()
        .isArray({ max: 30 }),

    body("reviewNotes.*")
        .isString()
        .bail()
        .isLength({ max: 1000 }),

    validate

];

module.exports = {
    validateNewPlacement: placementRules(false),
    validateUpdatePlacement: placementRules(true)
};