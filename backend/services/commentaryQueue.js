const { broadcastCommentary } = require("./websocket");
const Ball = require("../models/Ball");

const {
    generateCommentary,
    generateFallbackCommentary
} = require("./commentaryService");

let aiBusy = false;
let lastAIRequest = 0;

const AI_INTERVAL = 60000;

const processCommentary = async (ball) => {
    try {
        let commentary = generateFallbackCommentary(ball);

        const importantBall =
            ball.isWicket ||
            ball.runs === 4 ||
            ball.runs === 6;

        if (
            importantBall &&
            !aiBusy &&
            Date.now() - lastAIRequest >= AI_INTERVAL
        ) {
            aiBusy = true;
            lastAIRequest = Date.now();

            try {
                commentary = await generateCommentary(ball);
            } finally {
                aiBusy = false;
            }
        }

        await Ball.updateOne(
            { matchId: ball.matchId, seq: ball.seq },
            { $set: { commentary } }
        );
broadcastCommentary(ball, commentary);
        console.log(
            `Commentary ${ball.seq}: ${commentary}`
        );

        return commentary;

    } catch (error) {
        console.error(
            "Commentary processing error:",
            error.message
        );
    }
};

module.exports = { processCommentary };

