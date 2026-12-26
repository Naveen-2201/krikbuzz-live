
import { useState, useEffect } from "react";
import { Trophy, Medal, Users } from "lucide-react";

import { getLeaderboard } from "../services/leaderboardService";

import "../styles/leaderboard.css";

export default function Leaderboard() {

    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let active = true;
        let timer;

        const fetchLeaderboard = async () => {

            try {

                const data = await getLeaderboard();

                if (active) {
                    setPlayers(data);
                    setError("");
                }

            } catch (error) {

                if (active) {
                    setError(
                        "Unable to refresh leaderboard."
                    );
                }

            } finally {

                if (active) {

                    setLoading(false);

                    timer = setTimeout(
                        fetchLeaderboard,
                        5000
                    );
                }
            }
        };

        fetchLeaderboard();

        return () => {

            active = false;

            clearTimeout(timer);
        };

    }, []);

    return (
        <div className="leaderboard-page">

            <div className="leaderboard-heading">

                <Trophy size={42} />

                <h1>Fan Leaderboard</h1>

                <p>Predict. Earn points. Climb the rankings.</p>

                <span className="leaderboard-live-status">

                    <span className="leaderboard-live-dot"></span>

                    {loading
                        ? "Loading rankings..."
                        : error
                            ? "Refresh unavailable"
                            : "Live Rankings"}

                </span>

            </div>

            {loading && (

                <div className="leaderboard-loading">
                    Loading leaderboard...
                </div>

            )}

            {error && (

                <div className="leaderboard-error">
                    {error} Retrying automatically...
                </div>

            )}

            {!loading && !error && players.length === 0 && (

                <div className="leaderboard-empty">

                    <Trophy size={40} />

                    <h2>No rankings yet</h2>

                    <p>
                        Submit predictions and earn points
                        to appear on the leaderboard.
                    </p>

                </div>

            )}

            {players.length > 0 && (

                <>

                    <div className="top-players">

                        {players.slice(0, 3).map(player => (

                            <div
                                className={`player-card rank-${player.rank}`}
                                key={player.userId}
                            >

                                <Medal size={36} />

                                <span>Rank #{player.rank}</span>

                                <h2>{player.name}</h2>

                                <strong>
                                    {player.totalPoints}
                                </strong>

                                <p>Points</p>

                            </div>

                        ))}

                    </div>

                    <section className="ranking-card">

                        <h2>
                            <Users size={22} />
                            Overall Rankings
                        </h2>

                        <div className="ranking-table-wrapper">

                            <table className="ranking-table">

                                <thead>

                                    <tr>
                                        <th>Rank</th>
                                        <th>Fan</th>
                                        <th>Predictions</th>
                                        <th>Correct</th>
                                        <th>Points</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {players.map(player => (

                                        <tr key={player.userId}>

                                            <td>#{player.rank}</td>

                                            <td>{player.name}</td>

                                            <td>
                                                {player.totalPredictions}
                                            </td>

                                            <td>
                                                {player.correctPredictions}
                                            </td>

                                            <td className="ranking-points">
                                                {player.totalPoints}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </section>

                </>

            )}

        </div>
    );
}
