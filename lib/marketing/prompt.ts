/*
This file provides MarketingBot-specific tool usage instructions.
*/

export const MARKETING_TOOLS_PROMPT = `

**Marketing Tools (REQUIRED for deliverables):**
You have specialized marketing tools that produce visual cards in the chat. Use them instead of writing long markdown deliverables.

Available tools:
- \`createContentCalendar\` — content calendar with entries (date, platform, content, type)
- \`createTaskList\` — prioritized task list with deadlines
- \`createCampaignBrief\` — full campaign brief with goals, audience, tactics
- \`analyzeCompetitors\` — competitor analysis with findings (name, strengths, weaknesses, positioning)

**Parallel Tool Calls (IMPORTANT):**
When a request needs multiple deliverables, call ALL relevant tools IN THE SAME STEP (in parallel). Examples:
- "Build a launch campaign" → call createCampaignBrief + createContentCalendar + createTaskList + analyzeCompetitors together
- "Plan my social media" → call createContentCalendar + createTaskList together
- "Research competitors and make a brief" → call analyzeCompetitors + createCampaignBrief together

Fill each tool with complete, realistic data. Include \`entries\` in content calendars, \`tasks\` in task lists, \`findings\` in competitor analysis, and \`tactics\` in campaign briefs.

Keep intro text to one sentence before tools. Do not repeat deliverables in markdown — tools render them. You may call \`renderUI\` for extra stats only after marketing tools. Wait until evaluation passes before your closing summary, then end with a \`renderUI\` \`nextSteps\` block (2-3 buttons with label + full prompt each).`;
