
import { useState, useEffect, useRef } from "react";
import { Bot, Sparkles, Send, User } from "lucide-react";

import { askAI } from "../services/aiService";

import "../styles/aiAssistant.css";

export default function AIAssistant() {

    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const messagesRef = useRef(null);
    const requestPending = useRef(false);

    const [messages, setMessages] = useState([
        {
            role: "assistant",
            content: "Hello! I'm your AI cricket assistant. Ask me anything about the current match."
        }
    ]);

    const suggestions = [
        "What is the current score?",
        "How many fours and sixes?",
        "What is the current run rate?",
        "How many balls are remaining?",
        "What is the target score?"
    ];

    // Automatically scroll to the latest answer
    useEffect(() => {

        if (messagesRef.current) {

            messagesRef.current.scrollTop =
                messagesRef.current.scrollHeight;
        }

    }, [messages, loading]);

    // Send question to the backend
    const handleAsk = async (text) => {

        const query = text.trim();

        if (!query || requestPending.current) return;

        requestPending.current = true;

        setLoading(true);
        setError("");
        setQuestion("");

        // Display the user's question
        setMessages(previous => [
            ...previous,
            {
                role: "user",
                content: query
            }
        ].slice(-50));

        try {

            const response = await askAI("demo", query);

            if (
                typeof response.answer !== "string" ||
                !response.answer.trim()
            ) {
                throw new Error("Empty AI response");
            }

            // Display the actual AI answer
            setMessages(previous => [
                ...previous,
                {
                    role: "assistant",
                    content: response.answer
                }
            ].slice(-50));

        } catch (error) {

            if (error.response?.status === 429) {

                setError(
                    "Too many requests. Please wait and try again."
                );

            } else {

                setError(
                    error.response?.data?.message ||
                    "Unable to get an AI response. Please try again."
                );
            }

            setQuestion(query);

        } finally {

            setLoading(false);
            requestPending.current = false;
        }
    };

    const handleSubmit = (e) => {

        e.preventDefault();

        handleAsk(question);
    };

    return (
        <section className="ai-card">

            <div className="ai-header">

                <h2>
                    <Bot size={24} />
                    AI Cricket Assistant
                </h2>

                <span className="ai-badge">
                    <Sparkles size={14} />
                    AI POWERED
                </span>

            </div>

            <p className="ai-description">
                Ask questions about live scores, match statistics
                and cricket insights.
            </p>

            <div
                className="ai-messages"
                ref={messagesRef}
            >

                {messages.map((message, index) => (

                    <div
                        className={`ai-message ${message.role}`}
                        key={index}
                    >

                        <div className="ai-avatar">

                            {message.role === "assistant"
                                ? <Bot size={20} />
                                : <User size={20} />}

                        </div>

                        <div className="ai-message-content">

                            <strong>

                                {message.role === "assistant"
                                    ? "Krikbuzz AI"
                                    : "You"}

                            </strong>

                            <p>{message.content}</p>

                        </div>

                    </div>

                ))}

                {loading && (

                    <div className="ai-message assistant">

                        <div className="ai-avatar">
                            <Bot size={20} />
                        </div>

                        <div className="ai-message-content">

                            <strong>Krikbuzz AI</strong>

                            <div className="ai-thinking">

                                <span></span>
                                <span></span>
                                <span></span>

                            </div>

                            <p>Analyzing live match data...</p>

                        </div>

                    </div>

                )}

            </div>

            {error && (

                <div className="ai-error">
                    {error}
                </div>

            )}

            <div className="ai-suggestions">

                <span>Suggested questions</span>

                <div className="suggestion-buttons">

                    {suggestions.map(text => (

                        <button
                            key={text}
                            type="button"
                            disabled={loading}
                            onClick={() => handleAsk(text)}
                        >

                            {text}

                        </button>

                    ))}

                </div>

            </div>

            <form
                className="ai-form"
                onSubmit={handleSubmit}
            >

                <input
                    type="text"
                    placeholder={
                        loading
                            ? "AI is thinking..."
                            : "Ask about the match..."
                    }
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                    maxLength={300}
                    disabled={loading}
                    aria-label="Ask AI assistant"
                />

                <button
                    type="submit"
                    disabled={!question.trim() || loading}
                    aria-label="Send question"
                >

                    <Send size={20} />

                </button>

            </form>

            <div className="ai-footer">

                <Sparkles size={14} />

                Answers based on live match data

            </div>

        </section>
    );
}
