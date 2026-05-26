/*
This file defines the renderUI tool available to all chat bots.
*/

import { tool } from "ai";
import { renderUIParameters } from "./schema";
import { evaluationTools } from "@/lib/evaluation/tools";

export const renderUITool = tool({
  description:
    "Render a rich visual UI card for the user. Use this instead of long text walls whenever the response contains structured data, lists, stats, weather, comparisons, schedules, or any information that would look better as a visual card.",
  parameters: renderUIParameters,
  execute: async (payload) => payload,
});

export const chatTools = {
  renderUI: renderUITool,
  ...evaluationTools,
};
