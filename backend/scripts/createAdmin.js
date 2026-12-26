
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

const createAdmin = async () => {
    try {
        await connectDB();

        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password || password.length < 12 ||
            Buffer.byteLength(password) > 72) {
            throw new Error("Valid admin credentials required");
        }

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            console.log("Account already exists with role:", existingAdmin.role);
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name: "Krikbuzz Admin",
            email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin account created successfully");

    } catch (error) {
        console.error("Error:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
