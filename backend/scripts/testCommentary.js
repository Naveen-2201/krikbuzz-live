
const WebSocket = require("ws");

const testCommentary = async () => {
    const response = await fetch(
        "http://localhost:5000/api/matches"
    );

    const matches = await response.json();
    const match = matches.find(m => m.matchId === "demo");

    const ws = new WebSocket(
        `ws://localhost:5000/ws?matchId=demo&since=${match.seq}`
    );

    const receivedBalls = new Set();
    let commentaryCount = 0;

    const timer = setTimeout(() => {
        console.log("TEST FAILED: Timed out");
        process.exitCode = 1;
        ws.close();
    }, 30000);

    ws.on("open", () => {
        console.log("WebSocket connected successfully");
    });

    ws.on("message", (message) => {
        const data = JSON.parse(message.toString());

        if (data.type === "ball") {
            receivedBalls.add(data.seq);
            console.log(`Ball received: ${data.seq}`);
        }

        if (
            data.type === "commentary" &&
            receivedBalls.has(data.seq) &&
            data.commentary?.trim()
        ) {
            commentaryCount++;

            console.log(
                `Commentary ${data.seq}: ${data.commentary}`
            );

            if (commentaryCount === 3) {
                console.log("\nCOMMENTARY TEST PASSED");
                clearTimeout(timer);
                ws.close();
            }
        }
    });

    ws.on("error", (error) => {
        console.error("WebSocket error:", error.message);
        clearTimeout(timer);
        process.exitCode = 1;
        ws.close();
    });
};

testCommentary().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
