const { body } = require("express-validator");
const { validate } = require("./validationMiddleware");

const validateExperience = [

    body("studentName")
        .isString()
        .bail()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage("Invalid student name"),

    body("studentEmail")
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage("Invalid email address")
        .toLowerCase(),

    body("batch")
        .isInt({ min: 2000, max: 2100 })
        .withMessage("Invalid graduation batch")
        .toInt(),

    body("branch")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 100 }),

    body("placementDrive")
        .isMongoId()
        .withMessage("Invalid placement ID"),

    body("interviewDate")
        .optional({ nullable: true })
        .isISO8601()
        .withMessage("Invalid interview date"),

    body("difficulty")
        .isIn(["easy", "medium", "hard"])
        .withMessage("Invalid difficulty level"),

    body("result")
        .isIn(["selected", "rejected", "waiting"])
        .withMessage("Invalid interview result"),

    body("roundsAttended")
        .isInt({ min: 1, max: 20 })
        .toInt(),

    body("rounds")
        .isArray({ min: 1, max: 20 })
        .withMessage("Provide between 1 and 20 interview rounds"),

    body("rounds.*.roundName")
        .isString()
        .bail()
        .trim()
        .isLength({ min: 1, max: 150 }),

    body("rounds.*.description")
        .isString()
        .bail()
        .trim()
        .isLength({ min: 1, max: 5000 }),

    body("rounds.*.questions")
        .optional()
        .isArray({ max: 30 }),

    body("rounds.*.questions.*")
        .isString()
        .bail()
        .trim()
        .isLength({ min: 1, max: 1000 }),

    body("preparationTips")
        .optional()
        .isString()
        .bail()
        .isLength({ max: 5000 }),

    body("anonymous")
        .optional()
        .isBoolean()
        .toBoolean(),

    body("roundsAttended")
        .custom((value, { req }) => {

            if (
                Array.isArray(req.body.rounds) &&
                Number(value) !== req.body.rounds.length
            ) {
                throw new Error("Interview round count does not match");
            }

            return true;

        }),

    validate

];

const validateRejection = [

    body("reason")
        .isString()
        .bail()
        .trim()
        .isLength({ min: 1, max: 1000 })
        .withMessage("A valid rejection reason is required"),

    validate

];

module.exports = {
    validateExperience,
    validateRejection
};