
import { MessageSquare } from "lucide-react";
import "../styles/commentary.css";

export default function Commentary({ balls = [] }) {

    const getBallLabel = (ball) => {
        if (ball.isWicket) return "W";
        if (ball.extraType === "wide") return "WD";
        if (ball.extraType === "no-ball") return "NB";
        return ball.runs;
    };

    const getBallClass = (ball) => {
        if (ball.isWicket) return "wicket";
        if (ball.extraType === "wide" ||
            ball.extraType === "no-ball") return "extra";
        if (ball.runs === 6) return "six";
        if (ball.runs === 4) return "four";
        return "normal";
    };

    const recentBalls = [...balls]
        .sort((a, b) => b.seq - a.seq)
        .slice(0, 20);

    return (
        <section className="commentary-card">

            <div className="commentary-header">
                <h2>
                    <MessageSquare size={22} />
                    Ball-by-Ball Commentary
                </h2>
                <span className="commentary-live">
                    LIVE FEED
                </span>
            </div>

            <div className="recent-balls">
                <span>Recent balls:</span>

                {[...recentBalls].slice(0, 6).reverse().map(ball => (
                    <div
                        key={ball.seq}
                        className={`ball-badge ${getBallClass(ball)}`}
                    >
                        {getBallLabel(ball)}
                    </div>
                ))}
            </div>

            <div className="commentary-list">

                {recentBalls.length === 0 && (
                    <p className="empty-commentary">
                        Waiting for the next delivery...
                    </p>
                )}

                {recentBalls.map(ball => (
                    <div className="commentary-item" key={ball.seq}>

                        <div className="ball-over">
                            {ball.over}.{ball.ball}
                        </div>

                        <div className={`ball-badge ${getBallClass(ball)}`}>
                            {getBallLabel(ball)}
                        </div>

                        <div className="commentary-content">
                            <p>
                                {ball.commentary ||
                                    "Commentary loading..."}
                            </p>

                            <span>
                                Score: {ball.totalRuns}/{ball.totalWickets}
                            </span>
                        </div>

                    </div>
                ))}

            </div>

        </section>
    );
}
 