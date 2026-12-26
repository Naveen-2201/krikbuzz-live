
const userRequests = new Map();

const WINDOW_MS = 10000;
const MAX_MESSAGES = 5;

const chatRateLimit = (req, res, next) => {

    const userId = req.user._id.toString();
    const now = Date.now();

    let timestamps = userRequests.get(userId) || [];

    timestamps = timestamps.filter(
        time => now - time < WINDOW_MS
    );

    if (timestamps.length >= MAX_MESSAGES) {

        const retryAfter = Math.ceil(
            (WINDOW_MS - (now - timestamps[0])) / 1000
        );

        res.set("Retry-After", String(retryAfter));

        return res.status(429).json({
            message: "Too many messages. Please wait.",
            retryAfter
        });
    }

    timestamps.push(now);

    userRequests.set(userId, timestamps);

    next();
};

setInterval(() => {

    const now = Date.now();

    for (const [userId, timestamps] of userRequests) {

        const active = timestamps.filter(
            time => now - time < WINDOW_MS
        );

        if (active.length === 0) {
            userRequests.delete(userId);
        } else {
            userRequests.set(userId, active);
        }
    }

}, 60000).unref();

module.exports = chatRateLimit;
