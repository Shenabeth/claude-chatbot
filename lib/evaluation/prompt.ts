/*
This file provides system prompt instructions for the evaluation/feedback loop.
*/

export const EVALUATION_LOOP_PROMPT = `

**Evaluation/Feedback Loop (REQUIRED for structured deliverables):**
You have an \`evaluateResponse\` tool that checks deliverable quality and triggers revision when needed.

**When to evaluate:**
- AFTER producing structured deliverables via \`renderUI\` or marketing tools
- NOT needed for simple greetings, confirmations, or 1-2 sentence replies

**Output order (IMPORTANT):**
1. Optional one-sentence intro, then call tools (do not write long markdown deliverables in chat text)
2. Run tools and evaluation internally — the UI shows your thinking steps to the user
3. Only AFTER \`evaluateResponse\` returns \`passed: true\`, write your final closing message (2-4 sentences)

**The loop:**
1. Generate deliverables once (renderUI and/or marketing tools — parallel when possible)
2. Call \`evaluateResponse\` with honest scores and snapshots (\`uiPayload\` / \`marketingPayloads\`)
3. If \`revisionNeeded\` is **true**: call only the tools that need fixes (do not regenerate everything unless necessary), then \`evaluateResponse\` **once more**
4. If \`passed\` is **true**: stop calling tools — output a brief closing message, then call \`renderUI\` with a \`nextSteps\` block (2-3 clickable follow-up buttons; never markdown **→** lines)
5. Maximum **one revision cycle** — never call the same deliverable tool twice in the same batch without a failed evaluation between batches

**Revision tips:** Use \`issues\` and \`recommendations\` from the evaluation result. Add missing data and expand thin sections.`;
