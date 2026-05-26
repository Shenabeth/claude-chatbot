/*
This file defines the evaluateResponse tool for the feedback loop.
*/

import { tool } from "ai";
import {
  evaluateResponseParameters,
  evaluationResultSchema,
  PASS_THRESHOLD,
  type EvaluateResponseInput,
} from "./schema";
import {
  runProgrammaticChecks,
  buildRecommendations,
} from "./validate";

/**
 * Computes the average of completeness, clarity, and usefulness scores.
 * @param scores - The self-assessed quality scores from the model
 * @returns The arithmetic mean of the three score values
 */
function averageScore(scores: EvaluateResponseInput["scores"]): number {
  return (scores.completeness + scores.clarity + scores.usefulness) / 3;
}

/**
 * Evaluates a deliverable and returns structured pass/fail feedback.
 * @param input - The evaluation input with scores, payloads, and self-identified issues
 * @returns A structured evaluation result with scores, issues, and recommendations
 */
export function evaluateDeliverable(
  input: EvaluateResponseInput
): ReturnType<typeof evaluationResultSchema.parse> {
  const programmaticIssues = runProgrammaticChecks(input);
  const selfIssues = input.selfIdentifiedIssues ?? [];
  const allIssues = [...programmaticIssues, ...selfIssues];
  const avg = averageScore(input.scores);
  const lowScores = avg < PASS_THRESHOLD;

  const passed = !lowScores && programmaticIssues.length === 0;
  const recommendations = buildRecommendations(allIssues);

  if (lowScores && !allIssues.some((i) => i.includes("score"))) {
    allIssues.push(
      `Average quality score (${avg.toFixed(1)}/10) is below the ${PASS_THRESHOLD}/10 threshold.`
    );
  }

  return {
    deliverableSummary: input.deliverableSummary,
    scores: input.scores,
    averageScore: Math.round(avg * 10) / 10,
    passed,
    revisionNeeded: !passed,
    issues: allIssues,
    recommendations,
  };
}

export const evaluateResponseTool = tool({
  description:
    "Evaluate the quality of deliverables you just produced. Call this AFTER renderUI or marketing tools. If revisionNeeded is true in the result, improve your deliverables and evaluate again (max one revision).",
  parameters: evaluateResponseParameters,
  execute: async (input) => evaluateDeliverable(input),
});

export const evaluationTools = {
  evaluateResponse: evaluateResponseTool,
};
