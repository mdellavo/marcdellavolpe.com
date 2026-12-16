# marcdellavolpe.com

Personal site, built with [Eleventy](https://www.11ty.dev/) and deployed to GitHub Pages.

```sh
npm install
npm start        # dev server with live reload at http://localhost:8080
npm run build    # output in _site/
```

GitHub data is fetched at build time (`src/_data/github.js`) and cached in `.cache/` for a day.
Set `GITHUB_TOKEN` (e.g. `GITHUB_TOKEN=$(gh auth token) npm start`) to avoid the unauthenticated rate limit.

- **Featured projects / exclusions:** `src/_data/projects.json`
- **Name, links, email:** `src/_data/site.json`
- **Styles:** `src/css/site.css` (plain modern CSS: layers, nesting, `light-dark()`, container queries)

Deploys run on every push to `master`, nightly (to pick up new GitHub activity), and on demand from the Actions tab.
