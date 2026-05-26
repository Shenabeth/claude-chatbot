/*
This file defines Zod schemas for MarketingBot tool parameters and results.
*/

import { z } from "zod";

export const contentCalendarSchema = z.object({
  platforms: z.array(z.string()),
  duration: z.string(),
  themes: z.array(z.string()).optional(),
  postFrequency: z.string().optional(),
  entries: z
    .array(
      z.object({
        date: z.string(),
        platform: z.string(),
        content: z.string(),
        type: z.string().optional(),
      })
    )
    .optional(),
});

export const taskListSchema = z.object({
  campaignName: z.string(),
  tasks: z
    .array(
      z.object({
        task: z.string(),
        priority: z.enum(["high", "medium", "low"]),
        deadline: z.string().optional(),
      })
    )
    .optional(),
});

export const campaignBriefSchema = z.object({
  campaignName: z.string(),
  goal: z.string(),
  targetAudience: z.string(),
  budget: z.string().optional(),
  duration: z.string().optional(),
  keyMessages: z.array(z.string()).optional(),
  tactics: z.array(z.string()).optional(),
});

export const competitorAnalysisSchema = z.object({
  industry: z.string(),
  competitors: z.array(z.string()).optional(),
  focusAreas: z.array(z.string()).optional(),
  findings: z
    .array(
      z.object({
        name: z.string(),
        strengths: z.array(z.string()).optional(),
        weaknesses: z.array(z.string()).optional(),
        positioning: z.string().optional(),
      })
    )
    .optional(),
});

export type ContentCalendarResult = z.infer<typeof contentCalendarSchema>;
export type TaskListResult = z.infer<typeof taskListSchema>;
export type CampaignBriefResult = z.infer<typeof campaignBriefSchema>;
export type CompetitorAnalysisResult = z.infer<typeof competitorAnalysisSchema>;
