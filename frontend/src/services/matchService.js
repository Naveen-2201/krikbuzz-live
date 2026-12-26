
import api from "./api";

// Get all matches
export const getMatches = async () => {
    const response = await api.get("/matches");
    return response.data;
};

// Get ball history with optional filters
export const getMatchBalls = async (
    matchId,
    since = 0,
    filters = {}
) => {
    const response = await api.get(
        `/matches/${matchId}/balls`,
        {
            params: {
                since,
                ...filters
            }
        }
    );

    return response.data;
};
