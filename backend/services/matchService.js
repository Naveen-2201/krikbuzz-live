const { processCommentary } = require("./commentaryQueue");
const mongoose = require("mongoose");
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const generateBall = require("./ballGenerator");
const { broadcastBall } = require("./websocket");
const { settlePredictions } = require("./predictionService");
const Prediction = require("../models/Prediction");
// Initialize demo match
const initializeMatch = async () => {
    return await Match.findOneAndUpdate(
        { matchId: "demo" },
        {
            $setOnInsert: {
                matchId: "demo",
                teamA: "India",
                teamB: "Australia",
                battingTeam: "India",
                bowlingTeam: "Australia",
                runs: 0,
                wickets: 0,
                legalBalls: 0,
                totalOvers: 20,
                innings: 1,
                matchNumber: 1,
                seq: 0,
                status: "live"
            }
        },
        { upsert: true, returnDocument: "after" }
    );
};

// Calculate overs
const calculateOvers = (legalBalls) => {
    return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
};

// Calculate run rate
const calculateRunRate = (runs, legalBalls) => {
    return legalBalls === 0
        ? 0
        : Number((runs * 6 / legalBalls).toFixed(2));
};

// Generate and save one delivery
const simulateBallInternal = async () => {
    const session = await mongoose.startSession();
    let savedBall;

    try {
        await session.withTransaction(async () => {
            const match = await Match.findOne({
                matchId: "demo"
            }).session(session);

            if (!match) {
                throw new Error("Demo match not found");
            }

            // Start a new match after completion
            if (match.status === "completed") {
                match.matchNumber++;
                match.innings = 1;
                match.battingTeam = match.teamA;
                match.bowlingTeam = match.teamB;
                match.runs = 0;
                match.wickets = 0;
                match.legalBalls = 0;
                match.firstInningsRuns = 0;
                match.target = 0;
                match.status = "live";
            }

            // Start second innings
            if (
                match.innings === 1 &&
                (match.legalBalls >= match.totalOvers * 6 ||
                 match.wickets >= 10)
            ) {
                match.firstInningsRuns = match.runs;
                match.target = match.runs + 1;
                match.innings = 2;
                match.battingTeam = match.teamB;
                match.bowlingTeam = match.teamA;
                match.runs = 0;
                match.wickets = 0;
                match.legalBalls = 0;
            }

            const outcome = generateBall();

            const over = Math.floor(match.legalBalls / 6);
            const ball = (match.legalBalls % 6) + 1;

            match.runs += outcome.runs + outcome.extras;

            if (outcome.isWicket) {
                match.wickets++;
            }

            if (outcome.isLegal) {
                match.legalBalls++;
            }

            match.seq++;

            // Check whether second innings is finished
            if (
                match.innings === 2 &&
                (match.runs >= match.target ||
                 match.wickets >= 10 ||
                 match.legalBalls >= match.totalOvers * 6)
            ) {
                match.status = "completed";
            }

const records = await Ball.create([{
    matchId: match.matchId,
    seq: match.seq,
    matchNumber: match.matchNumber,
    innings: match.innings,
    over,
    ball,
    ...outcome,
    totalRuns: match.runs,
    totalWickets: match.wickets,
    legalBalls: match.legalBalls,

    // Authoritative match information
    firstInningsRuns: match.firstInningsRuns ?? 0,
    target: match.target ?? 0,
    battingTeam: match.battingTeam,
    bowlingTeam: match.bowlingTeam,
    status: match.status,
    totalOvers: match.totalOvers

}], { session });


            savedBall = records[0];
            // Settle predictions when an over is completed
            if (outcome.isLegal && match.legalBalls % 6 === 0) {

              await settlePredictions(
             match.matchId,
              match.matchNumber,
              match.innings,
              over,
              session
    );
}
// Cancel pending predictions when an innings ends
const inningsEnded =
    match.wickets >= 10 ||
    match.legalBalls >= match.totalOvers * 6 ||
    match.status === "completed";

if (inningsEnded) {

    await Prediction.updateMany(
        {
            matchId: match.matchId,
            matchNumber: match.matchNumber,
            innings: match.innings,
            status: "pending"
        },
        {
            $set: { status: "cancelled" }
        },
        { session }
    );
}
            await match.save({ session });
        });

        broadcastBall(savedBall);

processCommentary(savedBall).catch((error) => {
    console.error("Commentary error:", error.message);
});

return savedBall;

    } finally {
        await session.endSession();
    }
};
let simulationQueue = Promise.resolve();

const runMatchTask = (callback) => {

    const task = simulationQueue.then(callback);

    simulationQueue = task.catch(() => {});

    return task;
};

const simulateBall = () => {
    return runMatchTask(simulateBallInternal);
};
module.exports = {
    initializeMatch,
    calculateOvers,
    calculateRunRate,
    simulateBall,
    runMatchTask
};
