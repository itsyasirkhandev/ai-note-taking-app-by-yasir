import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const summarizeText = async (text: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Summarize the following note concisely. Focus on the key points and action items. Output should be a short paragraph or a few bullet points:\n\n---\n\n${text}`,
        });
        return response.text;
    } catch (error) {
        console.error("Error summarizing text:", error);
        return "Error: Could not summarize the text.";
    }
};

export const improveText = async (text: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Review and improve the following text for clarity, grammar, and style. Only output the improved text without any of your own commentary or preamble:\n\n---\n\n${text}`,
        });
        return response.text;
    } catch (error) {
        console.error("Error improving text:", error);
        return "Error: Could not improve the text.";
    }
};

export const brainstormIdeas = async (text: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Brainstorm ideas related to the following topic or text. Provide a creative and diverse list of ideas as a bulleted list (using '*' for bullets):\n\n---\n\n${text}`,
        });
        return response.text;
    } catch (error) {
        console.error("Error brainstorming ideas:", error);
        return "Error: Could not brainstorm ideas.";
    }
};

export const translateText = async (text: string, language: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Translate the following text to ${language}. Only output the translated text without any of your own commentary or preamble:\n\n---\n\n${text}`,
        });
        return response.text;
    } catch (error) {
        console.error("Error translating text:", error);
        return `Error: Could not translate the text to ${language}.`;
    }
};

export const askAnything = async (text: string, question: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Based on the following text, answer the user's question.\n\n--- TEXT ---\n${text}\n\n--- QUESTION ---\n${question}\n\n--- ANSWER ---\n`,
        });
        return response.text;
    } catch (error) {
        console.error("Error with 'Ask AI' feature:", error);
        return `Error: Could not process your request.`;
    }
};
