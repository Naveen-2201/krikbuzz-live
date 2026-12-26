
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const generateAIResponse = async (prompt) => {
    try {
        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
            contents: prompt
        });

        return response.text;
    } catch (error) {
        console.error("Gemini AI error:", error.message);
        return null;
    }
};

module.exports = { generateAIResponse };
