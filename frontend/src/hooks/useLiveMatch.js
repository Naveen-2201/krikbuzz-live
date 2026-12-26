
import { useState, useEffect, useRef } from "react";

export default function useLiveMatch(matchId, initialSeq) {

    const [connectionStatus, setConnectionStatus] =
        useState("connecting");

    const [latestBall, setLatestBall] = useState(null);
    const [liveBalls, setLiveBalls] = useState([]);

    const [commentaryUpdates, setCommentaryUpdates] =
        useState({});

    // Live chat state
    const [chatMessages, setChatMessages] = useState([]);

    const lastSeq = useRef(initialSeq);
    const socketRef = useRef(null);

    useEffect(() => {

        if (!matchId || initialSeq == null) return;

        let active = true;
        let reconnectTimer = null;
        let reconnectDelay = 1000;

        lastSeq.current = initialSeq;

        setLiveBalls([]);
        setLatestBall(null);
        setCommentaryUpdates({});
        setChatMessages([]);

        const connect = () => {

            if (!active) return;

            setConnectionStatus("connecting");

            const url = new URL(import.meta.env.VITE_WS_URL);

            url.searchParams.set("matchId", matchId);
            url.searchParams.set("since", lastSeq.current);

            const socket = new WebSocket(url.toString());

            socketRef.current = socket;

            socket.onopen = () => {

                if (!active) return;

                console.log("WebSocket connected");

                setConnectionStatus("connected");

                reconnectDelay = 1000;
            };

            socket.onmessage = (event) => {

                if (!active) return;

                try {

                    const data = JSON.parse(event.data);

                    // Handle live ball updates
                    if (data.type === "ball") {

                        if (data.seq <= lastSeq.current) {
                            return;
                        }

                        lastSeq.current = data.seq;

                        setLatestBall(data);

                        setLiveBalls(previous => {

                            const updated = [...previous, data];

                            return updated.filter(ball =>
                                ball.matchNumber === data.matchNumber &&
                                ball.innings === data.innings
                            );
                        });

                        console.log(
                            "Live ball:",
                            data.seq,
                            "Score:",
                            `${data.totalRuns}/${data.totalWickets}`
                        );
                    }

                    // Handle AI commentary
                    if (data.type === "commentary") {

                        setCommentaryUpdates(previous => {

                            const updated = {
                                ...previous,
                                [data.seq]: data.commentary
                            };

                            const keys = Object.keys(updated)
                                .map(Number)
                                .sort((a, b) => a - b);

                            while (keys.length > 500) {
                                delete updated[keys.shift()];
                            }

                            return updated;
                        });

                        console.log(
                            "Live commentary:",
                            data.seq,
                            data.commentary
                        );
                    }

                    // Handle live chat messages
                    if (data.type === "chat") {

                        setChatMessages(previous => {

                            const exists = previous.some(
                                item => item._id === data._id
                            );

                            if (exists) {
                                return previous;
                            }

                            return [...previous, data].slice(-100);
                        });

                        console.log(
                            "Live chat received:",
                            data.username
                        );
                    }

                } catch (error) {

                    console.error(
                        "WebSocket message error:",
                        error.message
                    );
                }
            };

            socket.onerror = () => {

                if (!active) return;

                console.error("WebSocket connection error");
            };

            socket.onclose = () => {

                if (!active) return;

                setConnectionStatus("reconnecting");

                console.log(
                    "WebSocket disconnected. Reconnecting..."
                );

                reconnectTimer = setTimeout(
                    connect,
                    reconnectDelay
                );

                reconnectDelay = Math.min(
                    reconnectDelay * 2,
                    10000
                );
            };
        };

        connect();

        return () => {

            active = false;

            clearTimeout(reconnectTimer);

            if (socketRef.current) {
                socketRef.current.close();
                socketRef.current = null;
            }
        };

    }, [matchId, initialSeq]);

    return {
        connectionStatus,
        latestBall,
        liveBalls,
        commentaryUpdates,
        chatMessages
    };
}
