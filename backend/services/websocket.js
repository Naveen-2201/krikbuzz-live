
const { WebSocketServer, WebSocket } = require("ws");
const Ball = require("../models/Ball");

let wss;

// Send individual ball updates
const sendBall = (socket, ball) => {

    if (socket.readyState !== WebSocket.OPEN) return;

    if (ball.seq <= socket.lastSeq) return;

    socket.send(JSON.stringify({
        type: "ball",
        ...ball
    }));

    socket.lastSeq = ball.seq;
};

// Initialize WebSocket server
const initializeWebSocket = (server) => {

    wss = new WebSocketServer({
        server,
        path: "/ws"
    });

    wss.on("connection", async (socket, request) => {

        const url = new URL(
            request.url,
            "http://localhost"
        );

        const matchId = url.searchParams.get("matchId");

        const since = Number(
            url.searchParams.get("since") ?? 0
        );

        if (
            matchId !== "demo" ||
            !Number.isSafeInteger(since) ||
            since < 0
        ) {
            socket.close(1008, "Invalid parameters");
            return;
        }

        socket.matchId = matchId;
        socket.lastSeq = since;
        socket.replaying = true;
        socket.pendingBalls = [];

        console.log("WebSocket client connected");

        socket.on("close", () => {
            console.log("WebSocket client disconnected");
        });

        socket.on("error", (error) => {
            console.error(
                "WebSocket error:",
                error.message
            );
        });

        try {

            socket.send(JSON.stringify({
                type: "connected",
                matchId
            }));

            // Retrieve missed deliveries
            const missedBalls = await Ball.find({
                matchId,
                seq: { $gt: since }
            })
            .sort({ seq: 1 })
            .lean();

            // Replay missed deliveries
            for (const ball of missedBalls) {
                sendBall(socket, ball);
            }

            // Sort deliveries generated during replay
            socket.pendingBalls.sort(
                (a, b) => a.seq - b.seq
            );

            // Send pending deliveries
            for (const ball of socket.pendingBalls) {
                sendBall(socket, ball);
            }

            socket.pendingBalls = [];
            socket.replaying = false;

        } catch (error) {

            console.error(
                "Replay error:",
                error.message
            );

            socket.close(1011, "Replay failed");
        }
    });

    console.log("WebSocket server initialized");
};

// Broadcast live ball updates
const broadcastBall = (ball) => {

    if (!wss) return;

    const data = ball.toObject();

    wss.clients.forEach(client => {

        if (
            client.readyState === WebSocket.OPEN &&
            client.matchId === ball.matchId
        ) {

            if (client.replaying) {

                client.pendingBalls.push(data);

            } else {

                sendBall(client, data);
            }
        }
    });
};

// Broadcast live chat messages
const broadcastChat = (chatMessage) => {

    if (!wss) {

        console.log("WebSocket server not initialized");

        return;
    }

    const data = chatMessage.toObject();


    let sent = 0;

    wss.clients.forEach(client => {

        if (
            client.readyState === WebSocket.OPEN &&
            client.matchId === data.matchId
        ) {

            client.send(JSON.stringify({
                type: "chat",
                ...data
            }), error => {

                if (error) {
                    console.error(
                        "Chat send error:",
                        error.message
                    );
                }
            });

            sent++;
        }
    });

    console.log(
        "Chat broadcast queued for",
        sent,
        "clients"
    );
};
const broadcastCommentary = (ball, commentary) => {
    if (!wss) return;

    const data = {
        type: "commentary",
        matchId: ball.matchId,
        seq: ball.seq,
        commentary: commentary
    };

    wss.clients.forEach(client => {
        if (
            client.readyState === WebSocket.OPEN &&
            client.matchId === ball.matchId
        ) {
            client.send(JSON.stringify(data));
        }
    });
};
module.exports = {
    initializeWebSocket,
    broadcastBall,
    broadcastChat,
    broadcastCommentary
};
