require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const connectDB = require("./config/db");

const {
    apiLimiter,
    protectAdminOrigin
} = require("./middleware/securityMiddleware");

const placementRoutes = require("./routes/placementRoutes");
const companyRoutes = require("./routes/companyRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const experienceRoutes = require("./routes/experienceRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();


// Validate environment variables

const requiredVariables = [
    "MONGO_URI",
    "JWT_SECRET",
    "CLIENT_URL"
];

for (const variable of requiredVariables) {

    if (!process.env[variable]) {

        console.error(
            `Missing environment variable: ${variable}`
        );

        process.exit(1);

    }

}


// Production proxy configuration

if (process.env.NODE_ENV === "production") {

    app.set("trust proxy", 1);

}


// Security middleware

app.disable("x-powered-by");

app.use(helmet());

app.use(cors({

    origin: process.env.CLIENT_URL,

    credentials: true,

    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ]

}));

app.use(express.json({
    limit: "100kb"
}));

app.use(cookieParser());


// Rate limiting

app.use("/api", apiLimiter);


// Origin protection

app.use("/api/admin", protectAdminOrigin);

app.use("/api/auth", protectAdminOrigin);


// Health check

app.get("/", (req, res) => {

    res.status(200).json({

        message: "PlaceTrack API is running",

        environment:
            process.env.NODE_ENV || "development"

    });

});


// API routes

app.use("/api/placements", placementRoutes);

app.use("/api/companies", companyRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/experiences", experienceRoutes);

app.use("/api/analytics", analyticsRoutes);


// Handle unknown endpoints

app.use((req, res) => {

    res.status(404).json({

        message: "API endpoint not found"

    });

});


// Global error handler

app.use((err, req, res, next) => {

    if (res.headersSent) {

        return next(err);

    }

    console.error(
        err.name,
        err.code || ""
    );

    if (err.type === "entity.too.large") {

        return res.status(413).json({

            message: "Request body is too large"

        });

    }

    if (err.type === "entity.parse.failed") {

        return res.status(400).json({

            message: "Invalid JSON request"

        });

    }

    if (err.name === "ValidationError") {

        return res.status(400).json({

            message: "Invalid input data"

        });

    }

    if (err.name === "CastError") {

        return res.status(400).json({

            message: "Invalid resource ID"

        });

    }

    if (err.code === 11000) {

        return res.status(409).json({

            message: "Record already exists"

        });

    }

    res.status(500).json({

        message: "Internal server error"

    });

});


// Start server

const PORT = process.env.PORT || 5000;

connectDB()

    .then(() => {

        app.listen(PORT, "0.0.0.0", () => {

            console.log(
                `PlaceTrack server running on port ${PORT}`
            );

            console.log(
                `Environment: ${
                    process.env.NODE_ENV || "development"
                }`
            );

        });

    })

    .catch(error => {

        console.error("Unable to start server");

        process.exit(1);

    });