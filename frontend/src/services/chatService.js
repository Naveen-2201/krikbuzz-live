import api from "./api";

export const getChatMessages = async (matchId) => {

    const response = await api.get(`/chat/${matchId}`);

    return response.data;
};

export const sendChatMessage = async (matchId, message) => {

    const response = await api.post("/chat", {
        matchId,
        message
    });

    return response.data;
};