
import { Activity, Clock, TrendingUp } from "lucide-react";
import "../styles/scoreboard.css";

export default function Scoreboard({ match }) {
    if (!match) {
        return <div className="scoreboard">Loading match...</div>;
    }

    const teamFlags = {
        India: "🇮🇳",
        Australia: "🇦🇺"
    };

    return (
        <section className="scoreboard">

            <div className="scoreboard-header">
                <span className="live-badge">
                    <span className="live-dot"></span>
                    {match.status === "completed" ? "COMPLETED" : "LIVE"}
                </span>

                <span className="match-type">
                    T20 · Demo Match {match.matchNumber}
                </span>
            </div>

            <h2 className="match-title">
                {match.teamA} vs {match.teamB}
            </h2>

            <div className="teams-container">

                <div className="team">
                    <span className="team-flag">
                        {teamFlags[match.battingTeam] || "🏏"}
                    </span>

                    <h3>{match.battingTeam}</h3>
                    <span className="batting-label">BATTING</span>
                </div>

                <div className="score-section">
                    <div className="main-score">
                        {match.runs}/{match.wickets}
                    </div>

                    <div className="overs">
                        ({match.overs} / {match.totalOvers} overs)
                    </div>
                </div>

                <div className="team">
                    <span className="team-flag">
                        {teamFlags[match.bowlingTeam] || "🏏"}
                    </span>

                    <h3>{match.bowlingTeam}</h3>
                    <span className="bowling-label">BOWLING</span>
                </div>

            </div>

            <div className="score-stats">

                <div className="stat-item">
                    <TrendingUp size={20} />
                    <span>Run Rate</span>
                    <strong>{match.runRate}</strong>
                </div>

                <div className="stat-item">
                    <Activity size={20} />
                    <span>Innings</span>
                    <strong>{match.innings}</strong>
                </div>

                <div className="stat-item">
                    <Clock size={20} />
                    <span>Balls Remaining</span>
                    <strong>
                        {Math.max(
                            0,
                            match.totalOvers * 6 - match.legalBalls
                        )}
                    </strong>
                </div>

            </div>

            {match.innings === 2 && (
                <div className="target-info">
                    Target: {match.target} runs
                    {" · "}
                    {Math.max(0, match.target - match.runs)}
                    {" runs needed"}
                </div>
            )}

        </section>
    );
}
