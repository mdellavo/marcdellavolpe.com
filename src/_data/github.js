// Pulls public repos from the GitHub API at build time.
// Locally, responses are cached in .cache/ for a day. In CI the nightly
// workflow rebuilds so the site picks up new activity automatically.
import Fetch from "@11ty/eleventy-fetch";
import { readFile } from "node:fs/promises";

const USER = "mdellavo";
const config = JSON.parse(await readFile(new URL("./projects.json", import.meta.url)));

async function fetchRepos() {
  const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const repos = [];
  for (let page = 1; page <= 5; page++) {
    // /users/:user/repos only ever returns public repos, even with a token.
    const url = `https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed&page=${page}`;
    const batch = await Fetch(url, { duration: "1d", type: "json", fetchOptions: { headers } });
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos;
}

function shape(r, blurb) {
  return {
    name: r.name,
    description: blurb || r.description || "",
    url: r.html_url,
    homepage: r.homepage || null,
    language: r.language,
    stars: r.stargazers_count,
    pushedAt: r.pushed_at,
  };
}

export default async function () {
  let repos;
  try {
    repos = await fetchRepos();
  } catch (err) {
    // Never deploy an empty project list from CI; locally, degrade gracefully.
    if (process.env.CI) throw err;
    console.warn(`[github] fetch failed, building without GitHub data: ${err.message}`);
    return { featured: [], recent: [] };
  }

  const byName = new Map(repos.map((r) => [r.name, r]));
  const featuredNames = new Set(config.featured.map((f) => f.repo));

  const featured = config.featured
    .filter((f) => byName.has(f.repo))
    .map((f) => shape(byName.get(f.repo), f.blurb));

  const recent = repos
    .filter((r) => !r.fork && !r.archived && !featuredNames.has(r.name) && !config.exclude.includes(r.name))
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, config.recentCount)
    .map((r) => shape(r));

  return { featured, recent };
}
