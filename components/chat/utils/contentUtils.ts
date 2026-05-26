/*
This file provides utility functions for parsing and classifying markdown message content.
*/

import type { ContentType } from "@/lib/types";

/**
 * Extracts a short title from markdown message content.
 * @param content - The markdown text to pull a title from
 * @returns A title string up to 50 characters, or "Untitled" as fallback
 */
export function extractTitle(content: string): string {
  const headerMatch = content.match(/^#+\s+(.+)$/m);
  if (headerMatch) return headerMatch[1].substring(0, 50);

  const firstLine = content
    .split("\n")[0]
    .replace(/[#*_\-\[\]]/g, "")
    .trim();
  if (firstLine.length > 5) return firstLine.substring(0, 50);

  const lines = content.split("\n").filter((l) => l.trim() && !l.includes("---"));
  for (const line of lines) {
    const clean = line.replace(/[#*_\-\[\]|]/g, "").trim();
    if (clean.length > 5) return clean.substring(0, 50);
  }

  return "Untitled";
}

/**
 * Detects whether content is a table, checklist, list, or document.
 * @param content - The markdown text to classify
 * @returns The detected content type
 */
export function detectContentType(content: string): ContentType {
  if (content.includes("|") && content.includes("---")) return "table";
  if (content.includes("- [ ]") || content.includes("- [x]")) return "checklist";
  if (content.includes("\n- ") || content.includes("\n* ")) return "list";
  return "document";
}

/**
 * Checks if message content is worth saving (tables, checklists, or long lists).
 * @param content - The markdown text to check for saveable structure
 * @returns True if the content contains tables, checklists, or substantial lists
 */
export function hasSaveableContent(content: string): boolean {
  return (
    content.includes("|") ||
    content.includes("- [ ]") ||
    content.includes("- [x]") ||
    (content.includes("\n- ") && content.split("\n- ").length > 3)
  );
}
