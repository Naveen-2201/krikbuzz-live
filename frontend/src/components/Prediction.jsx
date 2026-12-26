
import { useState, useEffect } from "react";
import { Target, Trophy, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
    getPredictionWindow,
    submitPrediction
} from "../services/predictionService";

import "../styles/prediction.css";

export default function Prediction({
    match,
    balls = [],
    connectionStatus
}) {

    const { user, isAuthenticated } = useAuth();

    const [selected, setSelected] = useState("");
    const [windowData, setWindowData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [refresh, setRefresh] = useState(0);

    // Calculate the current over
    const currentOver = Math.floor(
        (match?.legalBalls ?? 0) / 6
    );

    // Handle legal and illegal deliveries
    const overStarted =
        (match?.legalBalls ?? 0) % 6 !== 0 ||
        balls.some(ball =>
            ball.matchNumber === match?.matchNumber &&
            ball.innings === match?.innings &&
            ball.over === currentOver
        );

    const nextOver = overStarted
        ? currentOver + 1
        : currentOver;

    // Changes only when the prediction window changes
    const predictionWindowKey = match
        ? `${match.matchNumber}-${match.innings}-${nextOver}-${match.status}-${match.wickets >= 10}`
        : "";

    const options = [
        {
            value: "0-5",
            title: "0 - 5",
            description: "Low scoring over"
        },
        {
            value: "6-10",
            title: "6 - 10",
            description: "Moderate scoring over"
        },
        {
            value: "11+",
            title: "11+",
            description: "High scoring over"
        }
    ];

    // Load prediction window only when necessary
    useEffect(() => {

        if (!isAuthenticated || user?.role !== "fan") {
            setWindowData(null);
            setSelected("");
            setError("");
            setLoading(false);
            return;
        }

        if (
            !predictionWindowKey ||
            connectionStatus !== "connected"
        ) {
            setLoading(true);
            return;
        }

        let active = true;
        let retryTimer;

        setLoading(true);

        const loadWindow = async () => {

            if (!active) return;

            try {

                const data = await getPredictionWindow();

                if (!active) return;

                setWindowData(data);
                setLoading(false);
                setError("");

            } catch (error) {

                if (!active) return;

                setWindowData(null);

                setError(
                    error.response?.data?.message ||
                    "Unable to load prediction window"
                );

                setLoading(false);

                // Retry temporary network failures
                retryTimer = setTimeout(loadWindow, 5000);
            }
        };

        loadWindow();

        return () => {
            active = false;
            clearTimeout(retryTimer);
        };

    }, [
        predictionWindowKey,
        connectionStatus,
        isAuthenticated,
        user?.role,
        user?._id,
        user?.id,
        refresh
    ]);

    // Reset selection when prediction window changes
    useEffect(() => {
        setSelected("");
        setError("");
    }, [
        predictionWindowKey,
        user?._id,
        user?.id
    ]);

    const windowMatches =
        !!match &&
        windowData?.matchNumber === match.matchNumber &&
        windowData?.innings === match.innings &&
        windowData?.over === nextOver;

    const submitted =
        windowMatches && (windowData?.submitted ?? false);

    const canPredict =
        !!match &&
        isAuthenticated &&
        user?.role === "fan" &&
        windowData?.open &&
        windowMatches &&
        !submitted &&
        !submitting &&
        !loading &&
        connectionStatus === "connected" &&
        match.status === "live" &&
        match.wickets < 10 &&
        nextOver < match.totalOvers;

    // Submit prediction
    const handlePrediction = async () => {

        if (!selected || !canPredict) return;

        setSubmitting(true);
        setError("");

        try {

            const response = await submitPrediction({
                matchId: windowData.matchId,
                matchNumber: windowData.matchNumber,
                innings: windowData.innings,
                over: windowData.over,
                prediction: selected
            });

            const saved = response.prediction;

            setWindowData(previous => {

                if (
                    !previous ||
                    previous.matchNumber !== saved.matchNumber ||
                    previous.innings !== saved.innings ||
                    previous.over !== saved.over
                ) {
                    return previous;
                }

                return {
                    ...previous,
                    submitted: true,
                    prediction: saved.prediction
                };
            });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to submit prediction"
            );

        } finally {

            setSubmitting(false);
            setRefresh(previous => previous + 1);
        }
    };

    if (!match) return null;

    return (
        <section className="prediction-card">

            <div className="prediction-header">

                <h2>
                    <Target size={22} />
                    Predict the Next Over
                </h2>

                <span className="prediction-status">
                    {submitted
                        ? "SUBMITTED"
                        : canPredict
                            ? "OPEN"
                            : "LOCKED"}
                </span>

            </div>

            {!isAuthenticated ? (

                <p className="prediction-description">
                    <Link to="/login">Login</Link> to submit
                    predictions and earn points.
                </p>

            ) : user?.role !== "fan" ? (

                <p className="prediction-description">
                    Only fans can submit predictions.
                </p>

            ) : connectionStatus !== "connected" ? (

                <p className="prediction-description">
                    Waiting for live connection...
                </p>

            ) : loading ? (

                <p className="prediction-description">
                    Loading prediction window...
                </p>

            ) : windowData?.open && windowMatches ? (

                <p className="prediction-description">
                    How many runs will be scored in over{" "}
                    {windowData.over + 1}?
                </p>

            ) : (

                <p className="prediction-description">
                    No upcoming over available.
                </p>

            )}

            <div className="prediction-options">

                {options.map(option => (

                    <button
                        key={option.value}
                        className={`prediction-option ${
                            (submitted
                                ? windowData.prediction
                                : selected) === option.value
                                ? "selected"
                                : ""
                        }`}
                        onClick={() => setSelected(option.value)}
                        disabled={!canPredict}
                        aria-pressed={
                            (submitted
                                ? windowData.prediction
                                : selected) === option.value
                        }
                    >
                        <strong>{option.title}</strong>
                        <span>Runs</span>
                        <small>{option.description}</small>
                    </button>

                ))}

            </div>

            <button
                className="prediction-submit"
                onClick={handlePrediction}
                disabled={!selected || !canPredict}
            >

                {submitting ? (

                    "Submitting..."

                ) : submitted ? (

                    <>
                        <Lock size={18} />
                        Prediction Submitted
                    </>

                ) : (

                    <>
                        <Target size={18} />
                        Submit Prediction
                    </>

                )}

            </button>

            {submitted && (

                <p className="prediction-success">
                    Your prediction: {windowData.prediction} runs.
                </p>

            )}

            {error && (

                <p className="prediction-error">
                    {error}
                </p>

            )}

            <div className="prediction-rewards">

                <Trophy size={20} />

                <div>
                    <strong>Earn points for your predictions</strong>
                    <p>Correct: +10 points · Adjacent: +3 points</p>
                </div>

            </div>

        </section>
    );
}
