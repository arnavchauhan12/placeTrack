const rateLimit = require("express-rate-limit");

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        message: "Too many requests. Please try again later."
    }
});

const protectAdminOrigin = (req, res, next) => {
    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (safeMethods.includes(req.method)) {
        return next();
    }

    const origin = req.get("Origin");

    if (!origin || origin !== process.env.CLIENT_URL) {
        return res.status(403).json({
            message: "Request origin not allowed"
        });
    }

    next();
};

const preventSpam = (req, res, next) => {
    if (
        req.body?.website !== undefined &&
        req.body.website !== ""
    ) {
        return res.status(400).json({
            message: "Invalid submission"
        });
    }

    next();
};

module.exports = {
    apiLimiter,
    protectAdminOrigin,
    preventSpam
};