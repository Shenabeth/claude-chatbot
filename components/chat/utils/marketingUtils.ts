/*
This file provides utility functions for detecting marketing-related user messages.
*/

import type { PersonalityId } from "@/lib/types";

const MARKETING_KEYWORDS = [
  "campaign",
  "ad",
  "ads",
  "marketing",
  "brand",
  "social media",
  "content calendar",
  "competitor",
  "market research",
  "seo",
  "email marketing",
  "landing page",
  "conversion",
  "roi",
  "audience",
  "targeting",
  "copywriting",
];

/**
 * Checks if a user message looks like a marketing question.
 * @param msg - The user message text to check for marketing keywords
 * @param personality - The currently selected bot personality
 * @returns True if marketing keywords are found and the user is not already on MarketingBot
 */
export function shouldSuggestMarketing(
  msg: string,
  personality: PersonalityId
): boolean {
  if (personality === "marketingbot") return false;
  return MARKETING_KEYWORDS.some((keyword) =>
    msg.toLowerCase().includes(keyword)
  );
}
