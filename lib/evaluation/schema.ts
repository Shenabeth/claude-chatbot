/*
This file defines Zod schemas for the evaluateResponse tool and results.
*/

import { z } from "zod";
import { renderUIParameters } from "@/lib/ui/schema";
import {
  contentCalendarSchema,
  taskListSchema,
  campaignBriefSchema,
  competitorAnalysisSchema,
} from "@/lib/marketing/schemas";

export const evaluateResponseParameters = z.object({
  deliverableSummary: z
    .string()
    .describe("Brief summary of the deliverables you just produced"),
  scores: z.object({
    completeness: z.number().min(1).max(10),
    clarity: z.number().min(1).max(10),
    usefulness: z.number().min(1).max(10),
  }),
  selfIdentifiedIssues: z
    .array(z.string())
    .optional()
    .describe("Issues you noticed in your own output"),
  uiPayload: renderUIParameters.optional(),
  marketingPayloads: z
    .object({
      contentCalendar: contentCalendarSchema.optional(),
      taskList: taskListSchema.optional(),
      campaignBrief: campaignBriefSchema.optional(),
      competitorAnalysis: competitorAnalysisSchema.optional(),
    })
    .optional(),
});

export const evaluationResultSchema = z.object({
  deliverableSummary: z.string(),
  scores: z.object({
    completeness: z.number(),
    clarity: z.number(),
    usefulness: z.number(),
  }),
  averageScore: z.number(),
  passed: z.boolean(),
  revisionNeeded: z.boolean(),
  issues: z.array(z.string()),
  recommendations: z.array(z.string()),
});

export type EvaluateResponseInput = z.infer<typeof evaluateResponseParameters>;
export type EvaluationResult = z.infer<typeof evaluationResultSchema>;

export const PASS_THRESHOLD = 7;
