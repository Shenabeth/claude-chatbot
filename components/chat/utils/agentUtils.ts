/*
This file splits agent tool work into a thinking timeline vs final deliverables.
*/

import type { Message } from "ai/react";
import { evaluationResultSchema } from "@/lib/evaluation/schema";

type ToolInvocationLike = NonNullable<Message["toolInvocations"]>[number];

export const DELIVERABLE_TOOL_NAMES = new Set([
  "renderUI",
  "createContentCalendar",
  "createTaskList",
  "createCampaignBrief",
  "analyzeCompetitors",
]);

const TOOL_LABELS: Record<string, string> = {
  renderUI: "Building visual summary",
  createContentCalendar: "Creating content calendar",
  createTaskList: "Creating task list",
  createCampaignBrief: "Writing campaign brief",
  analyzeCompetitors: "Analyzing competitors",
  evaluateResponse: "Running quality check",
};

export type AgentStepStatus = "pending" | "running" | "complete";

export interface AgentThinkingStep {
  id: string;
  toolName: string;
  label: string;
  status: AgentStepStatus;
  detail?: string;
  stepNumber?: number;
}

/**
 * Returns a human-readable label for a tool invocation.
 * @param toolName - The tool name from the invocation
 * @returns A short label suitable for the thinking timeline
 */
export function getToolStepLabel(toolName: string): string {
  return TOOL_LABELS[toolName] ?? `Running ${toolName}`;
}

/**
 * Builds a short detail line for a completed evaluateResponse step.
 * @param result - The raw evaluateResponse tool result
 * @returns A one-line summary for the thinking panel
 */
function evaluationStepDetail(result: unknown): string | undefined {
  const parsed = evaluationResultSchema.safeParse(result);
  if (!parsed.success) return undefined;
  const { passed, averageScore, revisionNeeded, issues } = parsed.data;
  if (passed) {
    return `Passed (${averageScore}/10) — deliverables ready`;
  }
  const issueHint =
    issues.length > 0 ? issues[0] : "Quality below threshold";
  return revisionNeeded
    ? `Needs revision (${averageScore}/10) — ${issueHint}`
    : `Review (${averageScore}/10)`;
}

/**
 * Returns the status of a tool invocation for the thinking timeline.
 * @param inv - A tool invocation on an assistant message
 * @param isStreaming - Whether the parent message is still streaming
 * @returns pending, running, or complete
 */
function invocationStatus(
  inv: ToolInvocationLike,
  isStreaming: boolean
): AgentStepStatus {
  if (inv.state === "result") return "complete";
  if (isStreaming) return "running";
  return "pending";
}

/**
 * Builds ordered thinking steps from all tool invocations on a message.
 * @param message - The assistant message to inspect
 * @param isStreaming - Whether the message is still being streamed
 * @returns Timeline steps for the collapsible thinking panel
 */
export function getAgentThinkingSteps(
  message: Message,
  isStreaming = false
): AgentThinkingStep[] {
  const invocations = message.toolInvocations;
  if (!invocations?.length) return [];

  return invocations.map((inv, index) => {
    const status = invocationStatus(inv, isStreaming);
    let detail: string | undefined;

    if (inv.toolName === "evaluateResponse" && inv.state === "result") {
      detail = evaluationStepDetail(inv.result);
    } else if (status === "running") {
      detail = "In progress…";
    } else if (status === "complete" && DELIVERABLE_TOOL_NAMES.has(inv.toolName)) {
      detail = "Done";
    }

    return {
      id: `${inv.toolCallId ?? inv.toolName}-${index}`,
      toolName: inv.toolName,
      label: getToolStepLabel(inv.toolName),
      status,
      detail,
      stepNumber: inv.step,
    };
  });
}

/**
 * Finds evaluation boundaries used to pick the final deliverable set.
 * @param invocations - Tool invocations in chronological order
 * @returns Indices of the last failed and last passed evaluations
 */
function getEvaluationBoundaries(
  invocations: ToolInvocationLike[]
): { lastFailedEvalIndex: number; lastPassedEvalIndex: number } {
  let lastFailedEvalIndex = -1;
  let lastPassedEvalIndex = -1;

  invocations.forEach((inv, index) => {
    if (inv.toolName !== "evaluateResponse" || inv.state !== "result") return;
    const parsed = evaluationResultSchema.safeParse(inv.result);
    if (!parsed.success) return;
    if (parsed.data.passed) {
      lastPassedEvalIndex = index;
    } else {
      lastFailedEvalIndex = index;
    }
  });

  return { lastFailedEvalIndex, lastPassedEvalIndex };
}

/**
 * Selects which deliverable tool invocations should appear in the final answer.
 * Uses the latest batch after the last failed evaluation and before/at pass.
 * @param invocations - Tool invocations in chronological order
 * @param isStreaming - Whether the message is still streaming
 * @returns Invocations whose results should render as final deliverables
 */
export function getFinalDeliverableInvocations(
  invocations: ToolInvocationLike[],
  isStreaming = false
): ToolInvocationLike[] {
  if (!invocations.length) return [];

  const { lastFailedEvalIndex, lastPassedEvalIndex } =
    getEvaluationBoundaries(invocations);

  const windowStart =
    lastFailedEvalIndex >= 0 ? lastFailedEvalIndex : -1;
  const windowEnd =
    lastPassedEvalIndex >= 0
      ? lastPassedEvalIndex
      : invocations.length;

  const inWindow = invocations.filter((inv, index) => {
    if (!DELIVERABLE_TOOL_NAMES.has(inv.toolName)) return false;
    if (index <= windowStart || index >= windowEnd) return false;
    return inv.state === "result" || (!isStreaming && inv.state === "call");
  });

  if (inWindow.length > 0) {
    const latestByTool = new Map<string, ToolInvocationLike>();
    for (const inv of inWindow) {
      latestByTool.set(inv.toolName, inv);
    }
    return [...latestByTool.values()];
  }

  // Still streaming or no evaluation yet: show only the latest result per tool
  const latestByTool = new Map<string, ToolInvocationLike>();
  for (const inv of invocations) {
    if (!DELIVERABLE_TOOL_NAMES.has(inv.toolName)) continue;
    if (inv.state !== "result" && !(isStreaming && inv.state === "call"))
      continue;
    latestByTool.set(inv.toolName, inv);
  }

  if (isStreaming && lastPassedEvalIndex < 0) {
    return [];
  }

  return [...latestByTool.values()];
}

/**
 * Whether the message has tool activity that belongs in the thinking panel.
 * @param message - The assistant message to inspect
 * @returns True if there is at least one tool invocation
 */
export function messageHasAgentThinking(message: Message): boolean {
  return (message.toolInvocations?.length ?? 0) > 0;
}
