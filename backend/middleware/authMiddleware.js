const jwt = require("jsonwebtoken");
const User = require("../models/User");

const adminOnly = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                message: "Admin login required"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const admin = await User.findById(decoded.id)
            .select("-password");

        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        req.user = admin;

        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired session"
        });
    }
};

module.exports = { adminOnly };