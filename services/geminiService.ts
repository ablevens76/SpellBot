import { GoogleGenAI, Tool } from "@google/genai";
import { ChatMessage, ToolConfig } from "../types";

// Using gemini-2.5-flash as the robust standard model
const MODEL_NAME = "gemini-2.5-flash";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is not defined in environment variables.");
  }
  return new GoogleGenAI({ apiKey });
};

export const sendMessageToGemini = async (
  history: ChatMessage[],
  newMessage: string,
  toolConfig: ToolConfig
): Promise<string> => {
  const client = getClient();
  
  // Construct the tools array based on config
  const tools: Tool[] = [];
  if (toolConfig.googleSearch) {
    tools.push({ googleSearch: {} });
  }
  if (toolConfig.codeExecution) {
    tools.push({ codeExecution: {} });
  }

  // Format history for the API
  const contents = history.map((msg) => ({
    role: msg.role,
    parts: [{ text: msg.text }],
  }));

  // Add the new message
  contents.push({
    role: "user",
    parts: [{ text: newMessage }],
  });

  try {
    const response = await client.models.generateContent({
      model: MODEL_NAME,
      contents: contents,
      config: {
        tools: tools.length > 0 ? tools : undefined,
      }
    });

    let text = response.text || "";

    // Fallback if empty (e.g. purely functional call without text, though rare in this context)
    if (!text && response.candidates && response.candidates.length > 0) {
        const parts = response.candidates[0].content.parts;
        text = parts.map(p => p.text || "").join("\n");
    }

    return text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const calculateTotalTokens = (history: ChatMessage[], currentInput: string): number => {
  // Rough estimation: 1 token ~= 4 chars.
  // We sum up the entire history plus the current input buffer
  const historyText = history.map(h => h.text).join("");
  const totalText = historyText + currentInput;
  return Math.ceil(totalText.length / 4);
};