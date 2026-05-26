/*
This file converts evaluation tool results into renderUI-compatible payloads.
*/

import type { RenderUIPayload } from "@/lib/ui/schema";
import { evaluationResultSchema } from "./schema";

/**
 * Converts an evaluateResponse tool result into a renderUI-compatible payload.
 * @param result - The raw result object from the evaluateResponse tool
 * @returns A visual UI payload for the evaluation block, or null if parsing fails
 */
export function evaluationResultToPayload(
  result: unknown
): RenderUIPayload | null {
  const parsed = evaluationResultSchema.safeParse(result);
  if (!parsed.success) return null;

  const data = parsed.data;

  return {
    title: data.passed ? "✅ Quality Check Passed" : "🔄 Quality Review",
    subtitle: `Overall score: ${data.averageScore}/10`,
    blocks: [
      {
        type: "evaluation",
        passed: data.passed,
        revisionNeeded: data.revisionNeeded,
        summary: data.deliverableSummary,
        scores: data.scores,
        averageScore: data.averageScore,
        issues: data.issues.length ? data.issues : undefined,
        recommendations: data.recommendations.length
          ? data.recommendations
          : undefined,
      },
    ],
  };
}
