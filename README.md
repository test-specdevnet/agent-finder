# AgentFinder

AgentFinder is a Cloudflare Pages-ready prototype for comparing, sorting, and monitoring AI agents before giving them real workflow access.

It is intentionally dependency-free: deploy the repository root as a static site.

## What It Includes

- Production-fit filters for agent use case, autonomy, integrations, budget, and risk tolerance.
- Ranked agent cards with cursor-tracked glass effects.
- Comparison drawer for side-by-side agent evaluation.
- Benchmark pulse and market signal views.
- Optional internal "Data Steward" agent mode for sorting, flagging, and explaining dataset quality.
- Local demo data stored in `app.js`, ready to replace with API or JSON-backed records.

## Cloudflare Pages

Use these settings:

- Framework preset: `None`
- Build command: leave blank
- Build output directory: `/`

## Local Preview

Open `index.html` directly in a browser. No server is required.

## Data Notes

The included agents are seed/demo records for product development. Treat them as placeholders until you connect a verified source pipeline, vendor submissions, or internal evaluation results.

Suggested production data fields:

- `name`
- `company`
- `category`
- `useCases`
- `autonomy`
- `integrations`
- `guardrails`
- `benchmarks`
- `pricing`
- `evidence`
- `lastVerified`
- `risk`
- `notes`

