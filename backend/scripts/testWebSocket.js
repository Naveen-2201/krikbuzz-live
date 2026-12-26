
const WebSocket = require("ws");

const CLIENT_COUNT = 50;
const TEST_DURATION = 15000;

const clients = [];

let connected = 0;
let messages = 0;
let errors = 0;
let sequenceErrors = 0;

async function runTest() {

    const response = await fetch(
        "http://localhost:5000/api/matches"
    );

    const matches = await response.json();

    const match = matches.find(
        m => m.matchId === "demo"
    );

    const since = match.seq;

    console.log("Starting test with 50 clients...");
    console.log("Starting sequence:", since);

    for (let i = 0; i < CLIENT_COUNT; i++) {

        let lastSeq = since;

        const ws = new WebSocket(
            `ws://localhost:5000/ws?matchId=demo&since=${since}`
        );

        const client = {
            ws,
            received: 0
        };

        clients.push(client);

        ws.on("open", () => {
            connected++;
        });

        ws.on("message", data => {

            const ball = JSON.parse(data.toString());

            if (ball.type !== "ball") return;

            if (ball.seq !== lastSeq + 1) {
                sequenceErrors++;
            }

            lastSeq = ball.seq;

            messages++;
            client.received++;
        });

        ws.on("error", () => {
            errors++;
        });
    }

    setTimeout(() => {

        const activeClients = clients.filter(
            c => c.received > 0
        ).length;

        console.log("\n--- TEST RESULTS ---");
        console.log("Connected clients:", connected);
        console.log("Clients receiving balls:", activeClients);
        console.log("Total ball messages:", messages);
        console.log("Connection errors:", errors);
        console.log("Sequence errors:", sequenceErrors);

        const passed =
            connected === CLIENT_COUNT &&
            activeClients === CLIENT_COUNT &&
            errors === 0 &&
            sequenceErrors === 0;

        console.log("Result:", passed ? "PASS" : "FAIL");

        clients.forEach(c => c.ws.terminate());

        process.exit(passed ? 0 : 1);

    }, TEST_DURATION);
}

runTest().catch(error => {
    console.error(error.message);
    process.exit(1);
});
