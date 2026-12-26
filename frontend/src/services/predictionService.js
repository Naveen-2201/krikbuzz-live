import api from "./api";

export const getPredictionWindow = async () => {

    const response = await api.get("/predictions/window");

    return response.data;
};

export const submitPrediction = async (predictionData) => {

    const response = await api.post(
        "/predictions",
        predictionData
    );

    return response.data;
};