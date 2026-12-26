
const express = require("express");
const Prediction = require("../models/Prediction");
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const auth = require("../middleware/auth");
const { runMatchTask } = require("../services/matchService");

const router = express.Router();

const getNextOver = async (match) => {

    const currentOver = Math.floor(match.legalBalls / 6);

    const overStarted =
        match.legalBalls % 6 !== 0 ||
        !!(await Ball.exists({
            matchId: match.matchId,
            matchNumber: match.matchNumber,
            innings: match.innings,
            over: currentOver
        }));

    return overStarted ? currentOver + 1 : currentOver;
};

// Get the current prediction window
router.get("/window", auth, async (req, res) => {

    try {

        return await runMatchTask(async () => {

            const match = await Match.findOne({
                matchId: "demo"
            });

            if (!match) {
                return res.status(404).json({
                    message: "Match not found"
                });
            }

            const over = await getNextOver(match);

            const open =
                match.status === "live" &&
                match.wickets < 10 &&
                over < match.totalOvers;

            const existing = await Prediction.findOne({
                userId: req.user._id,
                matchId: match.matchId,
                matchNumber: match.matchNumber,
                innings: match.innings,
                over
            });

            return res.json({
                matchId: match.matchId,
                matchNumber: match.matchNumber,
                innings: match.innings,
                over,
                open,
                submitted: !!existing,
                prediction: existing?.prediction ?? null
            });
        });

    } catch (error) {

        console.error("Prediction window error:", error.message);

        return res.status(500).json({
            message: "Failed to load prediction window"
        });
    }
});

// Submit prediction
router.post("/", auth, async (req, res) => {

    try {

        const {
            matchId,
            prediction,
            matchNumber,
            innings,
            over
        } = req.body;

        if (req.user.role !== "fan") {
            return res.status(403).json({
                message: "Only fans can submit predictions"
            });
        }

        if (!["0-5", "6-10", "11+"].includes(prediction)) {
            return res.status(400).json({
                message: "Invalid prediction"
            });
        }

        if (
            matchId !== "demo" ||
            !Number.isSafeInteger(matchNumber) ||
            !Number.isSafeInteger(innings) ||
            !Number.isSafeInteger(over) ||
            over < 0
        ) {
            return res.status(400).json({
                message: "Invalid prediction target"
            });
        }

        return await runMatchTask(async () => {

            const match = await Match.findOne({ matchId });

            if (!match || match.status !== "live") {
                return res.status(404).json({
                    message: "Live match not found"
                });
            }

            const nextOver = await getNextOver(match);

            if (
                matchNumber !== match.matchNumber ||
                innings !== match.innings ||
                over !== nextOver
            ) {
                return res.status(409).json({
                    message: "Prediction window closed or target changed"
                });
            }

            if (
                nextOver >= match.totalOvers ||
                match.wickets >= 10
            ) {
                return res.status(400).json({
                    message: "No upcoming over available"
                });
            }

            const newPrediction = await Prediction.create({
                userId: req.user._id,
                matchId: match.matchId,
                matchNumber: match.matchNumber,
                innings: match.innings,
                over: nextOver,
                prediction
            });

            return res.status(201).json({
                message: "Prediction submitted successfully",
                prediction: newPrediction
            });
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "You already predicted this over"
            });
        }

        console.error("Prediction error:", error.message);

        return res.status(500).json({
            message: "Failed to submit prediction"
        });
    }
});

module.exports = router;
