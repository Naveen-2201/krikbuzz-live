
const { generateAIResponse } = require("./aiService");

const generateFallbackCommentary = (ball) => {
    if (ball.isWicket) return "WICKET! A crucial breakthrough!";
    if (ball.extraType === "wide") return "Wide ball! One extra run.";
    if (ball.extraType === "no-ball") return "No-ball! An extra run.";
    if (ball.runs === 6) return "SIX! Six runs added to the score!";
    if (ball.runs === 4) return "FOUR! Four runs scored!";
    if (ball.runs === 0) return "Dot ball! No runs scored.";

    return `${ball.runs} run(s) scored.`;
};

const generateCommentary = async (ball) => {
    const prompt = `
You are a professional cricket commentator.

Generate one exciting cricket commentary sentence
using only the following ball information.

Innings: ${ball.innings}
Over: ${ball.over}
Ball: ${ball.ball}
Runs: ${ball.runs}
Extras: ${ball.extras}
Extra type: ${ball.extraType}
Wicket: ${ball.isWicket}
Total score: ${ball.totalRuns}/${ball.totalWickets}

Rules:
- Maximum 25 words.
- Do not invent player names.
- Do not invent shot types or match events.
- Use only the supplied information.
- Return only the commentary sentence.
`;

    const response = await generateAIResponse(prompt);

    return response?.trim() || generateFallbackCommentary(ball);
};

module.exports = {
    generateCommentary,
    generateFallbackCommentary
};
