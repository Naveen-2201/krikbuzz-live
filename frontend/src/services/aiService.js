import api from "./api";

export const askAI = async (matchId, question) => {

    const response = await api.post("/ai/ask", {
        matchId,
        question
    });

    return response.data;
};