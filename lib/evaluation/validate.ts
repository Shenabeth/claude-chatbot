/*
This file runs programmatic checks on deliverable snapshots during evaluation.
*/

import type { EvaluateResponseInput } from "./schema";
import { renderUIParameters } from "@/lib/ui/schema";

/**
 * Runs programmatic quality checks on deliverable snapshots during evaluation.
 * @param input - The evaluation input containing UI and marketing payloads to validate
 * @returns A list of issue strings found by programmatic checks
 */
export function runProgrammaticChecks(input: EvaluateResponseInput): string[] {
  const issues: string[] = [];

  if (input.uiPayload) {
    issues.push(...validateUIPayload(input.uiPayload));
  }

  if (input.marketingPayloads?.contentCalendar) {
    const cal = input.marketingPayloads.contentCalendar;
    if (!cal.entries?.length) {
      issues.push("Content calendar is missing schedule entries.");
    } else if (cal.entries.length < 3) {
      issues.push("Content calendar should include at least 3 entries.");
    }
  }

  if (input.marketingPayloads?.taskList) {
    const tasks = input.marketingPayloads.taskList.tasks;
    if (!tasks?.length) {
      issues.push("Task list is missing tasks.");
    } else if (tasks.length < 3) {
      issues.push("Task list should include at least 3 tasks.");
    }
  }

  if (input.marketingPayloads?.campaignBrief) {
    const brief = input.marketingPayloads.campaignBrief;
    if (!brief.keyMessages?.length && !brief.tactics?.length) {
      issues.push(
        "Campaign brief should include key messages or tactics."
      );
    }
  }

  if (input.marketingPayloads?.competitorAnalysis) {
    const analysis = input.marketingPayloads.competitorAnalysis;
    if (!analysis.findings?.length && !analysis.competitors?.length) {
      issues.push(
        "Competitor analysis should include findings or a competitor list."
      );
    }
  }

  return issues;
}

/**
 * Validates a UI payload against the schema and checks block-level completeness.
 * @param payload - The raw UI payload returned by renderUI
 * @returns A list of validation issue strings for the UI payload
 */
function validateUIPayload(payload: unknown): string[] {
  const parsed = renderUIParameters.safeParse(payload);
  if (!parsed.success) {
    return ["UI payload failed schema validation."];
  }

  const issues: string[] = [];
  for (const block of parsed.data.blocks) {
    if (block.type === "table" && block.rows.length === 0) {
      issues.push("Table block has no rows.");
    }
    if (block.type === "list" && block.items.length === 0) {
      issues.push("List block has no items.");
    }
    if (block.type === "weather" && !block.location) {
      issues.push("Weather block is missing a location.");
    }
    if (block.type === "stats" && block.items.length === 0) {
      issues.push("Stats block has no items.");
    }
  }

  return issues;
}

/**
 * Builds improvement recommendations from a list of evaluation issues.
 * @param issues - The issues identified during evaluation
 * @returns A deduplicated list of actionable recommendation strings
 */
export function buildRecommendations(issues: string[]): string[] {
  const recommendations: string[] = [];

  for (const issue of issues) {
    if (issue.includes("entries") || issue.includes("calendar")) {
      recommendations.push(
        "Add more calendar entries with dates, platforms, and post content."
      );
    } else if (issue.includes("Task list")) {
      recommendations.push(
        "Expand the task list with priorities and deadlines."
      );
    } else if (issue.includes("Campaign brief")) {
      recommendations.push(
        "Add key messages and concrete tactics to the campaign brief."
      );
    } else if (issue.includes("Competitor")) {
      recommendations.push(
        "Include competitor findings with strengths, weaknesses, and positioning."
      );
    } else if (issue.includes("Table") || issue.includes("List")) {
      recommendations.push("Fill in empty UI blocks with complete data.");
    } else if (issue.includes("score") || issue.includes("complete")) {
      recommendations.push(
        "Review the deliverable for missing details and expand thin sections."
      );
    }
  }

  if (recommendations.length === 0 && issues.length > 0) {
    recommendations.push(
      "Address each identified issue and regenerate the deliverable."
    );
  }

  return [...new Set(recommendations)];
}
