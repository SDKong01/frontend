/**
 * KIMBALL Platform - Claude AI Client
 * 
 * Centralized client for Claude AI (Haiku 4.5) integration.
 * Used across all AI-powered features.
 */

import Anthropic from "@anthropic-ai/sdk";

// Initialize Claude client
const getClaudeClient = () => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  return new Anthropic({
    apiKey,
  });
};

/**
 * Call Claude AI with a prompt
 */
export async function callClaude(
  prompt: string,
  systemPrompt?: string,
  options?: {
    temperature?: number;
    maxTokens?: number;
    model?: string;
  }
): Promise<string> {
  try {
    const client = getClaudeClient();

    const response = await client.messages.create({
      model: options?.model || "claude-haiku-4-5-20251001", // Claude 4.5 Haiku
      max_tokens: options?.maxTokens || 1024,
      temperature: options?.temperature || 0.7,
      system: systemPrompt || "You are an expert data engineer helping with enterprise data pipeline design.",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    // Extract text from response
    const textContent = response.content.find(c => c.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text content in Claude response");
    }

    return textContent.text;
  } catch (error) {
    console.error("[Claude AI] Error:", error);
    throw error;
  }
}

/**
 * Call Claude AI with streaming (for long responses)
 */
export async function callClaudeStreaming(
  prompt: string,
  systemPrompt?: string,
  onChunk?: (text: string) => void,
  options?: {
    temperature?: number;
    maxTokens?: number;
    model?: string;
  }
): Promise<string> {
  try {
    const client = getClaudeClient();

    const stream = await client.messages.stream({
      model: options?.model || "claude-haiku-4-5-20251001",
      max_tokens: options?.maxTokens || 2048,
      temperature: options?.temperature || 0.7,
      system: systemPrompt || "You are an expert data engineer.",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    let fullText = "";

    for await (const chunk of stream) {
      if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
        const text = chunk.delta.text;
        fullText += text;
        if (onChunk) {
          onChunk(text);
        }
      }
    }

    return fullText;
  } catch (error) {
    console.error("[Claude AI] Streaming error:", error);
    throw error;
  }
}

