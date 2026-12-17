const { query } = require("express-validator");

const { validate } = require("./validationMiddleware");


// Reject unsupported or non-string query parameters

const allowQueryParams = (...allowedParams) => {

    return (req, res, next) => {

        for (const key of Object.keys(req.query)) {

            if (!allowedParams.includes(key)) {

                return res.status(400).json({
                    success: false,
                    message: `Unsupported query parameter: ${key}`
                });

            }

            if (typeof req.query[key] !== "string") {

                return res.status(400).json({
                    success: false,
                    message: `Invalid query parameter: ${key}`
                });

            }

        }

        next();

    };

};


// Reusable batch validation

const batchRule = () => {

    return query("batch")

        .optional()

        .isString()

        .bail()

        .matches(/^\d{4}$/)

        .withMessage("Batch must be a four-digit year")

        .bail()

        .isInt({
            min: 2000,
            max: 2100
        })

        .withMessage("Batch must be between 2000 and 2100");

};


// Reusable CTC validation

const ctcRule = field => {

    return query(field)

        .optional()

        .isString()

        .bail()

        .custom(value => {

            if (value === "") return true;

            return (
                /^\d+(\.\d+)?$/.test(value) &&
                Number.isFinite(Number(value)) &&
                Number(value) >= 0 &&
                Number(value) <= 10000
            );

        })

        .withMessage(
            `${field} must be a number between 0 and 10000`
        );

};


// Placement query validation

const validatePlacementQuery = [

    allowQueryParams(
        "page",
        "limit",
        "batch",
        "search",
        "location",
        "companyType",
        "minCTC",
        "maxCTC",
        "status",
        "sort"
    ),

    query("page")

        .optional()

        .matches(/^[1-9]\d*$/)

        .withMessage("Page must be a positive integer")

        .bail()

        .isInt({
            min: 1,
            max: 100000
        })

        .withMessage("Page must be between 1 and 100000"),


    query("limit")

        .optional()

        .matches(/^[1-9]\d*$/)

        .withMessage("Limit must be a positive integer")

        .bail()

        .isInt({
            min: 1,
            max: 100
        })

        .withMessage("Limit must be between 1 and 100"),


    batchRule(),


    query("search")

        .optional()

        .isLength({
            max: 150
        })

        .withMessage(
            "Search cannot exceed 150 characters"
        ),


    query("location")

        .optional()

        .isLength({
            max: 150
        })

        .withMessage(
            "Location cannot exceed 150 characters"
        ),


    query("companyType")

        .optional()

        .isLength({
            max: 100
        })

        .withMessage(
            "Company type cannot exceed 100 characters"
        ),


    ctcRule("minCTC"),

    ctcRule("maxCTC"),


    query("status")

        .optional()

        .isIn([
            "",
            "upcoming",
            "ongoing",
            "completed",
            "unknown"
        ])

        .withMessage("Invalid placement status"),


    query("sort")

        .optional()

        .isIn([
            "date_new",
            "date_old",
            "ctc_high",
            "ctc_low",
            "stipend_high"
        ])

        .withMessage("Invalid sorting option"),


    validate,


    // Validate CTC range

    (req, res, next) => {

        const { minCTC, maxCTC } = req.query;

        if (
            minCTC !== undefined &&
            maxCTC !== undefined &&
            minCTC !== "" &&
            maxCTC !== "" &&
            Number(minCTC) > Number(maxCTC)
        ) {

            return res.status(400).json({
                success: false,
                message:
                    "Minimum CTC cannot exceed maximum CTC"
            });

        }

        next();

    }

];


// Analytics query validation

const validateAnalyticsQuery = [

    allowQueryParams("batch"),

    batchRule(),

    validate

];


// Public experience query validation

const validateExperienceQuery = [

    allowQueryParams("placementDrive"),

    query("placementDrive")

        .optional()

        .isMongoId()

        .withMessage("Invalid placement drive ID"),

    validate

];


// Admin experience query validation

const validateAdminExperienceQuery = [

    allowQueryParams("status"),

    query("status")

        .optional()

        .isIn([
            "",
            "pending",
            "approved",
            "rejected"
        ])

        .withMessage("Invalid experience approval status"),

    validate

];


module.exports = {

    validatePlacementQuery,

    validateAnalyticsQuery,

    validateExperienceQuery,

    validateAdminExperienceQuery

};