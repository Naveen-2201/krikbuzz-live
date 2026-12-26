import api from "./api";

export const simulateBall = async () => {

    const response = await api.post("/admin/simulate");

    return response.data;
};