const express = require("express");
const rateLimit = require("express-rate-limit");

const {
    login,
    getMe,
    logout
} = require("../controllers/authController");

const {
    adminOnly
} = require("../middleware/authMiddleware");

const {
    validateLogin
} = require("../middleware/validationMiddleware");

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,

    message: {
        message: "Too many login attempts. Try again later."
    }
});

router.post(
    "/login",
    loginLimiter,
    validateLogin,
    login
);

router.get(
    "/me",
    adminOnly,
    getMe
);

router.post(
    "/logout",
    logout
);

module.exports = router;