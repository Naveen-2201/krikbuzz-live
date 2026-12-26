
const WebSocket = require("ws");

const API_URL =
    "https://krikbuzz-live-backend-t483.onrender.com";

const WS_URL =
    "wss://krikbuzz-live-backend-t483.onrender.com/ws";

const CLIENT_COUNT = 50;
const TEST_DURATION = 20000;
const REPLAY_WAIT = 10000;

const clients = [];
const latencies = [];

let connected = 0;
let messages = 0;
let errors = 0;
let sequenceErrors = 0;
let duplicateErrors = 0;
let unexpectedCloses = 0;
let invalidLatencies = 0;
let testing = true;

const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

async function getMatch() {

    const response = await fetch(
        `${API_URL}/api/matches`,
        { signal: AbortSignal.timeout(90000) }
    );

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const matches = await response.json();

    const match = matches.find(
        m => m.matchId === "demo"
    );

    if (!match) {
        throw new Error("Demo match not found");
    }

    return match;
}

async function testConcurrency() {

    const match = await getMatch();
    const since = match.seq;

    console.log("\n--- PRODUCTION CONCURRENCY TEST ---");
    console.log("Starting clients:", CLIENT_COUNT);
    console.log("Starting sequence:", since);

    for (let i = 0; i < CLIENT_COUNT; i++) {

        const ws = new WebSocket(
            `${WS_URL}?matchId=demo&since=${since}`
        );

        const client = {
            ws,
            lastSeq: since,
            received: 0,
            liveReceived: 0,
            openedAt: 0
        };

        clients.push(client);

        ws.on("open", () => {
            connected++;
            client.openedAt = Date.now();
        });

        ws.on("message", data => {

            try {

                const ball = JSON.parse(data.toString());

                if (ball.type !== "ball") return;

                if (ball.seq <= client.lastSeq) {
                    duplicateErrors++;
                }

                if (ball.seq !== client.lastSeq + 1) {
                    sequenceErrors++;
                }

                client.lastSeq = ball.seq;
                client.received++;
                messages++;

                const createdAt =
                    new Date(ball.createdAt).getTime();

                // Exclude historical replay from latency.
                if (!Number.isFinite(createdAt)) {
                    invalidLatencies++;
                    return;
                }

                if (createdAt >= client.openedAt) {

                    const latency = Date.now() - createdAt;

                    if (latency < 0) {
                        invalidLatencies++;
                        return;
                    }

                    latencies.push(latency);
                    client.liveReceived++;
                }

            } catch (error) {
                errors++;
            }
        });

        ws.on("error", () => {
            errors++;
        });

        ws.on("close", () => {
            if (testing) unexpectedCloses++;
        });
    }

    await sleep(TEST_DURATION);

    const activeClients = clients.filter(
        c => c.received > 0
    ).length;

    const liveClients = clients.filter(
        c => c.liveReceived > 0
    ).length;

    const averageLatency = latencies.length
        ? latencies.reduce((a, b) => a + b, 0)
          / latencies.length
        : Infinity;

    const maximumLatency = latencies.length
        ? Math.max(...latencies)
        : Infinity;

    const withinOneSecond = latencies.filter(
        value => value <= 1000
    ).length;

    console.log("\n--- CONCURRENCY RESULTS ---");
    console.log("Connected clients:", connected);
    console.log("Active clients:", activeClients);
    console.log("Clients receiving live balls:", liveClients);
    console.log("Total ball messages:", messages);
    console.log("Connection/message errors:", errors);
    console.log("Unexpected disconnections:", unexpectedCloses);
    console.log("Sequence errors:", sequenceErrors);
    console.log("Duplicate errors:", duplicateErrors);
    console.log("Invalid latency samples:", invalidLatencies);
    console.log("Latency samples:", latencies.length);

    console.log(
        "Average latency:",
        averageLatency.toFixed(2), "ms"
    );

    console.log(
        "Maximum latency:",
        maximumLatency, "ms"
    );

    console.log(
        "Messages within 1 second:",
        `${withinOneSecond}/${latencies.length}`
    );

    const passed =
        connected === CLIENT_COUNT &&
        activeClients === CLIENT_COUNT &&
        liveClients === CLIENT_COUNT &&
        errors === 0 &&
        unexpectedCloses === 0 &&
        sequenceErrors === 0 &&
        duplicateErrors === 0 &&
        invalidLatencies === 0 &&
        latencies.length > 0 &&
        maximumLatency <= 1000;

    console.log(
        "Concurrency result:",
        passed ? "PASS" : "FAIL"
    );

    testing = false;

    clients.forEach(client => {
        client.ws.terminate();
    });

    return passed;
}

