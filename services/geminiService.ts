
import { GoogleGenAI } from "@google/genai";
import { GroundingSource } from "../types";

// Get market insights using Google Search grounding
export const getMarketInsights = async (location: string): Promise<{ text: string; sources: GroundingSource[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `What are the current real estate trends, average prices, and future growth prospects for lands and plots in ${location}? Provide a concise summary for an investor.`,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  // Extract grounding chunks for display as per guidelines
  const sources: GroundingSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.map((chunk: any) => ({
      title: chunk.web?.title,
      uri: chunk.web?.uri,
    }))
    .filter((s: any) => s.uri) || [];

  return {
    text: response.text || "No insights found.",
    sources,
  };
};

// Get neighborhood analysis using Google Maps grounding
export const getNeighborhoodAnalysis = async (lat: number, lng: number): Promise<{ text: string; sources: GroundingSource[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Analyze the neighborhood at coordinates ${lat}, ${lng}. List nearby amenities like schools, hospitals, transit hubs, and parks. Tell me why this is a good place to buy land.`,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: lat,
            longitude: lng
          }
        }
      }
    },
  });

  // Extract maps grounding chunks as per guidelines
  const sources: GroundingSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.map((chunk: any) => ({
      title: chunk.maps?.title || "View on Google Maps",
      uri: chunk.maps?.uri,
    }))
    .filter((s: any) => s.uri) || [];

  return {
    text: response.text || "No neighborhood data found.",
    sources,
  };
};

// Chat assistant with history and search grounding
export const getChatResponse = async (history: any[], userMessage: string): Promise<{ text: string; sources: GroundingSource[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    history: history,
    config: {
      systemInstruction: "You are a friendly and expert Real Estate Assistant for EstateVision AI. Help customers find plots and lands, explain real estate terminology, and discuss market trends. Always encourage them to contact us via WhatsApp for site visits.",
      tools: [{ googleSearch: {} }],
    }
  });

  const response = await chat.sendMessage({ message: userMessage });
  
  // Extract grounding sources from search results
  const sources: GroundingSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.map((chunk: any) => ({
      title: chunk.web?.title,
      uri: chunk.web?.uri,
    }))
    .filter((s: any) => s.uri) || [];

  return {
    text: response.text || "I'm having trouble responding right now.",
    sources
  };
};