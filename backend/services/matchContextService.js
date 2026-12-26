
const Match = require("../models/Match");
const Ball = require("../models/Ball");

const getMatchContext = async (matchId) => {
    const match = await Match.findOne({ matchId }).lean();

    if (!match) return null;

    const balls = await Ball.find({
        matchId,
        matchNumber: match.matchNumber,
        innings: match.innings,
        seq: { $lte: match.seq }
    }).sort({ seq: 1 }).lean();

    const fours = balls.filter(b => b.runs === 4).length;
    const sixes = balls.filter(b => b.runs === 6).length;

    const dotBalls = balls.filter(
        b => b.isLegal && b.runs === 0 && b.extras === 0
    ).length;

    const extras = balls.reduce(
        (total, b) => total + b.extras, 0
    );

    const overs =
        `${Math.floor(match.legalBalls / 6)}.${match.legalBalls % 6}`;

    const runRate = match.legalBalls === 0
        ? 0
        : Number(
            (match.runs * 6 / match.legalBalls).toFixed(2)
        );

    return {
        matchId: match.matchId,
        matchNumber: match.matchNumber,
        teamA: match.teamA,
        teamB: match.teamB,
        battingTeam: match.battingTeam,
        bowlingTeam: match.bowlingTeam,
        innings: match.innings,
        runs: match.runs,
        wickets: match.wickets,
        overs,
        runRate,
        fours,
        sixes,
        dotBalls,
        extras,
        target: match.innings === 2 ? match.target : null,
        status: match.status,
        seq: match.seq,
        recentBalls: balls.slice(-12).map(b => ({
            over: b.over,
            ball: b.ball,
            runs: b.runs,
            extras: b.extras,
            isWicket: b.isWicket
        }))
    };
};

module.exports = { getMatchContext };
