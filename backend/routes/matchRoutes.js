
const express = require("express");
const Match = require("../models/Match");
const Ball = require("../models/Ball");

const {
    calculateOvers,
    calculateRunRate
} = require("../services/matchService");

const router = express.Router();

// Get all matches
router.get("/", async (req, res) => {
    try {
        const matches = await Match.find().lean();

        const result = matches.map(match => ({
            ...match,
            overs: calculateOvers(match.legalBalls),
            runRate: calculateRunRate(
                match.runs,
                match.legalBalls
            )
        }));

        res.json(result);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch matches"
        });
    }
});

// Get ball history with optional filters
router.get("/:matchId/balls", async (req, res) => {
    try {
        const { matchId } = req.params;

        const since = Number(req.query.since ?? 0);

        const through = req.query.through !== undefined
            ? Number(req.query.through)
            : null;

        const matchNumber = req.query.matchNumber !== undefined
            ? Number(req.query.matchNumber)
            : null;

        const innings = req.query.innings !== undefined
            ? Number(req.query.innings)
            : null;

        // Validate sequence number
        if (!Number.isSafeInteger(since) || since < 0) {
            return res.status(400).json({
                message: "Invalid sequence number"
            });
        }

        // Validate maximum sequence number
        if (
            through !== null &&
            (!Number.isSafeInteger(through) || through < since)
        ) {
            return res.status(400).json({
                message: "Invalid through sequence number"
            });
        }

        // Validate match number
        if (
            matchNumber !== null &&
            (!Number.isSafeInteger(matchNumber) || matchNumber < 1)
        ) {
            return res.status(400).json({
                message: "Invalid match number"
            });
        }

        // Validate innings
        if (
            innings !== null &&
            ![1, 2].includes(innings)
        ) {
            return res.status(400).json({
                message: "Invalid innings"
            });
        }

        // Check whether match exists
        const match = await Match.exists({ matchId });

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        // Build dynamic MongoDB query
        const filter = {
            matchId,
            seq: { $gt: since }
        };

        if (through !== null) {
            filter.seq.$lte = through;
        }

        if (matchNumber !== null) {
            filter.matchNumber = matchNumber;
        }

        if (innings !== null) {
            filter.innings = innings;
        }

        // Fetch only required balls
        const balls = await Ball.find(filter)
            .sort({ seq: 1 })
            .lean();

        res.json(balls);

    } catch (error) {
        console.error("Ball history error:", error.message);

        res.status(500).json({
            message: "Failed to fetch ball history"
        });
    }
});

module.exports = router;
