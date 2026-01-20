
import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysis } from "../types";

const API_KEY = process.env.API_KEY || "";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  async analyzeScene(base64Image: string): Promise<AIAnalysis> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image.split(',')[1],
              },
            },
            {
              text: "Analyze this party scene. Is there a high-energy or emotional moment happening (people laughing, dancing, hugging, cutting cake)? Provide a JSON response evaluating if we should auto-capture this moment.",
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isMomentWorthy: { type: Type.BOOLEAN },
              score: { type: Type.NUMBER, description: "0-100 score of how good the moment is" },
              reason: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestedZoom: { type: Type.NUMBER, description: "Digital zoom factor (1.0 to 3.0)" }
            },
            required: ["isMomentWorthy", "score", "reason", "tags", "suggestedZoom"]
          }
        }
      });

      return JSON.parse(response.text.trim());
    } catch (error) {
      console.error("AI Analysis Error:", error);
      return {
        isMomentWorthy: false,
        score: 0,
        reason: "Analysis failed",
        tags: [],
        suggestedZoom: 1.0
      };
    }
  }

  async generateHighlightReel(prompt: string, images: string[]) {
    // Note: Veo generation can take a few minutes.
    // For this prototype, we'll return a promise that simulate the operation.
    try {
      // In a real app, we'd send these to Veo.
      // Here we simulate the request structure.
      const operation = await this.ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `A cinematic party highlight video with music: ${prompt}`,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });
      return operation;
    } catch (error) {
      console.error("Video Generation Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
