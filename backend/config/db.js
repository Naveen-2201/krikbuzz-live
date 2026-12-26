
const mongoose = require("mongoose");
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () => {
    const username = encodeURIComponent(process.env.DB_USER);
    const password = encodeURIComponent(process.env.DB_PASSWORD);
    const host = process.env.DB_HOST;

    const uri = `mongodb+srv://${username}:${password}@${host}/krikbuzz?retryWrites=true&w=majority`;

    await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000
    });

    console.log("MongoDB connected successfully");
};

module.exports = connectDB;
