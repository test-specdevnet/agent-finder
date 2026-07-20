import assert from "node:assert/strict";
import test from "node:test";

import { activeNewsSources, sourceCountryGeo } from "../functions/api/market-watch.js";
import { onRequestGet as readIngestedArchive, onRequestPost as ingestArchive } from "../functions/api/market-watch-ingest.js";
import { parseOpenAlex, runCollector, selectSourceShard } from "../scripts/signal-scout/collector.mjs";
import { buildFanoutSources } from "../scripts/signal-scout/sources.mjs";
import signalScoutHeartbeat, { MARKET_WATCH_URL } from "../workers/signal-scout-worker.js";

test("the fanout catalog covers at least 160 endpoints and every market region", () => {
  const sources = buildFanoutSources({
    baseSources: activeNewsSources(0),
    geoResolver: sourceCountryGeo,
    now: Date.parse("2026-07-19T12:00:00Z")
  });
  const regionCounts = sources.reduce((counts, source) => {
    if (source.geo?.region) counts[source.geo.region] = (counts[source.geo.region] || 0) + 1;
    return counts;
  }, {});

  assert.ok(sources.length >= 160);
  assert.deepEqual(Object.keys(regionCounts).sort(), ["asia-pacific", "europe", "latin-america", "middle-east-africa", "north-america"]);
  assert.ok(Object.values(regionCounts).every((count) => count >= 4));
  assert.equal(new Set(sources.map((source) => source.id)).size, sources.length);
});

test("sharding repeats core sources and distributes regional searches", () => {
  const sources = [
    { id: "core", schedule: "always" },
    ...Array.from({ length: 30 }, (_, index) => ({ id: `regional-${index}`, schedule: "sharded" }))
  ];
  const shards = Array.from({ length: 3 }, (_, index) => selectSourceShard(sources, index, 3));
  const regionalIds = new Set(shards.flat().filter((source) => source.schedule === "sharded").map((source) => source.id));

  assert.ok(shards.every((shard) => shard.some((source) => source.id === "core")));
  assert.equal(regionalIds.size, 30);
});

test("the Cloudflare cron heartbeat refreshes Market Watch with one request", async () => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  let scheduledWork;
  globalThis.fetch = async (url) => {
    requests.push(String(url));
    return new Response("{}", { status: 200 });
  };
  try {
    await signalScoutHeartbeat.scheduled(
      { scheduledTime: Date.parse("2026-07-19T12:00:00Z") },
      {},
      { waitUntil(promise) { scheduledWork = promise; } }
    );
    await scheduledWork;
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.equal(requests.length, 1);
  assert.ok(requests[0].startsWith(`${MARKET_WATCH_URL}?scheduled=cloudflare-`));
});

test("OpenAlex records use institution country geography", () => {
  const [item] = parseOpenAlex({ results: [{
    id: "https://openalex.org/W1",
    display_name: "Agentic AI systems for resilient public services",
    publication_date: "2026-07-19",
    type: "article",
    abstract_inverted_index: null,
    authorships: [{ institutions: [{ country_code: "KE" }] }],
    primary_location: { landing_page_url: "https://example.org/agentic-systems", source: { display_name: "Example Journal" } }
  }] });

  assert.equal(item.geo.label, "Kenya");
  assert.equal(item.geo.region, "middle-east-africa");
});

test("collector preserves first-seen time while publishing fresh regional counts", async () => {
  const now = Date.parse("2026-07-19T12:00:00Z");
  const surfacedAt = "2026-07-19T10:00:00.000Z";
  const url = "https://example.ke/agent-platform-launch";
  const source = {
    id: "curated-kenya",
    name: "Kenya Technology Desk",
    kind: "curated",
    schedule: "always",
    items: [{
      title: "Kenyan companies launch a production AI agent platform",
      description: "The agentic AI service orchestrates enterprise workflows.",
      url,
      source: "Kenya Technology Desk",
      publishedAt: "2026-07-19T09:00:00Z",
      geo: { label: "Kenya", lat: -1.2921, lng: 36.8219, region: "middle-east-africa" }
    }]
  };
  const envelope = await runCollector({
    catalogSources: [source],
    selectedSources: [source],
    historicalEnvelope: { items: [{
      id: "historical-signal",
      title: source.items[0].title,
      summary: source.items[0].description,
      url,
      source: source.items[0].source,
      publishedAt: source.items[0].publishedAt,
      surfacedAt,
      category: "launch",
      platforms: [],
      signal: "Platform launch",
      geo: source.items[0].geo,
      score: 60
    }] },
    now
  });

  assert.equal(envelope.items[0].surfacedAt, surfacedAt);
  assert.equal(envelope.collector.catalogTotal, 1);
  assert.equal(envelope.collector.sourcesSucceeded, 1);
  assert.equal(envelope.collector.itemsFresh72h, 1);
  assert.equal(envelope.collector.regionCounts["middle-east-africa"], 1);
});

test("private ingestion rejects anonymous writes and stores valid collector archives", async () => {
  const token = "test-only-ingestion-token";
  let stored = null;
  const env = {
    SIGNAL_SCOUT_INGEST_TOKEN: token,
    SIGNAL_STORE: {
      async get() {
        return stored ? JSON.parse(stored) : null;
      },
      async put(key, value) {
        assert.equal(key, "signal-scout:archive:v1");
        stored = value;
      }
    }
  };
  const envelope = {
    updatedAt: "2026-07-19T12:00:00.000Z",
    collector: { version: 1, catalogTotal: 168 },
    items: [{
      id: "signal-private-ingest",
      title: "Agentic AI platform expands in Kenya",
      url: "https://example.ke/agent-platform",
      source: "Kenya Technology Desk",
      publishedAt: "2026-07-19T11:00:00.000Z",
      surfacedAt: "2026-07-19T12:00:00.000Z"
    }]
  };
  const unauthorized = await ingestArchive({
    request: new Request("https://example.com/api/market-watch-ingest", { method: "POST", body: JSON.stringify(envelope) }),
    env
  });
  const accepted = await ingestArchive({
    request: new Request("https://example.com/api/market-watch-ingest", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(envelope)
    }),
    env
  });
  const restored = await readIngestedArchive({
    request: new Request("https://example.com/api/market-watch-ingest", { headers: { Authorization: `Bearer ${token}` } }),
    env
  });

  assert.equal(unauthorized.status, 401);
  assert.equal(accepted.status, 200);
  assert.equal((await restored.json()).items[0].id, "signal-private-ingest");
});
