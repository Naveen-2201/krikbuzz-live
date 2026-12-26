import { useState, useEffect, useMemo } from "react";

import AIAssistant from "../components/AIAssistant";
import LiveChat from "../components/LiveChat";
import Prediction from "../components/Prediction";
import MatchStats from "../components/MatchStats";
import Scoreboard from "../components/Scoreboard";
import Commentary from "../components/Commentary";

import {
    getMatches,
    getMatchBalls
} from "../services/matchService";

import useLiveMatch from "../hooks/useLiveMatch";

import "../styles/home.css";

export default function Home() {

    const [match, setMatch] = useState(null);
    const [balls, setBalls] = useState([]);
    const [initialSeq, setInitialSeq] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const {
        connectionStatus,
        latestBall,
        liveBalls,
        commentaryUpdates,
        chatMessages
    } = useLiveMatch("demo", initialSeq);

    // Fetch initial match data
    useEffect(() => {

        let active = true;

        const fetchMatchData = async () => {

            try {

                const matches = await getMatches();

                const demoMatch = matches.find(
                    item => item.matchId === "demo"
                );

                if (!demoMatch) {
                    throw new Error("Demo match not found");
                }

                // Fetch current innings ball history
                const ballHistory = await getMatchBalls(
                    "demo",
                    0,
                    {
                        matchNumber: demoMatch.matchNumber,
                        innings: demoMatch.innings,
                        through: demoMatch.seq
                    }
                );

                const initialBalls = ballHistory.filter(
                    ball =>
                        ball.matchNumber === demoMatch.matchNumber &&
                        ball.innings === demoMatch.innings &&
                        ball.seq <= demoMatch.seq
                );

                if (active) {

                    setMatch(demoMatch);
                    setBalls(initialBalls);
                    setInitialSeq(demoMatch.seq);
                    setError("");

                }

            } catch (error) {

                console.error(error.message);

                if (active) {
                    setError("Unable to load match data.");
                }

            } finally {

                if (active) {
                    setLoading(false);
                }

            }
        };

        fetchMatchData();

        return () => {
            active = false;
        };

    }, []);

    // Update live scoreboard
    useEffect(() => {

        if (!latestBall) return;

        setMatch(previous => {

            if (!previous || latestBall.seq <= previous.seq) {
                return previous;
            }

            const newMatch =
                latestBall.matchNumber !== previous.matchNumber;

            const innings = latestBall.innings;

            const battingTeam =
                latestBall.battingTeam ??
                (innings === 1
                    ? previous.teamA
                    : previous.teamB);

            const bowlingTeam =
                latestBall.bowlingTeam ??
                (innings === 1
                    ? previous.teamB
                    : previous.teamA);

            const firstInningsRuns =
                latestBall.firstInningsRuns ??
                (
                    newMatch
                        ? 0
                        : previous.innings === 1 && innings === 2
                            ? previous.runs
                            : previous.firstInningsRuns || 0
                );

            const target =
                latestBall.target ??
                (innings === 2 ? firstInningsRuns + 1 : 0);

            const totalOvers =
                latestBall.totalOvers ?? previous.totalOvers;

            const legalBalls = latestBall.legalBalls;

            const overs =
                `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

            const runRate = legalBalls === 0
                ? 0
                : Number(
                    (latestBall.totalRuns * 6 / legalBalls).toFixed(2)
                );

            const completed =
                innings === 2 &&
                (
                    latestBall.totalRuns >= target ||
                    latestBall.totalWickets >= 10 ||
                    legalBalls >= totalOvers * 6
                );

            return {
                ...previous,
                seq: latestBall.seq,
                matchNumber: latestBall.matchNumber,
                innings,
                battingTeam,
                bowlingTeam,
                runs: latestBall.totalRuns,
                wickets: latestBall.totalWickets,
                legalBalls,
                totalOvers,
                overs,
                runRate,
                firstInningsRuns,
                target,
                status: latestBall.status ??
                    (completed ? "completed" : "live")
            };

        });

    }, [latestBall]);

    // Merge initial balls, live balls and AI commentary
    const currentBalls = useMemo(() => {

        if (!match) return [];

        const merged = new Map();

        [...balls, ...liveBalls].forEach(ball => {

            if (
                ball.matchNumber === match.matchNumber &&
                ball.innings === match.innings
            ) {

                merged.set(ball.seq, {
                    ...ball,
                    commentary:
                        commentaryUpdates[ball.seq] ??
                        ball.commentary
                });

            }

        });

        return Array.from(merged.values()).sort(
            (a, b) => a.seq - b.seq
        );

    }, [balls, liveBalls, match, commentaryUpdates]);

    // Loading screen
    if (loading) {

        return (
            <div className="match-loading">

                <div className="loading-spinner"></div>

                <h2>Loading Live Match...</h2>

                <p>Fetching match data from the server</p>

            </div>
        );

    }

    // Error screen
    if (error) {

        return (
            <div className="match-error">

                <h2>Unable to Load Match</h2>

                <p>{error}</p>

                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>

            </div>
        );

    }

    // Main dashboard
    return (

        <div className="home-page">

            <div className={`connection-status ${connectionStatus}`}>

                <span className="connection-dot"></span>

                {connectionStatus === "connected"
                    ? "Live connection established"
                    : connectionStatus === "reconnecting"
                        ? "Reconnecting to live match..."
                        : "Connecting to live match..."}

            </div>

            <Scoreboard match={match} />

            <div className="dashboard-grid">

                <div className="dashboard-main">

                    <Commentary balls={currentBalls} />

                    <MatchStats balls={currentBalls} />

                </div>

                <div className="dashboard-sidebar">

                    <Prediction
                        match={match}
                        balls={currentBalls}
                        connectionStatus={connectionStatus}
                    />

                    <LiveChat
                        matchId="demo"
                        liveMessages={chatMessages}
                        connectionStatus={connectionStatus}
                    />

                    <AIAssistant />

                </div>

            </div>

            <footer className="home-footer">

                <h3>Krikbuzz Live</h3>

                <p>
                    Live Cricket · Fan Predictions · AI Insights
                </p>

                <span>
                    Simulated cricket match experience
                </span>

            </footer>

        </div>

    );
}