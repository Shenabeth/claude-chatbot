/*
This file provides utilities for building saveable content from chat messages.
*/

import type { Message } from "ai/react";
import type { ContentType } from "@/lib/types";
import {
  detectContentType,
  extractTitle,
  hasSaveableContent,
} from "@/components/chat/utils/contentUtils";
import {
  getMessageUIPayloads,
  messageHasRichUI,
  stripUIBlocksFromContent,
} from "@/components/chat/utils/uiUtils";
import { uiPayloadsToMarkdown } from "@/lib/ui/toMarkdown";

/**
 * Builds the full markdown content for saving a message.
 * @param message - The assistant message to convert for file export
 * @returns A markdown string combining text content and UI block markdown
 */
export function buildMessageSaveContent(message: Message): string {
  const text = stripUIBlocksFromContent(message.content).trim();
  const uiMarkdown = uiPayloadsToMarkdown(getMessageUIPayloads(message));
  return [text, uiMarkdown].filter(Boolean).join("\n\n");
}

/**
 * Checks whether a message has content worth saving to files.
 * @param message - The chat message to evaluate for saveable content
 * @returns True if the message is an assistant message with rich UI or structured content
 */
export function isMessageSaveable(message: Message): boolean {
  if (message.role !== "assistant") return false;
  if (messageHasRichUI(message)) return true;
  return hasSaveableContent(message.content);
}

/**
 * Extracts a short title from a message including its UI content.
 * @param message - The chat message to derive a title from
 * @returns A title string up to 50 characters, or "Untitled" as fallback
 */
export function extractTitleFromMessage(message: Message): string {
  const payloads = getMessageUIPayloads(message);
  for (const payload of payloads) {
    if (payload.title) return payload.title.substring(0, 50);
  }

  const uiMarkdown = uiPayloadsToMarkdown(payloads);
  if (uiMarkdown) return extractTitle(uiMarkdown);

  return extractTitle(message.content);
}

/**
 * Detects the content type of a message including its UI blocks.
 * @param message - The chat message to classify
 * @returns The content type: table, checklist, list, or document
 */
export function detectMessageContentType(message: Message): ContentType {
  for (const payload of getMessageUIPayloads(message)) {
    for (const block of payload.blocks) {
      if (block.type === "table") return "table";
      if (block.type === "list" && block.style === "check") return "checklist";
    }
  }

  return detectContentType(buildMessageSaveContent(message));
}
