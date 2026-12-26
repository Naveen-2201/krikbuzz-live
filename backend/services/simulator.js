
const { simulateBall } = require("./matchService");

let timer = null;
let running = false;
let busy = false;

const startSimulator = () => {
    if (running) {
        return;
    }

    running = true;

    console.log("Live match simulator started");

    timer = setInterval(async () => {
        if (busy) {
            return;
        }

        busy = true;

        try {
            const ball = await simulateBall();

            console.log(
                `Ball ${ball.seq} | ` +
                `Score: ${ball.totalRuns}/${ball.totalWickets} | ` +
                `Innings: ${ball.innings}`
            );

        } catch (error) {
            console.error("Simulator error:", error.message);
        } finally {
            busy = false;
        }

    }, 3000);
};

const stopSimulator = () => {
    clearInterval(timer);
    timer = null;
    running = false;
};

module.exports = {
    startSimulator,
    stopSimulator
};
