
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

import {
    ShieldCheck,
    Activity,
    Database,
    Wifi,
    Play,
    Bot,
    Settings
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { simulateBall } from "../services/adminService";
import { getMatches } from "../services/matchService";
import api from "../services/api";

import "../styles/admin.css";

export default function Admin() {

    const {
        isAuthenticated,
        isAdmin,
        loading: authLoading
    } = useAuth();

    const [match, setMatch] = useState(null);
    const [simulatedBalls, setSimulatedBalls] = useState(0);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [simulating, setSimulating] = useState(false);

    const [apiStatus, setApiStatus] = useState("Checking...");
    const [dbStatus, setDbStatus] = useState("Checking...");

    // Fetch live system status and match data
    useEffect(() => {

        if (authLoading || !isAuthenticated || !isAdmin) {
            return;
        }

        let active = true;
        let timer;

        const fetchStatus = async () => {

            try {

                const response = await api.get("/health");

                if (active) {
                    setApiStatus(
                        response.data.status === "ok"
                            ? "Online"
                            : "Unavailable"
                    );
                }

            } catch (error) {

                if (active) {
                    setApiStatus("Unavailable");
                }
            }

            try {

                const matches = await getMatches();

                const demoMatch = matches.find(
                    item => item.matchId === "demo"
                );

                if (active) {

                    setDbStatus("Connected");

                    if (demoMatch) {

                        setMatch(previous => {

                            if (
                                previous &&
                                previous.seq > demoMatch.seq
                            ) {
                                return previous;
                            }

                            return demoMatch;
                        });
                    }
                }

            } catch (error) {

                if (active) {
                    setDbStatus("Unavailable");
                }

            } finally {

                if (active) {
                    timer = setTimeout(fetchStatus, 5000);
                }
            }
        };

        fetchStatus();

        return () => {

            active = false;

            clearTimeout(timer);
        };

    }, [authLoading, isAuthenticated, isAdmin]);

    // Trigger an actual ball simulation
    const handleSimulate = async () => {

        if (!isAdmin || simulating) return;

        setSimulating(true);
        setMessage("");
        setError("");

        try {

            const response = await simulateBall();

            const ball = response.ball;

            setSimulatedBalls(previous => previous + 1);

            setMessage(
                `Ball ${ball.seq} simulated successfully! ` +
                `Score: ${ball.totalRuns}/${ball.totalWickets}`
            );

            // Refresh match statistics
            try {

                const matches = await getMatches();

                const demoMatch = matches.find(
                    item => item.matchId === "demo"
                );

                if (demoMatch) {

                    setMatch(previous => {

                        if (
                            previous &&
                            previous.seq > demoMatch.seq
                        ) {
                            return previous;
                        }

                        return demoMatch;
                    });
                }

            } catch (error) {

                setDbStatus("Unavailable");
            }

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to simulate ball. Please try again."
            );

        } finally {

            setSimulating(false);
        }
    };

    // Wait until authentication is checked
    if (authLoading) {

        return (
            <div className="admin-loading">
                Checking admin access...
            </div>
        );
    }

    // Prevent unauthenticated access
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Prevent fan accounts from accessing admin dashboard
    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    const services = [
        {
            name: "Backend API",
            icon: Activity,
            status: apiStatus
        },
        {
            name: "MongoDB Database",
            icon: Database,
            status: dbStatus
        },
        {
            name: "WebSocket Server",
            icon: Wifi,
            status: "Not checked"
        },
        {
            name: "Gemini AI",
            icon: Bot,
            status: "Not checked"
        }
    ];

    return (
        <div className="admin-page">

            <div className="admin-heading">

                <ShieldCheck size={42} />

                <h1>Admin Dashboard</h1>

                <p>Manage and monitor Krikbuzz Live</p>

                <span className="admin-badge">
                    AUTHORIZED ADMIN
                </span>

            </div>

            <section className="admin-card">

                <h2>
                    <Activity size={22} />
                    System Status
                </h2>

                <div className="system-grid">

                    {services.map(service => {

                        const Icon = service.icon;

                        const statusClass =
                            service.status === "Online" ||
                            service.status === "Connected"
                                ? "online"
                                : service.status === "Unavailable"
                                    ? "offline"
                                    : "neutral";

                        return (

                            <div
                                className="system-item"
                                key={service.name}
                            >

                                <Icon size={28} />

                                <h3>{service.name}</h3>

                                <span
                                    className={`system-status ${statusClass}`}
                                >
                                    {service.status}
                                </span>

                            </div>

                        );
                    })}

                </div>

            </section>

            <section className="admin-card">

                <h2>
                    <Settings size={22} />
                    Match Controls
                </h2>

                <div className="admin-match-info">

                    <div>
                        <span>Current Match</span>
                        <strong>
                            {match
                                ? `${match.teamA} vs ${match.teamB}`
                                : "Loading..."}
                        </strong>
                    </div>

                    <div>
                        <span>Match ID</span>
                        <strong>
                            {match?.matchId || "demo"}
                        </strong>
                    </div>

                    <div>
                        <span>Match Number</span>
                        <strong>
                            {match?.matchNumber ?? "--"}
                        </strong>
                    </div>

                    <div>
                        <span>Current Score</span>
                        <strong>
                            {match
                                ? `${match.runs}/${match.wickets}`
                                : "--"}
                        </strong>
                    </div>

                    <div>
                        <span>Current Overs</span>
                        <strong>
                            {match?.overs ?? "--"}
                        </strong>
                    </div>

                    <div>
                        <span>Run Rate</span>
                        <strong>
                            {match?.runRate ?? "--"}
                        </strong>
                    </div>

                    <div>
                        <span>Latest Sequence</span>
                        <strong>
                            {match?.seq ?? "--"}
                        </strong>
                    </div>

                    <div>
                        <span>Match Status</span>
                        <strong>
                            {match?.status?.toUpperCase() || "--"}
                        </strong>
                    </div>

                    <div>
                        <span>Manual Balls This Session</span>
                        <strong>{simulatedBalls}</strong>
                    </div>

                </div>

                <div className="simulation-control">

                    <h3>Manual Ball Simulation</h3>

                    <p>
                        Trigger the next delivery manually.
                        Connected fans will receive the update
                        through WebSocket.
                    </p>

                    <button
                        className="simulate-btn"
                        onClick={handleSimulate}
                        disabled={simulating}
                    >

                        <Play size={20} />

                        {simulating
                            ? "Simulating..."
                            : "Simulate Next Ball"}

                    </button>

                    {message && (

                        <p className="admin-success">
                            {message}
                        </p>

                    )}

                    {error && (

                        <p className="admin-error">
                            {error}
                        </p>

                    )}

                </div>

            </section>

            <div className="admin-notice">

                <ShieldCheck size={20} />

                <p>
                    This dashboard is restricted to authorized
                    administrators. Manual simulation requests
                    are protected by JWT authentication and
                    backend role-based authorization.
                </p>

            </div>

        </div>
    );
}
