require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL
            ?.trim().toLowerCase();

        const password = process.env.ADMIN_PASSWORD;

        if (
            !email ||
            !password ||
            password.length < 12 ||
            Buffer.byteLength(password) > 72
        ) {
            throw new Error("Set valid admin credentials");
        }

        const existingAdmin = await User.findOne({
            email
        });

        if (existingAdmin) {
            console.log("Account already exists");
            return;
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        await User.create({
            name: "PlaceTrack Admin",
            email: email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin created successfully");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();