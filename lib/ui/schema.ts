/*
This file defines the Zod schema for rich UI blocks returned by the renderUI tool.
*/

import { z } from "zod";

const forecastDaySchema = z.object({
  day: z.string(),
  high: z.number(),
  low: z.number(),
  condition: z.string(),
  icon: z.string().optional(),
});

export const uiBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("weather"),
    location: z.string(),
    temperature: z.number(),
    unit: z.enum(["F", "C"]),
    condition: z.string(),
    icon: z.string().optional(),
    humidity: z.number().optional(),
    wind: z.string().optional(),
    high: z.number().optional(),
    low: z.number().optional(),
    forecast: z.array(forecastDaySchema).optional(),
  }),
  z.object({
    type: z.literal("stats"),
    items: z.array(
      z.object({
        label: z.string(),
        value: z.string(),
        icon: z.string().optional(),
        trend: z.enum(["up", "down", "neutral"]).optional(),
        trendValue: z.string().optional(),
      })
    ),
  }),
  z.object({
    type: z.literal("keyValue"),
    items: z.array(
      z.object({
        key: z.string(),
        value: z.string(),
      })
    ),
  }),
  z.object({
    type: z.literal("list"),
    title: z.string().optional(),
    style: z.enum(["bullet", "numbered", "check"]).optional(),
    items: z.array(
      z.object({
        text: z.string(),
        checked: z.boolean().optional(),
        icon: z.string().optional(),
      })
    ),
  }),
  z.object({
    type: z.literal("table"),
    headers: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
  z.object({
    type: z.literal("timeline"),
    events: z.array(
      z.object({
        time: z.string(),
        title: z.string(),
        description: z.string().optional(),
      })
    ),
  }),
  z.object({
    type: z.literal("comparison"),
    items: z.array(
      z.object({
        name: z.string(),
        highlight: z.boolean().optional(),
        features: z.array(
          z.object({
            label: z.string(),
            value: z.string(),
          })
        ),
      })
    ),
  }),
  z.object({
    type: z.literal("card"),
    title: z.string(),
    subtitle: z.string().optional(),
    body: z.string().optional(),
    icon: z.string().optional(),
    badge: z.string().optional(),
    footer: z.string().optional(),
  }),
  z.object({
    type: z.literal("alert"),
    variant: z.enum(["info", "success", "warning", "error"]),
    title: z.string().optional(),
    message: z.string(),
  }),
  z.object({
    type: z.literal("progress"),
    items: z.array(
      z.object({
        label: z.string(),
        value: z.number(),
        color: z.string().optional(),
      })
    ),
  }),
  z.object({
    type: z.literal("metric"),
    value: z.string(),
    label: z.string(),
    change: z.string().optional(),
    changeDirection: z.enum(["up", "down", "neutral"]).optional(),
  }),
  z.object({
    type: z.literal("settings"),
    intro: z
      .string()
      .optional()
      .describe(
        "Optional short message shown above the settings controls when user wants to change bot/model/preferences"
      ),
  }),
  z.object({
    type: z.literal("evaluation"),
    passed: z.boolean(),
    revisionNeeded: z.boolean().optional(),
    summary: z.string().optional(),
    scores: z.object({
      completeness: z.number(),
      clarity: z.number(),
      usefulness: z.number(),
    }),
    averageScore: z.number(),
    issues: z.array(z.string()).optional(),
    recommendations: z.array(z.string()).optional(),
  }),
  z.object({
    type: z.literal("nextSteps"),
    title: z
      .string()
      .optional()
      .describe('Heading above the buttons, e.g. "Next Steps"'),
    items: z
      .array(
        z.object({
          label: z
            .string()
            .describe("Short button label shown to the user"),
          prompt: z
            .string()
            .describe(
              "Full user message submitted when the user clicks the button"
            ),
        })
      )
      .min(1)
      .max(5),
  }),
]);

export const renderUIParameters = z.object({
  title: z.string().optional().describe("Optional heading for the UI panel"),
  subtitle: z.string().optional().describe("Optional subheading"),
  blocks: z
    .array(uiBlockSchema)
    .min(1)
    .describe("Visual UI blocks to render for the user"),
});

export type UIBlock = z.infer<typeof uiBlockSchema>;
export type RenderUIPayload = z.infer<typeof renderUIParameters>;
