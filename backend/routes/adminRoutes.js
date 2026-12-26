
const express = require("express");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");
const { simulateBall } = require("../services/matchService");

const router = express.Router();

router.post("/simulate", auth, admin, async (req, res) => {
    try {
        const ball = await simulateBall();

        res.json({
            message: "Ball simulated successfully",
            ball
        });

    } catch (error) {
        console.error("Simulation error:", error.message);

        res.status(500).json({
            message: "Ball simulation failed"
        });
    }
});

module.exports = router;
