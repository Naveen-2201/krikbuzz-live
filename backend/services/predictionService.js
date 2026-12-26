
const Prediction = require("../models/Prediction");
const Ball = require("../models/Ball");

const getRunBucket = (runs) => {
    if (runs <= 5) return "0-5";
    if (runs <= 10) return "6-10";
    return "11+";
};

const calculatePoints = (prediction, actualRuns) => {

    const buckets = ["0-5", "6-10", "11+"];

    const actualBucket = getRunBucket(actualRuns);

    const predictedIndex = buckets.indexOf(prediction);
    const actualIndex = buckets.indexOf(actualBucket);

    if (predictedIndex === -1) return 0;

    const difference = Math.abs(
        predictedIndex - actualIndex
    );

    if (difference === 0) return 10;
    if (difference === 1) return 3;

    return 0;
};

const settlePredictions = async (
    matchId,
    matchNumber,
    innings,
    over,
    session
) => {

    const filter = {
        matchId,
        matchNumber,
        innings,
        over
    };

    const balls = await Ball.find(filter).session(session);

    const actualRuns = balls.reduce(
        (total, ball) => total + ball.runs + ball.extras,
        0
    );

    const predictions = await Prediction.find({
        ...filter,
        status: "pending"
    }).session(session);

    for (const prediction of predictions) {

        prediction.actualRuns = actualRuns;

        prediction.points = calculatePoints(
            prediction.prediction,
            actualRuns
        );

        prediction.status = "settled";

        await prediction.save({ session });
    }

    return predictions.length;
};

module.exports = {
    getRunBucket,
    calculatePoints,
    settlePredictions
};
