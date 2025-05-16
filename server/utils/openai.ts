import OpenAI from "openai";
import { storage } from "../storage";

/**
 * Creates an OpenAI client instance for a specific user
 * This allows each user to use their own API key
 */
export async function createOpenAIClientForUser(userId: number): Promise<OpenAI | null> {
  // Get the user's AI configuration
  const aiConfig = await storage.getAiConfig(userId);
  
  // Check if AI is enabled and the user has configured an API key
  if (!aiConfig || !aiConfig.isEnabled || !aiConfig.openaiApiKey) {
    return null;
  }
  
  // Create a new OpenAI client with the user's API key
  return new OpenAI({ 
    apiKey: aiConfig.openaiApiKey
  });
}

/**
 * Improves message text using AI
 */
export async function improveMessageText(userId: number, text: string, improvement: "grammar" | "tone" | "clarity"): Promise<string> {
  const openai = await createOpenAIClientForUser(userId);
  
  if (!openai) {
    // Return original text if AI is not available
    return text;
  }
  
  try {
    let prompt = "";
    
    switch (improvement) {
      case "grammar":
        prompt = `Correct any grammatical errors in the following text, but maintain the original meaning and tone:\n\n${text}`;
        break;
      case "tone":
        prompt = `Rewrite the following text to be more professional while maintaining the original meaning:\n\n${text}`;
        break;
      case "clarity":
        prompt = `Rewrite the following text to be clearer and more concise while maintaining the original meaning:\n\n${text}`;
        break;
    }
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
    });
    
    return response.choices[0].message.content || text;
  } catch (error) {
    console.error("OpenAI API error:", error);
    // Return original text if there's an error
    return text;
  }
}

/**
 * Generates message suggestions based on context
 */
export async function generateMessageSuggestions(userId: number, context: string): Promise<string[]> {
  const openai = await createOpenAIClientForUser(userId);
  
  if (!openai) {
    // Return default suggestions if AI is not available
    return [
      "Thank you for your message.",
      "I'll get back to you shortly.",
      "Could you provide more information?"
    ];
  }
  
  try {
    const prompt = `Based on this conversation context, generate 3 short, professional response suggestions that a business might use to reply. Each response should be complete but brief (maximum 100 characters). Format the output as a JSON array of strings.\n\nContext: ${context}`;
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 500,
    });
    
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("Empty response from OpenAI");
    }
    
    const parsedResponse = JSON.parse(content);
    return Array.isArray(parsedResponse.suggestions) ? parsedResponse.suggestions : [];
  } catch (error) {
    console.error("OpenAI API error:", error);
    // Return default suggestions if there's an error
    return [
      "Thank you for your message.",
      "I'll get back to you shortly.",
      "Could you provide more information?"
    ];
  }
}

/**
 * Analyzes sentiment of a message
 */
export async function analyzeSentiment(userId: number, text: string): Promise<{ sentiment: "positive" | "negative" | "neutral", score: number }> {
  const openai = await createOpenAIClientForUser(userId);
  
  if (!openai) {
    // Return neutral sentiment if AI is not available
    return { sentiment: "neutral", score: 0.5 };
  }
  
  try {
    const prompt = `Analyze the sentiment of the following text. Return JSON with 'sentiment' (either 'positive', 'negative', or 'neutral') and 'score' (from 0 to 1, where 0 is very negative, 0.5 is neutral, and 1 is very positive):\n\n${text}`;
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 150,
    });
    
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("Empty response from OpenAI");
    }
    
    const result = JSON.parse(content);
    return {
      sentiment: result.sentiment || "neutral",
      score: typeof result.score === 'number' ? result.score : 0.5
    };
  } catch (error) {
    console.error("OpenAI API error:", error);
    // Return neutral sentiment if there's an error
    return { sentiment: "neutral", score: 0.5 };
  }
}