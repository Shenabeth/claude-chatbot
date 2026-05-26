# ChatBot

A multi-personality AI chatbot built with Next.js and the Vercel AI SDK, with generative UI, tool calling, and workflow patterns.

## Models

- Claude 3.5 Haiku — Fastest & cheapest
- Claude 3.5 Sonnet — Smart & fast (default)
- Claude 3 Opus — Most powerful

## Personalities

- **Default** 🤖 — Helpful, friendly assistant
- **UwUBot** ✨ — Kawaii uwu-speaking bot
- **NerdBot** 🤓 — Smug, pedantic know-it-all
- **MarketingBot** 📊 — Marketing strategist with specialized tools

## Features

### Generative UI (all bots)

Every bot can render rich visual cards instead of text walls using the `renderUI` tool:

- Weather, stats, tables, lists, timelines, comparisons, cards, alerts, progress bars, metrics
- In-chat **settings panel** — change personality, model, or start a new chat from within a message
- All UI content is **saveable to files** as markdown

### AI SDK Workflow Patterns

| Pattern | How it's implemented |
|---|---|
| **Sequential Processing** | `maxSteps` multi-step agent loop — the model can call tools, receive results, and continue in order (generate → evaluate → revise) |
| **Parallel Processing** | MarketingBot calls multiple tools in one step (e.g. brief + calendar + tasks + competitors together) |
| **Evaluation/Feedback Loops** | `evaluateResponse` tool runs self-assessment + programmatic checks; if quality is below threshold, the model revises deliverables once |
| **Orchestration** | API route coordinates model, system prompts, tools, and frontend UI compilation |
| **Routing** | Personality-based tool/prompt selection, marketing keyword detection, bot switch prompts, and prompt-based off-topic redirects |

### Tools

**All bots:**
- `renderUI` — Render structured visual cards in chat
- `evaluateResponse` — Quality-check deliverables and trigger revision when needed

**MarketingBot only:**
- `createContentCalendar` — Content calendar with schedule entries
- `createTaskList` — Prioritized task list with deadlines
- `createCampaignBrief` — Campaign brief with goals, audience, and tactics
- `analyzeCompetitors` — Competitor analysis with findings

### Evaluation Loop

For structured deliverables, bots follow this loop:

1. **Generate** — Produce deliverables via `renderUI` and/or marketing tools
2. **Evaluate** — Call `evaluateResponse` with self-scores and deliverable snapshots
3. **Revise** — If the average score is below 7/10 or programmatic checks fail, improve and regenerate (max one revision)
4. **Display** — Show a quality review card with scores, issues, and recommendations

Programmatic checks validate things like missing calendar entries, empty task lists, and incomplete briefs.

### Chat UX

- **Stop button** — Halt streaming mid-response
- **Per-bot session boundaries** — Switching bots resets API context so responses match the selected personality
- **Save to Files** — Export message text and generative UI content as markdown

## Setup

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/chatbot.git
cd chatbot
npm install
```

### 2. Add your API key

Create a `.env.local` file in the root:

```
ANTHROPIC_API_KEY=sk-ant-...
```

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repo
3. In **Environment Variables**, add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-your-key-here`
4. Click **Deploy**

## Tech Stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [Vercel AI SDK](https://sdk.vercel.ai/) (`ai` + `@ai-sdk/anthropic`)
- Edge runtime for streaming responses
- [React Markdown](https://github.com/remarkjs/react-markdown) + [remark-gfm](https://github.com/remarkjs/remark-gfm)
