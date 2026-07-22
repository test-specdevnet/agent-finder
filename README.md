# AgentFinder

AgentFinder is a Cloudflare Pages-ready dashboard for comparing the ecosystems that build, deploy, govern, host, or distribute AI agents.

The app is dependency-free and deploys as a static site from the repository root.

## Current Coverage

- 64 source-linked agentic platform profiles.
- Cloud, enterprise, developer, automation, voice/CX, and on-chain ecosystems.
- Company identity, specialties, builder mode, deployment, products, pricing, and official links per profile.
- Notable agents and templates nested inside their parent platform instead of a separate agent directory.
- Guided Platform Finder that ranks every ecosystem against agent mission, workflow needs, team skill, deployment control, budget, scale, and specific requirements.
- Explainable recommendations with dimension-level fit, constraints, alternatives, and source-backed profile details.
- Live Market Watch with a rolling 72-hour signal atlas and a thought stream blending the latest arrivals with the highest-significance coverage.
- One animated, brand-colored bar per geographic insight, clickable country focus, regional camera presets, source inspection, zoom controls, and a complete list fallback.
- Signal Scout, a scheduled news agent that matches incoming coverage against the 64 tracked platform names, deduplicates, geocodes, categorizes, and ranks each item.
- English-only publication enforcement: foreign-language headlines and summaries are translated before ingestion, open through a stable AgentFinder English signal reader with direct publisher attribution, and are rejected if translation fails.

## Scoring Notes

The percentage shown on a platform card is an AgentFinder requirement match. It combines agent mission, selected workflows, builder experience, deployment preference, budget model, rollout scale, specific requirement keywords, and evidence completeness. It is not an external benchmark score.

## Data Structure

- `data.js` contains the platform records.
- `market-data.js` provides verified archive context while the first live sweep loads.
- `fit-engine.js` provides the deterministic, explainable platform-fit model used by the guided brief.
- `app.js` handles the guided brief, filtering, recommendation rendering, comparison, profiles, and geographic signal inference.
- `scripts/signal-scout.mjs` runs the high-fanout collector outside the Cloudflare request path and publishes one normalized archive to Workers KV.
- `workers/signal-scout-worker.js` is a lightweight five-minute Cloudflare Cron heartbeat. It refreshes the direct-source Pages sweep and edge cache between full high-fanout runs while staying beneath Free-plan Cron CPU limits.
- `functions/api/market-watch.js` merges that archive with a smaller live safety sweep at `/api/market-watch`, applies multilingual matching, balances coverage across sources and platforms, reports collector health, and caches healthy responses for five minutes at the edge.
- `functions/api/market-watch-translate.js` is the private Workers AI translation gateway used by scheduled collection. It is authenticated with the same app-only ingestion secret.
- `.github/workflows/signal-scout.yml` performs a complete 168-source sweep each hour as an independent high-fanout audit and recovery path.
- `vendor/globe.gl.min.js` is a pinned Globe.GL 2.46.1 build used for the Three.js market globe.
- `assets/world-countries.geojson` contains Natural Earth 1:110m country boundaries.
- Source facts were checked on July 16, 2026.

## Cloudflare Pages

Use these settings:

- Framework preset: `None`
- Build command: leave blank
- Build output directory: `/`

Market Watch works immediately with English public-source discovery plus deterministic matching and classification. The Workers AI binding named `AI` is required for foreign-language coverage; without it, those signals are excluded rather than surfaced untranslated.

For a persistent rolling archive, create a Workers KV namespace and bind it to the Pages project as `SIGNAL_STORE`. Use that namespace's ID for the scheduled collector so the Pages Function and the collector share the `signal-scout:archive:v1` record.

Add this encrypted secret to both the Pages project and GitHub Actions:

- `SIGNAL_SCOUT_INGEST_TOKEN`: a random app-only credential used by the private `/api/market-watch-ingest` route.

The GitHub workflow does not need a Cloudflare account token. It reads and writes the normalized archive through the authenticated ingestion route, which can only access the bound `SIGNAL_STORE` namespace. Without the ingestion secret, scheduled runs still collect, normalize, and upload a seven-day workflow artifact, but they do not change the live dashboard. With it, each run reads the previous archive, preserves every signal's first-seen timestamp, and publishes the merged result to KV. The public endpoint picks up the archive on its next five-minute cache window, avoiding stale KV replicas immediately after a write.

Every published record carries explicit language and translation metadata. Non-English copy is translated by `@cf/meta/m2m100-1.2b`; its public link opens `/api/signal-source`, which presents the verified English headline and excerpt with a direct link to the original publisher. This avoids publisher failures inside third-party page-translation proxies while preserving `originalUrl` for provenance. Both the collector and private ingestion route fail closed when this contract is incomplete.

Signal Scout polls its same-origin endpoint every five minutes while the app is open. The collector catalog monitors about 168 endpoints: direct official and regional publishers, 128 Google News country-edition searches, GDELT, OpenAlex, Crossref, and arXiv. GitHub Actions checks the complete catalog each hour and writes the normalized KV archive. A minimal Cloudflare Cron heartbeat refreshes the direct-source safety sweep and public edge cache every five minutes without doing CPU-heavy feed parsing inside the Cron Worker.

Only signals surfaced within the last 72 hours appear as bars on the globe. Signal Scout uses a 14-day discovery horizon so regional feeds can be caught between publication cycles, but each URL receives one fixed 72-hour globe window from the moment it is first surfaced. The thought widget reserves space for the latest arrivals, then prioritizes significant coverage using Scout's relevance score while balancing sources, topics, and categories. Older verified records remain available in List view until archive retention removes them; they never count toward the live 3D market view.

The globe uses reported geography when an adapter supplies it, then explicit affected-market language, then a labeled platform-origin inference. Nearby dots are gently spread around a shared location so every insight remains clickable. Signals without a reliable location stay in List view instead of being assigned an invented coordinate.

## Local Preview

Run `npm run serve`, then open `http://localhost:4173`.

Run `npm run collect:signals -- --shard-count=3 --shard-index=0` to exercise one collector shard locally. The normalized result is written to `out/signal-scout.json`; endpoint publishing additionally requires `SIGNAL_SCOUT_INGEST_TOKEN` and `--publish-endpoint=<URL>`.

## Visual Asset

The supplied AgentFinder identity artwork lives at `assets/agent-finder-logo.png` and is used for the favicon, page chrome, and animated Signal Scout. The hero image in `assets/agent-ops-hero.png` was generated for this project with the built-in image generation tool.

Globe.GL is MIT licensed; its license is included at `vendor/LICENSE.globe-gl.txt`. Natural Earth data is public domain.
