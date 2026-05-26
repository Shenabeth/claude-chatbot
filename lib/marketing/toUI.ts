/*
This file converts MarketingBot tool results into renderUI-compatible payloads.
*/

import type { RenderUIPayload } from "@/lib/ui/schema";
import {
  contentCalendarSchema,
  taskListSchema,
  campaignBriefSchema,
  competitorAnalysisSchema,
} from "./schemas";

/**
 * Converts a marketing tool result into a renderUI-compatible payload.
 * @param toolName - The name of the marketing tool that was invoked
 * @param result - The raw tool result data to convert
 * @returns A visual UI payload for the marketing deliverable, or null if unsupported
 */
export function marketingResultToPayload(
  toolName: string,
  result: unknown
): RenderUIPayload | null {
  switch (toolName) {
    case "createContentCalendar":
      return contentCalendarToPayload(result);
    case "createTaskList":
      return taskListToPayload(result);
    case "createCampaignBrief":
      return campaignBriefToPayload(result);
    case "analyzeCompetitors":
      return competitorAnalysisToPayload(result);
    default:
      return null;
  }
}

/**
 * Converts a content calendar tool result into a visual UI payload.
 * @param result - The raw createContentCalendar tool result
 * @returns A UI payload with key-value metadata and a schedule table
 */
function contentCalendarToPayload(result: unknown): RenderUIPayload | null {
  const parsed = contentCalendarSchema.safeParse(result);
  if (!parsed.success) return null;
  const data = parsed.data;

  const blocks: RenderUIPayload["blocks"] = [];

  blocks.push({
    type: "keyValue",
    items: [
      { key: "Duration", value: data.duration },
      { key: "Platforms", value: data.platforms.join(", ") },
      ...(data.themes?.length
        ? [{ key: "Themes", value: data.themes.join(", ") }]
        : []),
      ...(data.postFrequency
        ? [{ key: "Frequency", value: data.postFrequency }]
        : []),
    ],
  });

  if (data.entries?.length) {
    blocks.push({
      type: "table",
      headers: ["Date", "Platform", "Content", "Type"],
      rows: data.entries.map((e) => [
        e.date,
        e.platform,
        e.content,
        e.type || "—",
      ]),
    });
  } else {
    blocks.push({
      type: "alert",
      variant: "info",
      message: "Calendar entries will appear here once generated.",
    });
  }

  return {
    title: "📅 Content Calendar",
    subtitle: `${data.duration} across ${data.platforms.join(", ")}`,
    blocks,
  };
}

/**
 * Converts a task list tool result into a visual UI payload.
 * @param result - The raw createTaskList tool result
 * @returns A UI payload with a prioritized checklist of tasks
 */
function taskListToPayload(result: unknown): RenderUIPayload | null {
  const parsed = taskListSchema.safeParse(result);
  if (!parsed.success) return null;
  const data = parsed.data;

  return {
    title: "✅ Task List",
    subtitle: data.campaignName,
    blocks: [
      {
        type: "list",
        style: "check",
        items: (data.tasks || []).map((t) => ({
          text: `${t.task}${t.deadline ? ` — due ${t.deadline}` : ""} [${t.priority}]`,
          checked: false,
          icon:
            t.priority === "high"
              ? "🔴"
              : t.priority === "medium"
                ? "🟡"
                : "🟢",
        })),
      },
    ],
  };
}

/**
 * Converts a campaign brief tool result into a visual UI payload.
 * @param result - The raw createCampaignBrief tool result
 * @returns A UI payload with campaign details, key messages, and tactics
 */
function campaignBriefToPayload(result: unknown): RenderUIPayload | null {
  const parsed = campaignBriefSchema.safeParse(result);
  if (!parsed.success) return null;
  const data = parsed.data;

  const blocks: RenderUIPayload["blocks"] = [
    {
      type: "card",
      title: data.campaignName,
      subtitle: data.goal,
      icon: "📋",
      badge: "Campaign Brief",
    },
    {
      type: "keyValue",
      items: [
        { key: "Target Audience", value: data.targetAudience },
        ...(data.budget ? [{ key: "Budget", value: data.budget }] : []),
        ...(data.duration ? [{ key: "Duration", value: data.duration }] : []),
      ],
    },
  ];

  if (data.keyMessages?.length) {
    blocks.push({
      type: "list",
      title: "Key Messages",
      style: "bullet",
      items: data.keyMessages.map((m) => ({ text: m })),
    });
  }

  if (data.tactics?.length) {
    blocks.push({
      type: "list",
      title: "Tactics",
      style: "numbered",
      items: data.tactics.map((t) => ({ text: t })),
    });
  }

  return { title: "📋 Campaign Brief", blocks };
}

/**
 * Converts a competitor analysis tool result into a visual UI payload.
 * @param result - The raw analyzeCompetitors tool result
 * @returns A UI payload with industry info and competitor comparison cards
 */
function competitorAnalysisToPayload(result: unknown): RenderUIPayload | null {
  const parsed = competitorAnalysisSchema.safeParse(result);
  if (!parsed.success) return null;
  const data = parsed.data;

  const blocks: RenderUIPayload["blocks"] = [];

  if (data.focusAreas?.length) {
    blocks.push({
      type: "keyValue",
      items: [
        { key: "Industry", value: data.industry },
        { key: "Focus Areas", value: data.focusAreas.join(", ") },
      ],
    });
  } else {
    blocks.push({
      type: "keyValue",
      items: [{ key: "Industry", value: data.industry }],
    });
  }

  if (data.findings?.length) {
    blocks.push({
      type: "comparison",
      items: data.findings.map((f) => ({
        name: f.name,
        features: [
          ...(f.positioning
            ? [{ label: "Positioning", value: f.positioning }]
            : []),
          ...(f.strengths?.length
            ? [{ label: "Strengths", value: f.strengths.join("; ") }]
            : []),
          ...(f.weaknesses?.length
            ? [{ label: "Weaknesses", value: f.weaknesses.join("; ") }]
            : []),
        ],
      })),
    });
  } else if (data.competitors?.length) {
    blocks.push({
      type: "list",
      title: "Competitors",
      style: "bullet",
      items: data.competitors.map((c) => ({ text: c })),
    });
  }

  return {
    title: "🔍 Competitor Analysis",
    subtitle: data.industry,
    blocks,
  };
}
