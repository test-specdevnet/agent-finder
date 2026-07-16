# AgentFinder

AgentFinder is a Cloudflare Pages-ready dashboard for comparing AI agent products by scenario fit, control model, deployment, integrations, and source depth.

The app is dependency-free and deploys as a static site from the repository root.

## Current Coverage

- 38 source-linked agent records.
- MIT AI Agent Index 2025 product coverage.
- AI Agents List discovery records for coding, browser, and framework agents.
- Artificial Analysis agentic and coding-agent benchmark context.
- cookie.fun market and mindshare coverage, deliberately kept separate from production-fit scoring.
- Optional local Data Steward mode for prioritizing thinly sourced or high-autonomy records.

## Scoring Notes

The percentage shown on an agent card is an AgentFinder scenario match. It is calculated from the selected workflow, category, control ceiling, deployment model, and linked source depth. It is not an external benchmark score.

External benchmark coverage remains in the Performance Pulse workspace so product fit and model performance are not blended into one misleading number.

## Data Structure

- `data.js` contains the source catalog and agent records.
- `app.js` handles filtering, scenario matching, comparison, profiles, source views, and Data Steward rules.
- Source facts were checked on July 16, 2026.

Data Steward runs entirely in the browser. Its on/off state is stored locally and it does not transmit data or require an API key.

## Cloudflare Pages

Use these settings:

- Framework preset: `None`
- Build command: leave blank
- Build output directory: `/`

## Local Preview

Run `npm run serve`, then open `http://localhost:4173`.

## Visual Asset

The hero image in `assets/agent-ops-hero.png` was generated for this project with the built-in image generation tool. The prompt specified a wide cinematic operations scene with a human operator supervising multiple AI workflows, left-side negative space, coral/cyan/green practical lighting, and no logos or embedded interface text.
