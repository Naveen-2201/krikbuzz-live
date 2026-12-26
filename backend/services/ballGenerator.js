
const outcomes = [
    { runs: 0, extras: 0, extraType: "none", isWicket: false, isLegal: true, weight: 25 },
    { runs: 1, extras: 0, extraType: "none", isWicket: false, isLegal: true, weight: 30 },
    { runs: 2, extras: 0, extraType: "none", isWicket: false, isLegal: true, weight: 12 },
    { runs: 3, extras: 0, extraType: "none", isWicket: false, isLegal: true, weight: 3 },
    { runs: 4, extras: 0, extraType: "none", isWicket: false, isLegal: true, weight: 15 },
    { runs: 6, extras: 0, extraType: "none", isWicket: false, isLegal: true, weight: 6 },
    { runs: 0, extras: 0, extraType: "none", isWicket: true, isLegal: true, weight: 5 },
    { runs: 0, extras: 1, extraType: "wide", isWicket: false, isLegal: false, weight: 3 },
    { runs: 0, extras: 1, extraType: "no-ball", isWicket: false, isLegal: false, weight: 1 }
];

const generateBall = () => {
    let random = Math.random() * 100;

    for (const outcome of outcomes) {
        random -= outcome.weight;

        if (random < 0) {
            const { weight, ...ball } = outcome;
            return ball;
        }
    }

    const { weight, ...ball } = outcomes[0];
    return ball;
};

module.exports = generateBall;
