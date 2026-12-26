
const express = require("express");
const Prediction = require("../models/Prediction");

const router = express.Router();

router.get("/", async (req, res) => {

    try {

        const leaderboard = await Prediction.aggregate([

            {
                $match: {
                    status: "settled"
                }
            },

            {
                $group: {
                    _id: "$userId",

                    totalPoints: {
                        $sum: "$points"
                    },

                    totalPredictions: {
                        $sum: 1
                    },

                    correctPredictions: {
                        $sum: {
                            $cond: [
                                { $eq: ["$points", 10] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },

            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },

            {
                $unwind: "$user"
            },

            {
                $sort: {
                    totalPoints: -1,
                    correctPredictions: -1,
                    _id: 1
                }
            },

            {
                $limit: 100
            },

            {
                $project: {
                    _id: 0,
                    userId: "$_id",
                    name: "$user.name",
                    totalPoints: 1,
                    totalPredictions: 1,
                    correctPredictions: 1
                }
            }

        ]);

        const rankedLeaderboard = leaderboard.map(
            (user, index) => ({
                rank: index + 1,
                ...user
            })
        );

        return res.json(rankedLeaderboard);

    } catch (error) {

        console.error(
            "Leaderboard error:",
            error.message
        );

        return res.status(500).json({
            message: "Failed to fetch leaderboard"
        });
    }
});

module.exports = router;
