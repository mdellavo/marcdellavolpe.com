# marcdellavolpe.com

Personal site, built with [Eleventy](https://www.11ty.dev/) and deployed to GitHub Pages.

```sh
npm install
npm start        # dev server with live reload at http://localhost:8080
npm run build    # output in _site/
```

GitHub data is fetched at build time (`src/_data/github.js`) and cached in `.cache/` for a day.
Set `GITHUB_TOKEN` (e.g. `GITHUB_TOKEN=$(gh auth token) npm start`) to avoid the unauthenticated rate limit.

- **Featured projects:** `src/_data/projects.yaml` (only repos with a commit in the last year are shown; order with `pin: top`/`pin: bottom`, the rest sort by latest commit)
- **Name, links, email:** `src/_data/site.json`
- **Styles:** `src/css/site.css` (plain modern CSS: layers, nesting, oklch colors, container queries; light theme only)

Deploys run on every push to `master`, nightly (so projects appear or drop off as commit activity changes), and on demand from the Actions tab.

## License

Licensed under the GNU General Public License v3.0 or later. See [LICENSE](LICENSE).