async function testReplay() {

    console.log("\n--- MISSED BALL REPLAY TEST ---");

    const matchBefore = await getMatch();
    const since = matchBefore.seq;

    console.log("Last known sequence:", since);
    console.log("Waiting 10 seconds while disconnected...");

    await sleep(REPLAY_WAIT);

    const matchAfter = await getMatch();
    const expectedLastSeq = matchAfter.seq;
    const expectedMissed = expectedLastSeq - since;

    console.log("Current server sequence:", expectedLastSeq);
    console.log("Expected missed deliveries:", expectedMissed);

    if (expectedMissed <= 0) {
        console.log("Replay result: FAIL - No new deliveries");
        return false;
    }

    return new Promise(resolve => {

        const ws = new WebSocket(
            `${WS_URL}?matchId=demo&since=${since}`
        );

        let lastSeq = since;
        let replayed = 0;
        let replayErrors = 0;
        let finished = false;

        const finish = passed => {

            if (finished) return;

            finished = true;
            clearTimeout(timer);

            console.log("Replayed deliveries:", replayed);
            console.log("Last received sequence:", lastSeq);
            console.log("Replay sequence errors:", replayErrors);

            console.log(
                "Replay result:",
                passed ? "PASS" : "FAIL"
            );

            ws.terminate();
            resolve(passed);
        };

        const timer = setTimeout(() => {
            finish(false);
        }, 15000);

        ws.on("message", data => {

            try {

                const ball = JSON.parse(data.toString());

                if (ball.type !== "ball") return;

                if (ball.seq !== lastSeq + 1) {
                    replayErrors++;
                }

                lastSeq = ball.seq;

                if (ball.seq <= expectedLastSeq) {
                    replayed++;
                }

                // Also require a delivery after the replay range.
                if (lastSeq > expectedLastSeq) {

                    finish(
                        replayed === expectedMissed &&
                        replayErrors === 0
                    );
                }

            } catch (error) {
                replayErrors++;
                finish(false);
            }
        });

        ws.on("error", () => {
            finish(false);
        });

        ws.on("close", () => {
            finish(false);
        });
    });
}

async function runTest() {

    console.log("KRIKBUZZ LIVE - PRODUCTION TEST");
    console.log("Backend:", API_URL);

    const concurrencyPassed = await testConcurrency();
    const replayPassed = await testReplay();

    console.log("\n==============================");
    console.log("FINAL PRODUCTION TEST RESULTS");
    console.log("==============================");

    console.log(
        "50-client concurrency:",
        concurrencyPassed ? "PASS" : "FAIL"
    );

    console.log(
        "Missed-ball replay:",
        replayPassed ? "PASS" : "FAIL"
    );

    const passed = concurrencyPassed && replayPassed;

    console.log(
        "OVERALL RESULT:",
        passed ? "PASS" : "FAIL"
    );

    process.exitCode = passed ? 0 : 1;
}

runTest().catch(error => {

    console.error("Test failed:", error.message);

    testing = false;

    clients.forEach(client => {
        client.ws.terminate();
    });

    process.exitCode = 1;
});
