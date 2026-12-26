
require("dotenv").config();
const aiRoutes = require("./routes/aiRoutes");
const express = require("express");
const cors = require("cors");
const http = require("http");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const adminRoutes = require("./routes/adminRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const auth = require("./middleware/auth");
const admin = require("./middleware/admin");

const { initializeMatch } = require("./services/matchService");
const { startSimulator } = require("./services/simulator");
const { initializeWebSocket } = require("./services/websocket");
const chatRoutes = require("./routes/chatRoutes");
const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/predictions", predictionRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/ai", aiRoutes);
const PORT = process.env.PORT || 5000;

// Health check API
app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

// Protected user API
app.get("/api/auth/me", auth, (req, res) => {
    res.json({
        message: "Authentication successful",
        user: req.user
    });
});

// Protected admin API
app.get("/api/admin/check", auth, admin, (req, res) => {
    res.json({
        message: "Admin access granted"
    });
});

// Start server
const startServer = async () => {
    try {
        await connectDB();

        await initializeMatch();
        console.log("Demo match initialized successfully");

        initializeWebSocket(server);

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            startSimulator();
        });

    } catch (error) {
        console.error("Startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
