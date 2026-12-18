// Builds the featured project list from src/_data/projects.yaml plus the
// GitHub API, at build time. Only repos with a commit inside the configured
// window are returned: `pin: top` ones in YAML order, then the rest by latest
// commit (newest first), then `pin: bottom` ones in YAML order. Locally, API
// responses are cached in .cache/ for a day;
// the nightly CI build picks up new commits automatically.
import Fetch from "@11ty/eleventy-fetch";
import yaml from "js-yaml";
import { readFile } from "node:fs/promises";

const USER = "mdellavo";
const config = yaml.load(await readFile(new URL("./projects.yaml", import.meta.url), "utf8"));

const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const api = (path) =>
  Fetch(`https://api.github.com${path}`, { duration: "1d", type: "json", fetchOptions: { headers } });

async function loadProject({ repo, blurb, url, pin }) {
  const r = await api(`/repos/${USER}/${repo}`);
  if (r.private) throw new Error(`${repo} is private; only public repos can be featured`);

  // Date of the latest commit on the default branch (pushed_at also moves on
  // pushes without new commits, so it isn't used here).
  let lastCommit = null;
  try {
    const [c] = await api(`/repos/${USER}/${repo}/commits?per_page=1`);
    lastCommit = c?.commit.committer.date ?? null;
  } catch (err) {
    if (!String(err.message).includes("409")) throw err; // 409 = empty repo
  }

  return {
    name: r.name,
    description: blurb || r.description || "",
    url: url || r.homepage || r.html_url,
    sourceUrl: r.html_url,
    language: r.language,
    lastCommit,
    pin: pin ?? null,
  };
}

export default async function () {
  const projects = config.projects ?? [];
  const cutoff = Date.now() - (config.active_within_days ?? 365) * 86_400_000;

  let loaded;
  try {
    loaded = await Promise.all(projects.map(loadProject));
  } catch (err) {
    // Never deploy an empty project list from CI; locally, degrade gracefully.
    if (process.env.CI) throw err;
    console.warn(`[github] fetch failed, building without projects: ${err.message}`);
    return { featured: [] };
  }

  for (const p of projects) {
    if (p.pin && !["top", "bottom"].includes(p.pin)) throw new Error(`${p.repo}: pin must be top or bottom, not "${p.pin}"`);
  }
  const active = loaded.filter((p) => p.lastCommit && new Date(p.lastCommit) >= cutoff);
  // Pinned groups keep their YAML order; the rest go by latest commit, newest first.
  const featured = [
    ...active.filter((p) => p.pin === "top"),
    ...active.filter((p) => !p.pin).sort((a, b) => new Date(b.lastCommit) - new Date(a.lastCommit)),
    ...active.filter((p) => p.pin === "bottom"),
  ];
  const hidden = loaded.filter((p) => !featured.includes(p)).map((p) => p.name);
  if (hidden.length) console.log(`[github] hidden (no commit in window): ${hidden.join(", ")}`);

  return { featured };
}
