/*
This file defines tools for MarketingBot.
*/

interface ToolParameterProperty {
  type: string;
  description?: string;
  items?: { type: string } | ToolParameterProperty;
  enum?: string[];
  properties?: Record<string, ToolParameterProperty>;
}

interface ToolDefinition {
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, ToolParameterProperty>;
    required: string[];
  };
}

export const marketingTools: Record<string, ToolDefinition> = {
  createContentCalendar: {
    description:
      "Generate a content calendar with post ideas, timing, and platforms. Returns a structured calendar that appears in the workspace.",
    parameters: {
      type: "object",
      properties: {
        platforms: {
          type: "array",
          items: { type: "string" },
          description: "Social platforms: Instagram, LinkedIn, Twitter, TikTok, etc.",
        },
        duration: {
          type: "string",
          description: "How long to plan for (1 week, 1 month, etc.)",
        },
        themes: {
          type: "array",
          items: { type: "string" },
          description: "Content themes or topics to cover",
        },
        postFrequency: {
          type: "string",
          description: "How often to post per platform",
        },
      },
      required: ["platforms", "duration"],
    },
  },
  createTaskList: {
    description:
      "Create a marketing task list or to-do list with priorities and deadlines. Useful for campaign execution planning.",
    parameters: {
      type: "object",
      properties: {
        campaignName: {
          type: "string",
          description: "Name of the campaign or project",
        },
        tasks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              task: { type: "string" },
              priority: { type: "string", enum: ["high", "medium", "low"] },
              deadline: { type: "string" },
            },
          },
          description: "List of tasks with priorities and deadlines",
        },
      },
      required: ["campaignName"],
    },
  },
  createCampaignBrief: {
    description:
      "Generate a structured campaign brief document with goals, audience, messaging, and tactics.",
    parameters: {
      type: "object",
      properties: {
        campaignName: {
          type: "string",
          description: "Name of the campaign",
        },
        goal: {
          type: "string",
          description: "Main objective (brand awareness, lead gen, sales, etc.)",
        },
        targetAudience: {
          type: "string",
          description: "Who the campaign targets",
        },
        budget: {
          type: "string",
          description: "Budget range",
        },
        duration: {
          type: "string",
          description: "Campaign timeframe",
        },
        keyMessages: {
          type: "array",
          items: { type: "string" },
          description: "Core messages to communicate",
        },
      },
      required: ["campaignName", "goal", "targetAudience"],
    },
  },
  analyzeCompetitors: {
    description:
      "Research and analyze competitors in a market. Use when user needs competitive intelligence or positioning strategy.",
    parameters: {
      type: "object",
      properties: {
        industry: {
          type: "string",
          description: "Industry or market vertical",
        },
        competitors: {
          type: "array",
          items: { type: "string" },
          description: "List of competitor names to analyze",
        },
        focusAreas: {
          type: "array",
          items: { type: "string" },
          description: "What to analyze: pricing, messaging, channels, audience, etc.",
        },
      },
      required: ["industry"],
    },
  },
};
