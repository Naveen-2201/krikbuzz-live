
const mongoose = require("mongoose");

const ballSchema = new mongoose.Schema(
    {
        matchId: {
            type: String,
            required: true
        },
        seq: {
            type: Number,
            required: true
        },
        matchNumber: {
            type: Number,
            required: true
        },
        innings: {
            type: Number,
            required: true
        },
        over: {
            type: Number,
            required: true
        },
        ball: {
            type: Number,
            required: true
        },
        runs: {
            type: Number,
            default: 0
        },
        extras: {
            type: Number,
            default: 0
        },
        extraType: {
            type: String,
            enum: ["none", "wide", "no-ball"],
            default: "none"
        },
        isWicket: {
            type: Boolean,
            default: false
        },
        isLegal: {
            type: Boolean,
            default: true
        },
        totalRuns: {
            type: Number,
            required: true
        },
        totalWickets: {
            type: Number,
            required: true
        },
        legalBalls: {
            type: Number,
            required: true
        },

        // Authoritative match information
        firstInningsRuns: {
            type: Number
        },
        target: {
            type: Number
        },
        battingTeam: {
            type: String
        },
        bowlingTeam: {
            type: String
        },
        status: {
            type: String,
            enum: ["live", "completed"]
        },
        totalOvers: {
            type: Number
        },

        commentary: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

// Prevent duplicate sequence numbers
ballSchema.index(
    { matchId: 1, seq: 1 },
    { unique: true }
);

// Optimize match and innings queries
ballSchema.index({
    matchId: 1,
    matchNumber: 1,
    innings: 1,
    seq: 1
});

module.exports = mongoose.model("Ball", ballSchema);
