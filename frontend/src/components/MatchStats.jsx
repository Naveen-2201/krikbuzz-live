
import { BarChart3 } from "lucide-react";
import "../styles/matchStats.css";

export default function MatchStats({ balls = [] }) {
    const fours = balls.filter(b => b.runs === 4).length;

    const sixes = balls.filter(b => b.runs === 6).length;

    const dotBalls = balls.filter(
        b => b.isLegal !== false &&
        b.runs === 0 &&
        (b.extras || 0) === 0
    ).length;

    const extras = balls.reduce(
        (total, b) => total + (b.extras || 0), 0
    );

    const stats = [
        { label: "Fours", value: fours, color: "#60a5fa" },
        { label: "Sixes", value: sixes, color: "#22c55e" },
        { label: "Dot Balls", value: dotBalls, color: "#94a3b8" },
        { label: "Extras", value: extras, color: "#eab308" }
    ];

    const distribution = [0, 1, 2, 3, 4, 6].map(run => ({
        run,
        count: balls.filter(
            b => b.runs === run && b.isLegal !== false
        ).length
    }));

    const maxCount = Math.max(
        1,
        ...distribution.map(item => item.count)
    );

    return (
        <section className="match-stats-card">

            <h2 className="stats-heading">
                <BarChart3 size={22} />
                Match Statistics
            </h2>

            <div className="stats-grid">
                {stats.map(stat => (
                    <div className="stats-box" key={stat.label}>
                        <strong style={{ color: stat.color }}>
                            {stat.value}
                        </strong>
                        <span>{stat.label}</span>
                    </div>
                ))}
            </div>

            <h3 className="distribution-title">
                Run Distribution
            </h3>

            <div className="distribution-chart">
                {distribution.map(item => (
                    <div className="distribution-row" key={item.run}>

                        <span className="run-label">
                            {item.run} {item.run === 1 ? "run" : "runs"}
                        </span>

                        <div className="bar-track">
                            <div
                                className="bar-fill"
                                style={{
                                    width: `${item.count / maxCount * 100}%`
                                }}
                            />
                        </div>

                        <strong>{item.count}</strong>

                    </div>
                ))}
            </div>

        </section>
    );
}
