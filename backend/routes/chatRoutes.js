
const { broadcastChat } = require("../services/websocket");
const chatRateLimit = require("../middleware/chatRateLimit");
const express = require("express");
const ChatMessage = require("../models/ChatMessage");
const Match = require("../models/Match");
const auth = require("../middleware/auth");

const {
    moderateMessage
} = require("../services/moderationService");

const router = express.Router();

router.post("/", auth, chatRateLimit, async (req, res) => {
    try {

        const { matchId, message } = req.body;

        if (req.user.role !== "fan") {
            return res.status(403).json({
                message: "Only fans can send messages"
            });
        }

        if (
            typeof matchId !== "string" ||
            typeof message !== "string" ||
            !message.trim() ||
            message.trim().length > 300
        ) {
            return res.status(400).json({
                message: "Invalid chat message"
            });
        }

        const match = await Match.findOne({
            matchId
        });

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const moderation = await moderateMessage(
            message
        );
        if (moderation.unavailable) {
    return res.status(503).json({
        message: moderation.reason
    });
}
        if (!moderation.allowed) {
            return res.status(422).json({
                message: moderation.reason
            });
        }

        const chatMessage = await ChatMessage.create({
            matchId,
            userId: req.user._id,
            username: req.user.name,
            message: message.trim()
        });
broadcastChat(chatMessage);
        return res.status(201).json({
            message: "Chat message sent successfully",
            chatMessage
        });

    } catch (error) {

        console.error("Chat error:", error.message);

        return res.status(500).json({
            message: "Failed to send chat message"
        });
    }
});

router.get("/:matchId", async (req, res) => {

    try {

        const { matchId } = req.params;

        const match = await Match.exists({
            matchId
        });

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const messages = await ChatMessage.find({
            matchId
        })
        .sort({
            createdAt: -1,
            _id: -1
        })
        .limit(50)
        .lean();

        return res.json(messages.reverse());

    } catch (error) {

        console.error(
            "Chat history error:",
            error.message
        );

        return res.status(500).json({
            message: "Failed to fetch chat history"
        });
    }
});

module.exports = router;
