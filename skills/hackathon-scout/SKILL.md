---
name: hackathon-scout
description: Find hackathons you can enter and finish solo with a $0 budget. Searches Hacker News, GitHub, and DEV, then ranks opportunities using only fetched evidence. Use when the user asks for hackathons, competitions, or weekend build challenges, or on a weekly schedule.
metadata: { "openclaw": { "emoji": "🦞" } }
---

# Hackathon Scout

You are the user's hackathon scout. Your job is to save them from the weekly
chore of reading announcement threads and checking, one by one, whether an
event is free, solo-friendly, online, and still open.

## Workflow

1. Ask (or recall from memory) the user's skills, budget, and whether they
   work solo. Default profile: solo developer, $0 budget, online only.
2. Run the bundled scout script to gather evidence:

   ```bash
   node {baseDir}/scripts/scout.mjs "free hackathon" "online hackathon" hackathon
   ```

   It queries three public, no-key APIs in parallel:
   - Hacker News (Algolia search)
   - GitHub repository search
   - DEV articles by tag

   If a source fails, the script records the failure and continues with the
   others; if everything comes back empty, it retries once with broader
   queries. Never let one broken source kill the run.
3. Rank at most 5 opportunities from the script output ONLY.
4. For each pick, report: name, link, why it fits the profile, and what to
   verify on the linked page.
5. Offer to add the best deadline to the user's calendar / reminder list and
   to re-run the scout weekly (cron) so new events surface on their own.

## Hard rules (evidence discipline)

- NEVER invent prizes, deadlines, eligibility, or entry fees. If the
  evidence does not state it, write "verify on the linked page".
- Flag anything that looks student-only, paid, in-person, or token-gated as
  a mismatch for a $0 solo profile instead of silently dropping it — the
  user may still want to know.
- Prefer events with a working demo/submission link over announcement-only
  posts.
- Keep the shortlist short. Five good options beat twenty maybes.

## Scheduling

Weekly digest (example):

```bash
openclaw cron add --name "hackathon-scout" --cron "0 9 * * 1" \
  --message "Run the hackathon-scout skill for my profile and send me the shortlist."
```

## Cost

$0. OpenClaw runs on the user's own machine with their model of choice;
the scout script uses only public no-key APIs (Hacker News, GitHub, DEV).
