/*
This file provides utilities for extracting rich UI payloads from chat messages.
*/

import type { Message } from "ai/react";
import type { RenderUIPayload, UIBlock } from "@/lib/ui/schema";
import { renderUIParameters } from "@/lib/ui/schema";
import { marketingResultToPayload } from "@/lib/marketing/toUI";
import {
  getFinalDeliverableInvocations,
  messageHasAgentThinking,
} from "@/components/chat/utils/agentUtils";

export { getAgentThinkingSteps, messageHasAgentThinking } from "@/components/chat/utils/agentUtils";

type ToolInvocationLike = NonNullable<Message["toolInvocations"]>[number];

/**
 * Parses and validates a raw object as a renderUI payload.
 * @param data - The raw data to validate against the renderUI schema
 * @returns A validated RenderUIPayload, or null if parsing fails
 */
function parseUIPayload(data: unknown): RenderUIPayload | null {
  const parsed = renderUIParameters.safeParse(data);
  return parsed.success ? parsed.data : null;
}

/**
 * Extracts the result or args from a tool invocation on a message.
 * @param inv - A tool invocation from an assistant message
 * @returns The tool result if available, otherwise the tool args, or null
 */
function getToolResult(inv: ToolInvocationLike): unknown {
  if (inv.state === "result" && inv.result != null) return inv.result;
  if (inv.args) return inv.args;
  return null;
}

/**
 * Converts a single deliverable tool invocation into a UI payload.
 * @param inv - A renderUI or marketing tool invocation
 * @returns A validated UI payload, or null if conversion fails
 */
function invocationToPayload(inv: ToolInvocationLike): RenderUIPayload | null {
  const data = getToolResult(inv);
  if (!data) return null;

  if (inv.toolName === "renderUI") {
    return parseUIPayload(data);
  }

  return marketingResultToPayload(inv.toolName, data);
}

/**
 * Extracts final deliverable UI payloads (deduped, post-evaluation).
 * @param message - The chat message whose tool invocations to inspect
 * @param isStreaming - Whether the message is still streaming
 * @returns UI payloads for the final deliverable set only
 */
export function extractFinalUIPayloadsFromTools(
  message: Message,
  isStreaming = false
): RenderUIPayload[] {
  const invocations = message.toolInvocations;
  if (!invocations?.length) return [];

  const finalInvocations = getFinalDeliverableInvocations(
    invocations,
    isStreaming
  );
  const payloads: RenderUIPayload[] = [];

  for (const inv of finalInvocations) {
    const payload = invocationToPayload(inv);
    if (payload) payloads.push(payload);
  }

  return payloads;
}

/**
 * Extracts renderUI payloads embedded in markdown code blocks.
 * @param content - The markdown message content to scan for ui/json-ui blocks
 * @returns An array of validated UI payloads found in code fences
 */
export function extractUIPayloadsFromContent(
  content: string
): RenderUIPayload[] {
  const payloads: RenderUIPayload[] = [];
  const pattern = /```(?:ui|json-ui)\s*\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(content)) !== null) {
    try {
      const parsed = renderUIParameters.safeParse(JSON.parse(match[1].trim()));
      if (parsed.success) payloads.push(parsed.data);
    } catch {
      // skip invalid blocks
    }
  }

  return payloads;
}

/**
 * Removes embedded UI code blocks from markdown content.
 * @param content - The markdown message content containing ui/json-ui blocks
 * @returns The content with UI code fences stripped and whitespace trimmed
 */
export function stripUIBlocksFromContent(content: string): string {
  return content.replace(/```(?:ui|json-ui)\s*\n[\s\S]*?```/g, "").trim();
}

/**
 * Checks whether a message contains any rich UI content.
 * @param message - The chat message to inspect for UI payloads
 * @returns True if the message has at least one UI payload
 */
export function messageHasRichUI(message: Message): boolean {
  return getMessageUIPayloads(message).length > 0;
}

/**
 * Collects all UI payloads from a message, from both tools and embedded blocks.
 * @param message - The chat message to extract UI payloads from
 * @returns A combined array of UI payloads from tools and markdown blocks
 */
export function getMessageUIPayloads(
  message: Message,
  isStreaming = false
): RenderUIPayload[] {
  const fromTools = extractFinalUIPayloadsFromTools(message, isStreaming);
  const fromContent = extractUIPayloadsFromContent(message.content);
  return [...fromTools, ...fromContent];
}

/**
 * Splits UI payloads so next-step buttons can be pinned to the message bottom.
 * @param payloads - All UI payloads on a message
 * @returns Main deliverable payloads and extracted nextSteps blocks
 */
export function partitionNextStepsPayloads(payloads: RenderUIPayload[]): {
  displayPayloads: RenderUIPayload[];
  nextStepsBlocks: UIBlock[];
} {
  const displayPayloads: RenderUIPayload[] = [];
  const nextStepsBlocks: UIBlock[] = [];

  for (const payload of payloads) {
    const otherBlocks: UIBlock[] = [];

    for (const block of payload.blocks) {
      if (block.type === "nextSteps") {
        nextStepsBlocks.push(block);
      } else {
        otherBlocks.push(block);
      }
    }

    if (otherBlocks.length > 0) {
      displayPayloads.push({
        title: payload.title,
        subtitle: payload.subtitle,
        blocks: otherBlocks,
      });
    }
  }

  return { displayPayloads, nextStepsBlocks };
}

const MARKDOWN_NEXT_STEP_PATTERN = /^\s*\*\*→\s*.+\*\*\s*$/gm;

/**
 * Removes legacy markdown next-step lines from assistant message text.
 * @param content - Raw assistant markdown content
 * @returns Content with markdown next-step lines stripped
 */
export function stripMarkdownNextSteps(content: string): string {
  return content.replace(MARKDOWN_NEXT_STEP_PATTERN, "").trim();
}
