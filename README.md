# AgentFinder

AgentFinder is a Cloudflare Pages-ready dashboard for comparing the ecosystems that build, deploy, govern, host, or distribute AI agents.

The app is dependency-free and deploys as a static site from the repository root.

## Current Coverage

- 64 source-linked agentic platform profiles.
- Cloud, enterprise, developer, automation, voice/CX, and on-chain ecosystems.
- Company identity, specialties, builder mode, deployment, products, pricing, and official links per profile.
- Notable agents and templates nested inside their parent platform instead of a separate agent directory.
- Live Market Watch with a strict rolling 24-hour thought stream and 3D signal atlas.
- One animated, brand-colored bar per geographic insight, clickable country focus, regional camera presets, source inspection, zoom controls, and a complete list fallback.
- Signal Scout, a Pages Function news agent that matches incoming coverage against the 64 tracked platform names, deduplicates, categorizes, and ranks each item.
- MIT AI Agent Index, AI Agents List, Artificial Analysis, and cookie.fun as distinct research and discovery signals.
- Optional local Data Steward mode for prioritizing opaque pricing and incomplete platform records.

## Scoring Notes

The percentage shown on a platform card is an AgentFinder requirement match. It is calculated from the selected specialty, platform type, builder mode, deployment model, and evidence completeness. It is not an external benchmark score.

Model and coding-agent benchmarks remain in the source ledger so model capability is not blended into platform fit.

## Data Structure

- `data.js` contains the source catalog and platform records.
- `market-data.js` provides verified archive context while the first live sweep loads.
- `app.js` handles filtering, requirement matching, comparison, profiles, source views, geographic signal inference, and Data Steward rules.
- `functions/api/market-watch.js` combines direct official/news feeds with regional publishers across all five market regions at `/api/market-watch`, applies multilingual matching, balances coverage across sources and platforms, reports adapter health, and caches healthy sweeps for five minutes at the edge.
- `.github/workflows/signal-scout.yml` wakes the collector every five minutes even when nobody has AgentFinder open.
- `vendor/globe.gl.min.js` is a pinned Globe.GL 2.46.1 build used for the Three.js market globe.
- `assets/world-countries.geojson` contains Natural Earth 1:110m country boundaries.
- Source facts were checked on July 16, 2026.

Data Steward runs entirely in the browser. Its on/off state is stored locally and it does not transmit data or require an API key.

## Cloudflare Pages

Use these settings:

- Framework preset: `None`
- Build command: leave blank
- Build output directory: `/`

Market Watch works immediately with public-source discovery plus deterministic matching and classification. A Workers AI binding named `AI` remains optional for tighter summaries and classification.

For a persistent rolling archive, create a Workers KV namespace and bind it to the Pages project as `SIGNAL_STORE`. Signal Scout continues to run without this binding, but its history remains edge-only and may be evicted. With KV attached, every scheduled sweep merges newly discovered items into a 60-day archive.

Signal Scout polls its same-origin endpoint every five minutes while the app is open. The GitHub schedule performs an independent sweep every five minutes. Coverage comes from official sources and direct regional publishers across all five market regions.

Only signals surfaced within the last 24 hours appear as bars on the globe. Signal Scout uses a 14-day discovery horizon so regional feeds can be caught between publication cycles, but each URL receives one fixed 24-hour globe window from the moment it is first surfaced. Older verified records remain available in List view until archive retention removes them; they never count toward the live 3D market view.

The globe uses reported geography when an adapter supplies it, then explicit affected-market language, then a labeled platform-origin inference. Nearby dots are gently spread around a shared location so every insight remains clickable. Signals without a reliable location stay in List view instead of being assigned an invented coordinate.

## Local Preview

Run `npm run serve`, then open `http://localhost:4173`.

## Visual Asset

The supplied AgentFinder identity artwork lives at `assets/agent-finder-logo.png` and is used for the favicon, page chrome, and animated Signal Scout. The hero image in `assets/agent-ops-hero.png` was generated for this project with the built-in image generation tool.

Globe.GL is MIT licensed; its license is included at `vendor/LICENSE.globe-gl.txt`. Natural Earth data is public domain.
