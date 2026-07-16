# AgentFinder

AgentFinder is a Cloudflare Pages-ready dashboard for comparing the ecosystems that build, deploy, govern, host, or distribute AI agents.

The app is dependency-free and deploys as a static site from the repository root.

## Current Coverage

- 64 source-linked agentic platform profiles.
- Cloud, enterprise, developer, automation, voice/CX, and on-chain ecosystems.
- Company identity, specialties, builder mode, deployment, products, pricing, and official links per profile.
- Notable agents and templates nested inside their parent platform instead of a separate agent directory.
- MIT AI Agent Index, AI Agents List, Artificial Analysis, and cookie.fun as distinct research and discovery signals.
- Optional local Data Steward mode for prioritizing opaque pricing and incomplete platform records.

## Scoring Notes

The percentage shown on a platform card is an AgentFinder requirement match. It is calculated from the selected specialty, platform type, builder mode, deployment model, and evidence completeness. It is not an external benchmark score.

Model and coding-agent benchmarks remain in the source ledger so model capability is not blended into platform fit.

## Data Structure

- `data.js` contains the source catalog and platform records.
- `app.js` handles filtering, requirement matching, comparison, profiles, source views, and Data Steward rules.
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

The hero image in `assets/agent-ops-hero.png` was generated for this project with the built-in image generation tool. It depicts a human operator supervising multiple AI workflows with coral, cyan, and green practical lighting and no embedded interface text.
