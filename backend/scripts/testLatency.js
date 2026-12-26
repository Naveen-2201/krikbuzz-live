
const WebSocket = require("ws");

async function runTest() {

    const response = await fetch(
        "http://localhost:5000/api/matches"
    );

    const matches = await response.json();
    const match = matches.find(m => m.matchId === "demo");

    const since = Math.max(0, match.seq - 5);

    let lastSeq = since;
    let replayCount = 0;
    let sequenceErrors = 0;

    const latencies = [];

    const ws = new WebSocket(
        `ws://localhost:5000/ws?matchId=demo&since=${since}`
    );

    ws.on("message", data => {

        const ball = JSON.parse(data.toString());

        if (ball.type !== "ball") return;

        if (ball.seq !== lastSeq + 1) {
            sequenceErrors++;
        }

        lastSeq = ball.seq;

        if (ball.seq <= match.seq) {

            replayCount++;
            console.log("Replayed ball:", ball.seq);

        } else {

            const latency =
                Date.now() - new Date(ball.createdAt).getTime();

            latencies.push(latency);

            console.log(
                `Live ball ${ball.seq} | Latency: ${latency}ms`
            );
        }
    });

    ws.on("error", error => {
        console.error(error.message);
        process.exit(1);
    });

    setTimeout(() => {

        const average = latencies.length
            ? latencies.reduce((a, b) => a + b, 0) /
              latencies.length
            : 0;

        const maximum = latencies.length
            ? Math.max(...latencies)
            : 0;

        console.log("\n--- FINAL TEST RESULTS ---");
        console.log("Replayed balls:", replayCount);
        console.log("Live balls:", latencies.length);
        console.log("Sequence errors:", sequenceErrors);
        console.log("Average latency:", average.toFixed(2), "ms");
        console.log("Maximum latency:", maximum, "ms");

        const passed =
            replayCount === match.seq - since &&
            latencies.length > 0 &&
            sequenceErrors === 0 &&
            maximum <= 1000;

        console.log("Result:", passed ? "PASS" : "FAIL");

        ws.terminate();
        process.exit(passed ? 0 : 1);

    }, 15000);
}

runTest().catch(error => {
    console.error(error.message);
    process.exit(1);
});
