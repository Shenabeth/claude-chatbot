/*
This file defines shared TypeScript types for personalities, models, saved items, and API requests.
*/

import type { CoreMessage } from "ai";

export type PersonalityId = "default" | "uwubot" | "nerdbot" | "marketingbot";

export interface Personality {
  id: PersonalityId;
  name: string;
  emoji: string;
  label: string;
  systemPrompt: string;
  color: string;
  accentColor: string;
  description: string;
}

export interface Model {
  id: string;
  name: string;
  badge: string;
  badgeColor: string;
  description: string;
}

export type ContentType = "table" | "checklist" | "list" | "document";

export interface SavedItem {
  id: string;
  messageId: string;
  content: string;
  title: string;
  personality: string;
  timestamp: string;
  type: ContentType;
}

export interface ChatRequestBody {
  messages: CoreMessage[];
  personality?: PersonalityId;
  model?: string;
}
