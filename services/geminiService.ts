
import { GoogleGenAI, Type } from "@google/genai";
import { Expense, AiInsight, MinimizationPlan, MinimizationAction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialInsights = async (expenses: Expense[]): Promise<AiInsight[]> => {
  if (expenses.length < 3) return [{ type: 'tip', message: 'Add more expenses to get personalized AI insights!' }];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze these expenses for patterns, anomalies, and optimization opportunities. Provide 3-4 concise, high-impact financial insights. 
      Expenses: ${JSON.stringify(expenses)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: {
                type: Type.STRING,
                description: "The type of insight: saving, warning, tip, or praise",
                enum: ["saving", "warning", "tip", "praise"]
              },
              message: {
                type: Type.STRING,
                description: "A data-driven, actionable financial advice message"
              }
            },
            required: ["type", "message"]
          }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Gemini Error:", error);
    return [{ type: 'warning', message: 'The AI advisor is currently offline. Retrying soon.' }];
  }
};

export const getSubscriptionAudit = async (expenses: Expense[]): Promise<MinimizationAction[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Identify all likely recurring subscriptions or memberships in this transaction history. Evaluate each for potential necessity and suggest savings.
      Data: ${JSON.stringify(expenses)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "The name of the service/subscription" },
              description: { type: Type.STRING, description: "Why it was flagged and a recommendation" },
              estimatedMonthlySaving: { type: Type.NUMBER },
              impact: { type: Type.STRING, enum: ["low", "medium", "high"] },
              category: { type: Type.STRING }
            },
            required: ["title", "description", "estimatedMonthlySaving", "impact", "category"]
          }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Subscription Audit Error:", error);
    return [];
  }
};

export const askAiAssistant = async (expenses: Expense[], question: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are SpendWise AI, an elite financial analyst. Analyze the user's transaction data to answer their query with precision and strategic depth.
      Data: ${JSON.stringify(expenses)}
      Query: ${question}`,
      config: {
        temperature: 0.4, // Lower temperature for more analytical consistency
      }
    });
    return response.text || "Analysis failed. Please try a more specific query.";
  } catch (error) {
    console.error("AI Assistant Error:", error);
    return "Neural connection failed. Please retry your request.";
  }
};

export const getMinimizationPlan = async (expenses: Expense[]): Promise<MinimizationPlan | null> => {
  if (expenses.length < 5) return null;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `You are a specialized financial efficiency engine. Conduct a deep-tissue audit of the provided transaction history. Identify specific, actionable actions to reduce monthly burn by at least 15%. Focus on category bloat and unnecessary recurring costs.
      Data: ${JSON.stringify(expenses)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Strategic overview of the optimization path." },
            totalPotentialSaving: { type: Type.NUMBER, description: "Aggregate monthly saving potential." },
            actions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  estimatedMonthlySaving: { type: Type.NUMBER },
                  impact: { type: Type.STRING, enum: ["low", "medium", "high"] },
                  category: { type: Type.STRING }
                },
                required: ["title", "description", "estimatedMonthlySaving", "impact", "category"]
              }
            }
          },
          required: ["summary", "actions", "totalPotentialSaving"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Optimizer Error:", error);
    return null;
  }
};
