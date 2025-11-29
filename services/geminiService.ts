import { GoogleGenAI, Type } from "@google/genai";
import { Question, LearningPath, ConceptNode } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Quiz Generation ---

export const generateQuiz = async (topic: string, difficulty: string): Promise<Question[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a ${difficulty} level quiz about ${topic}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING, description: "The question text" },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING }, 
                description: "Array of 4 possible answers" 
              },
              correctIndex: { type: Type.INTEGER, description: "Index of the correct option (0-3)" },
              explanation: { type: Type.STRING, description: "Short explanation of why the answer is correct" }
            },
            required: ["id", "text", "options", "correctIndex", "explanation"]
          }
        }
      }
    });

    const json = response.text ? JSON.parse(response.text) : [];
    return json;
  } catch (error) {
    console.error("Failed to generate quiz:", error);
    // Fallback mock data if API fails or key is missing
    return [
      {
        id: "mock-1",
        text: `What is a key feature of ${topic}? (Mock)`,
        options: ["Scalability", "Colors", "Taste", "Sound"],
        correctIndex: 0,
        explanation: "Scalability is crucial in this context."
      }
    ];
  }
};

// --- Knowledge Map Generation ---

export const generateKnowledgeMap = async (topic: string): Promise<{ nodes: ConceptNode[], edges: {source: string, target: string}[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a concept dependency map for the topic: ${topic}. Identify key concepts and their prerequisites.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  description: { type: Type.STRING },
                  masteryLevel: { type: Type.INTEGER, description: "Estimated initial difficulty 0-100" }
                },
                required: ["id", "label", "description", "masteryLevel"]
              }
            },
            edges: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  source: { type: Type.STRING },
                  target: { type: Type.STRING }
                },
                required: ["source", "target"]
              }
            }
          },
          required: ["nodes", "edges"]
        }
      }
    });

    return response.text ? JSON.parse(response.text) : { nodes: [], edges: [] };
  } catch (error) {
    console.error("Failed to generate map:", error);
    return { nodes: [], edges: [] };
  }
};

// --- Learning Path Generation ---

export const generateLearningPath = async (topic: string, duration: string): Promise<LearningPath> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create a step-by-step learning path for ${topic} that spans ${duration}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  completed: { type: Type.BOOLEAN },
                  type: { type: Type.STRING, enum: ["video", "article", "quiz", "project"] }
                },
                required: ["id", "title", "description", "duration", "type"]
              }
            }
          },
          required: ["topic", "steps"]
        }
      }
    });

    const path = response.text ? JSON.parse(response.text) : null;
    // Ensure completed defaults to false if AI hallucinates it true
    if (path && path.steps) {
        path.steps = path.steps.map((s: any) => ({...s, completed: false}));
    }
    return path;
  } catch (error) {
    console.error("Failed to generate path:", error);
    return { topic, steps: [] };
  }
};
