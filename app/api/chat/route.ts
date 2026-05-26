/*
This file sets the routes for all of the bots and tools.
*/

import { createAnthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";
import { PERSONALITIES, MODELS } from "@/lib/config";
import type { ChatRequestBody, PersonalityId } from "@/lib/types";
import { chatTools } from "@/lib/ui/tools";
import { UI_GENERATION_PROMPT } from "@/lib/ui/prompt";
import { marketingTools } from "@/lib/marketing/tools";
import { MARKETING_TOOLS_PROMPT } from "@/lib/marketing/prompt";
import { EVALUATION_LOOP_PROMPT } from "@/lib/evaluation/prompt";

/**
 * Returns the AI tools available for a given personality.
 * @param personality - The active bot personality id
 * @returns The chat tools, plus marketing tools when personality is marketingbot
 */
function getToolsForPersonality(personality: PersonalityId) {
  if (personality === "marketingbot") {
    return { ...chatTools, ...marketingTools };
  }
  return chatTools;
}

/**
 * Builds the full system prompt for a given personality.
 * @param personality - The active bot personality id
 * @returns The combined system prompt with UI, evaluation, and marketing instructions
 */
function getSystemPrompt(personality: PersonalityId) {
  const p = PERSONALITIES[personality] ?? PERSONALITIES.default;
  const base = `You are ${p.name} (${p.label}). You MUST stay fully in character as ${p.name} in every response — tone, vocabulary, and personality must always match ${p.name}, never a generic assistant.

${p.systemPrompt}`;
  let prompt = base + UI_GENERATION_PROMPT + EVALUATION_LOOP_PROMPT;
  if (personality === "marketingbot") {
    prompt += MARKETING_TOOLS_PROMPT;
  }
  return prompt;
}

/**
 * Returns the maximum agent steps allowed for a personality.
 * @param personality - The active bot personality id
 * @returns The maxSteps value for the AI agent loop
 */
function getMaxSteps(personality: PersonalityId): number {
  if (personality === "marketingbot") return 15;
  return 8;
}

/**
 * Validates and resolves a raw personality value from the request body.
 * @param raw - The unvalidated personality value from the client
 * @returns A valid PersonalityId, defaulting to "default" if invalid
 */
function resolvePersonality(raw: unknown): PersonalityId {
  if (typeof raw === "string" && raw in PERSONALITIES) {
    return raw as PersonalityId;
  }
  return "default";
}

export const runtime = "edge";
export const maxDuration = 120;

/**
 * Handles chat POST requests and streams an AI response.
 * @param req - The incoming request with messages, personality, and model
 * @returns A streaming data response or a JSON error response
 */
export async function POST(req: Request) {
  try {
    const { messages, personality: rawPersonality = "default", model }: ChatRequestBody =
      await req.json();

    const personality = resolvePersonality(rawPersonality);

    const validModel = MODELS.find((m) => m.id === model);
    const modelId = validModel ? validModel.id : MODELS[0].id;

    const anthropic = createAnthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    const result = streamText({
      model: anthropic(modelId),
      system: getSystemPrompt(personality),
      messages,
      tools: getToolsForPersonality(personality),
      maxSteps: getMaxSteps(personality),
      maxTokens: 4096,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("Chat API error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
