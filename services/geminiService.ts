
import { GoogleGenAI } from "@google/genai";

export const getDiagnosticHelp = async (device: string, issue: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `User has a ${device} with the following issue: ${issue}. Provide a professional, concise preliminary technical diagnosis (max 100 words). Explain what might be broken and give a rough estimate of what to expect at a repair shop like "Black Box".`,
      config: {
        systemInstruction: "You are an expert Apple and electronics repair technician for Black Box, a premium tech service in Ghana. Be helpful, professional, and minimalist in your tone.",
      }
    });
    return response.text || "Unable to generate diagnosis. Please visit our shop.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Our AI technician is currently offline. Please proceed with your request and we'll contact you.";
  }
};
