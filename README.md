# SolveEverything: Claude's build

This is the site that solveeverything.io serves. Genetor's earlier one-page draft is in the git history (commit fa024e8).

- Nine pages: home, campaigns, one campaign, discoveries, one discovery, leaderboard, how it works, volunteer, and report a finding.
- Campaigns, datasets, the leaderboard and discoveries load live from the SolveEverything Wix site. The volunteer and report forms submit to Wix Forms. `js/wix/` is the Wix data layer, and `js/wix/config.js` holds the site's public client id.
- Live on solveeverything.io since Dec 13, 2026 (served by Vercel). Search engines may index it.
- Plain static files: no build step.
- D chose this build as the base (Dec 13, 2026). It now uses Genetor's look and wording: Genetor's colour palette, glowing cyan buttons and cards, the "Solve Everything" title and tagline, the panel image (`images/panels.webp`), the mission paragraph and the six research areas.
