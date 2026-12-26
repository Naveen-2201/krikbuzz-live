
import { useState, useEffect, useRef, useMemo } from "react";
import { MessageCircle, Send, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import {
    getChatMessages,
    sendChatMessage
} from "../services/chatService";

import "../styles/liveChat.css";

export default function LiveChat({
    matchId,
    liveMessages = [],
    connectionStatus
}) {

    const { user, isAuthenticated } = useAuth();

    const [message, setMessage] = useState("");
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const chatContainerRef = useRef(null);

    const canChat =
        isAuthenticated && user?.role === "fan";

    // Load chat history from MongoDB
    useEffect(() => {

        let active = true;

        const loadHistory = async () => {

            try {

                const data = await getChatMessages(matchId);

                if (active) {

                    setHistory(previous => {

                        const merged = new Map();

                        [...previous, ...data].forEach(item => {
                            merged.set(item._id, item);
                        });

                        return Array.from(merged.values())
                            .sort((a, b) =>
                                new Date(a.createdAt) -
                                new Date(b.createdAt)
                            )
                            .slice(-100);
                    });
                }

            } catch (error) {

                if (active) {
                    setError("Unable to load chat history.");
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        loadHistory();

        return () => {
            active = false;
        };

    }, [matchId, connectionStatus]);

    // Merge saved messages and live WebSocket messages
    const messages = useMemo(() => {

        const merged = new Map();

        [...history, ...liveMessages].forEach(item => {

            if (item.matchId === matchId) {
                merged.set(item._id, item);
            }
        });

        return Array.from(merged.values())
            .sort((a, b) =>
                new Date(a.createdAt) -
                new Date(b.createdAt)
            )
            .slice(-100);

    }, [history, liveMessages, matchId]);

    // Automatically scroll to the latest message
    useEffect(() => {

        if (chatContainerRef.current) {

            chatContainerRef.current.scrollTop =
                chatContainerRef.current.scrollHeight;
        }

    }, [messages]);

    // Send message to backend
    const handleSend = async (e) => {

        e.preventDefault();

        if (!message.trim() || !canChat || sending) {
            return;
        }

        setSending(true);
        setError("");

        try {

            const response = await sendChatMessage(
                matchId,
                message.trim()
            );

            const savedMessage = response.chatMessage;

            if (savedMessage) {

                setHistory(previous => {

                    if (previous.some(
                        item => item._id === savedMessage._id
                    )) {
                        return previous;
                    }

                    return [...previous, savedMessage]
                        .slice(-100);
                });
            }

            setMessage("");

        } catch (error) {

            const status = error.response?.status;

            if (status === 422) {

                setError(
                    error.response?.data?.message ||
                    "Message blocked by AI moderation."
                );

            } else if (status === 429) {

                setError(
                    "Too many messages. Please wait a few seconds."
                );

            } else if (status === 401) {

                setError("Please log in again.");

            } else {

                setError(
                    error.response?.data?.message ||
                    "Failed to send message."
                );
            }

        } finally {

            setSending(false);
        }
    };

    return (
        <section className="live-chat-card">

            <div className="chat-header">

                <h2>
                    <MessageCircle size={22} />
                    Live Fan Chat
                </h2>

                <span className="chat-live">
                    {connectionStatus === "connected"
                        ? "LIVE"
                        : "CONNECTING"}
                </span>

            </div>

            <div className="chat-moderation">

                <ShieldCheck size={16} />

                AI moderation enabled on the backend

            </div>

            <div
                className="chat-messages"
                ref={chatContainerRef}
            >

                {loading && messages.length === 0 && (

                    <p className="chat-empty">
                        Loading chat messages...
                    </p>

                )}

                {!loading && messages.length === 0 && (

                    <p className="chat-empty">
                        No messages yet. Start the conversation!
                    </p>

                )}

                {messages.map(item => (

                    <div
                        className="chat-message"
                        key={item._id}
                    >

                        <div className="chat-avatar">
                            {item.username.charAt(0).toUpperCase()}
                        </div>

                        <div className="chat-content">

                            <div className="chat-message-header">

                                <strong>
                                    {item.username}
                                </strong>

                                <span>

                                    {new Date(item.createdAt)
                                        .toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit"
                                        })}

                                </span>

                            </div>

                            <p>{item.message}</p>

                        </div>

                    </div>

                ))}

            </div>

            {error && (

                <p className="chat-error">
                    {error}
                </p>

            )}

            {!isAuthenticated ? (

                <div className="chat-login-required">

                    <Link to="/login">Login</Link>
                    {" "}to join the conversation.

                </div>

            ) : !canChat ? (

                <div className="chat-login-required">
                    Only fans can send chat messages.
                </div>

            ) : (

                <form
                    className="chat-form"
                    onSubmit={handleSend}
                >

                    <input
                        type="text"
                        placeholder={
                            sending
                                ? "Checking message..."
                                : "Share your thoughts..."
                        }
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                        maxLength={300}
                        disabled={sending}
                        aria-label="Chat message"
                    />

                    <button
                        type="submit"
                        disabled={!message.trim() || sending}
                        aria-label="Send message"
                    >

                        <Send size={20} />

                    </button>

                </form>

            )}

            <div className="chat-footer">

                <span>Be respectful. Enjoy the game!</span>

                <span>{message.length}/300</span>

            </div>

        </section>
    );
}
