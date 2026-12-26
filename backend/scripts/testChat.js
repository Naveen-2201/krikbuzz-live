
const WebSocket = require("ws");

const TOTAL_CLIENTS = 5;

let connected = 0;
let received = 0;

const clients = [];

async function testChat() {

    const response = await fetch(
        "http://localhost:5000/api/matches"
    );

    const matches = await response.json();

    const seq = matches[0].seq;

    for (let i = 1; i <= TOTAL_CLIENTS; i++) {

        const ws = new WebSocket(
            `ws://localhost:5000/ws?matchId=demo&since=${seq}`
        );

        clients.push(ws);

        let messageReceived = false;

        ws.on("open", () => {

            connected++;

            console.log(`Client ${i} connected`);

            if (connected === TOTAL_CLIENTS) {

                console.log(
                    "\nAll clients connected. Send a chat message now!\n"
                );
            }
        });

        ws.on("message", (raw) => {

            const data = JSON.parse(raw.toString());

            if (
                data.type === "chat" &&
                data.message === "Live chat test" &&
                !messageReceived
            ) {

                messageReceived = true;

                received++;

                console.log(
                    `Client ${i} received: ${data.message}`
                );

                console.log(
                    `Sender: ${data.username}`
                );

                if (received === TOTAL_CLIENTS) {

                    console.log("\nCHAT TEST PASSED");
                    console.log(`Connected: ${connected}`);
                    console.log(`Received: ${received}`);

                    clients.forEach(client => client.close());

                    clearTimeout(timeout);
                }
            }
        });

        ws.on("error", error => {
            console.error(error.message);
        });
    }
}

const timeout = setTimeout(() => {

    console.log("\nTest timed out");
    console.log(`Connected: ${connected}`);
    console.log(`Received: ${received}`);

    clients.forEach(client => client.terminate());

    process.exitCode = 1;

}, 60000);

testChat().catch(error => {

    console.error(error.message);

    clearTimeout(timeout);

    clients.forEach(client => client.terminate());

    process.exitCode = 1;
});
