/*
This file defines MarketingBot tools using the AI SDK.
*/

import { tool } from "ai";
import {
  contentCalendarSchema,
  taskListSchema,
  campaignBriefSchema,
  competitorAnalysisSchema,
} from "./schemas";

export const createContentCalendarTool = tool({
  description:
    "Generate a content calendar with post ideas, timing, and platforms. Call in parallel with other marketing tools when building a full campaign package.",
  parameters: contentCalendarSchema,
  execute: async (payload) => payload,
});

export const createTaskListTool = tool({
  description:
    "Create a marketing task list with priorities and deadlines. Call in parallel with other marketing tools when building a full campaign package.",
  parameters: taskListSchema,
  execute: async (payload) => payload,
});

export const createCampaignBriefTool = tool({
  description:
    "Generate a structured campaign brief with goals, audience, messaging, and tactics. Call in parallel with other marketing tools when building a full campaign package.",
  parameters: campaignBriefSchema,
  execute: async (payload) => payload,
});

export const analyzeCompetitorsTool = tool({
  description:
    "Research and analyze competitors in a market. Call in parallel with other marketing tools when building a full campaign package.",
  parameters: competitorAnalysisSchema,
  execute: async (payload) => payload,
});

export const marketingTools = {
  createContentCalendar: createContentCalendarTool,
  createTaskList: createTaskListTool,
  createCampaignBrief: createCampaignBriefTool,
  analyzeCompetitors: analyzeCompetitorsTool,
};
