# Hackathon Scout

A zero-budget AI agent that scouts hackathons you can actually enter and finish — with every step traced in **Sentry Agent Tracing**.

**Live demo:** https://ilhamzjr.github.io/hackathon-scout-agent/

Built for the [Sentry Agent Tracing Challenge](https://dev.to/challenges/sentry-2026-12-02) on DEV.

## What the agent does

1. **Plans** — a model call turns your goal + skills into search queries and criteria.
2. **Calls tools in parallel** — Hacker News (Algolia), GitHub repository search, and DEV articles.
3. **Recovers** — if a tool fails (there is a chaos toggle that breaks the first GitHub call on purpose), the agent retries on the healthy endpoint instead of dying.
4. **Synthesizes** — a second model call ranks up to 5 opportunities using only tool evidence. It is instructed never to invent prizes, deadlines, or eligibility.

## How it is traced

Manual instrumentation following Sentry's agent-tracing span schema:

| Span | `op` | Key attributes |
| --- | --- | --- |
| `invoke_agent Hackathon Scout` | `gen_ai.invoke_agent` | `gen_ai.agent.name`, `gen_ai.agent.version`, `gen_ai.conversation.id`, input/output messages |
| `chat openrouter/free` (planner, synthesizer) | `gen_ai.chat` | `gen_ai.system`, `gen_ai.request.model`, `gen_ai.response.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, finish reasons |
| `execute_tool search_*` | `gen_ai.execute_tool` | `gen_ai.tool.name`, `gen_ai.tool.call.id`, `gen_ai.tool.call.arguments`, `gen_ai.tool.output`, error status on failure |

Plus Sentry Logs for chat completions, tool failures, and rate-limit backoffs. Token counts come from the provider's usage response.

## The $0 stack

- Hosting: GitHub Pages
- Model: OpenRouter free tier (`openrouter/free`), bring your own key — it stays in your browser's localStorage and is sent only to `openrouter.ai`
- Tools: public Hacker News, GitHub, and DEV APIs
- Observability: Sentry free Developer plan, `@sentry/browser` via CDN

Everything is one static `index.html`. No build step, no server, no keys in the repo. (First attempt used a no-key model endpoint; its anonymous tier rejected agent prompts — the failed traces are part of the story in the DEV post.)

## Run it yourself

Open the live demo, paste a free OpenRouter key from https://openrouter.ai/settings/keys, and press **Run agent**. Or fork this repo, enable GitHub Pages, and swap the DSN in `Sentry.init` for your own project's DSN to send traces to your Sentry org.
