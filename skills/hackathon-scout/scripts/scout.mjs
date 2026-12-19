#!/usr/bin/env node
// Hackathon Scout evidence gatherer for the OpenClaw skill.
// No API keys. Queries Hacker News, GitHub, and DEV in parallel and
// prints a Markdown evidence pack for the agent to rank.
// Usage: node scout.mjs [hn_query] [github_query] [dev_tag]

const [hnQuery = "free hackathon", ghQuery = "online hackathon", devTag = "hackathon"] =
  process.argv.slice(2);

async function getJSON(url) {
  const res = await fetch(url, { headers: { "User-Agent": "hackathon-scout-openclaw" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).hostname}`);
  return res.json();
}

async function searchHN(q) {
  const d = await getJSON(
    `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q)}&tags=story&hitsPerPage=6`
  );
  return d.hits.map((h) => ({
    title: h.title,
    url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
    note: `${h.points ?? 0} points, ${h.num_comments ?? 0} comments`,
  }));
}

async function searchGitHub(q) {
  const d = await getJSON(
    `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=updated&per_page=6`
  );
  return (d.items || []).map((r) => ({
    title: r.full_name,
    url: r.html_url,
    note: (r.description || "").slice(0, 140),
  }));
}

async function searchDEV(tag) {
  const d = await getJSON(`https://dev.to/api/articles?tag=${encodeURIComponent(tag)}&per_page=6`);
  return d.map((a) => ({
    title: a.title,
    url: a.url,
    note: (a.description || "").slice(0, 140),
  }));
}

async function gather(hn, gh, tag) {
  const sources = [
    ["Hacker News", () => searchHN(hn)],
    ["GitHub", () => searchGitHub(gh)],
    ["DEV", () => searchDEV(tag)],
  ];
  const settled = await Promise.allSettled(sources.map(([, fn]) => fn()));
  return sources.map(([name], i) => ({
    name,
    items: settled[i].status === "fulfilled" ? settled[i].value : [],
    error: settled[i].status === "rejected" ? String(settled[i].reason.message || settled[i].reason) : null,
  }));
}

let results = await gather(hnQuery, ghQuery, devTag);
const total = results.reduce((n, r) => n + r.items.length, 0);
if (total === 0) {
  console.log("_All sources empty; retrying with broader queries._\n");
  results = await gather("hackathon", "hackathon agent", "hackathon");
}

console.log("# Hackathon evidence pack");
console.log(`Queries: HN="${hnQuery}" GitHub="${ghQuery}" DEV tag="${devTag}"\n`);
for (const { name, items, error } of results) {
  console.log(`## ${name}`);
  if (error) console.log(`- (source failed: ${error} — continue with the others)`);
  if (!items.length && !error) console.log("- (no results)");
  for (const it of items) console.log(`- [${it.title}](${it.url}) — ${it.note}`);
  console.log("");
}
console.log(
  "Rank at most 5 for a solo, $0, online profile using ONLY this evidence. " +
    "Do not invent prizes, deadlines, or eligibility; flag anything unstated as 'verify on the linked page'."
);
