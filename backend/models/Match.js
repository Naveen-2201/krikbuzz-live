
const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
    {
        matchId: {
            type: String,
            required: true,
            unique: true
        },
        teamA: {
            type: String,
            required: true
        },
        teamB: {
            type: String,
            required: true
        },
        battingTeam: {
            type: String,
            required: true
        },
        bowlingTeam: {
            type: String,
            required: true
        },
        runs: {
            type: Number,
            default: 0
        },
        wickets: {
            type: Number,
            default: 0
        },
        legalBalls: {
            type: Number,
            default: 0
        },
        totalOvers: {
            type: Number,
            default: 20
        },
        innings: {
            type: Number,
            default: 1
        },
        matchNumber: {
            type: Number,
            default: 1
        },
        seq: {
            type: Number,
            default: 0
        },
        firstInningsRuns: {
            type: Number,
            default: 0
        },
        target: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: ["upcoming", "live", "completed"],
            default: "live"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Match", matchSchema);
