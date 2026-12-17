const {
    body,
    param,
    validationResult
} = require("express-validator");

const validate = (req, res, next) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {

        return res.status(400).json({
            message: errors.array()[0].msg,
            errors: errors.array().map(error => ({
                field: error.path,
                message: error.msg
            }))
        });

    }

    next();

};

const validateId = [

    param("id")
        .isMongoId()
        .withMessage("Invalid resource ID"),

    validate

];

const validateLogin = [

    body("email")
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage("Invalid email address")
        .toLowerCase(),

    body("password")
        .isString()
        .bail()
        .isLength({ min: 1, max: 72 })
        .withMessage("Invalid password"),

    validate

];

const validateCompany = [

    body("name")
        .isString()
        .bail()
        .trim()
        .isLength({ min: 2, max: 150 })
        .withMessage("Company name must contain 2–150 characters"),

    body("companyType")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 100 }),

    body("website")
        .optional({ values: "falsy" })
        .isURL({
            protocols: ["http", "https"],
            require_protocol: true
        })
        .withMessage("Invalid website URL"),

    body("logo")
        .optional({ values: "falsy" })
        .isURL({
            protocols: ["http", "https"],
            require_protocol: true
        })
        .withMessage("Invalid logo URL"),

    validate

];

module.exports = {
    validate,
    validateId,
    validateLogin,
    validateCompany
};