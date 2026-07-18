import assert from "node:assert/strict";
import test from "node:test";

import { dedupe, globalNewsSources, normalizeItem, parseFeed, parseGdeltArticles, selectDiverseItems, sourceCountryGeo } from "../functions/api/market-watch.js";

test("platform-owned feeds carry their platform into parsed items", () => {
  const xml = `
    <feed>
      <entry>
        <title>Version 1.4.0</title>
        <summary>Reliability and runtime improvements.</summary>
        <link href="https://example.com/releases/1.4.0" />
        <updated>2026-07-17T12:00:00Z</updated>
      </entry>
    </feed>`;
  const [item] = parseFeed(xml, {
    name: "CrewAI Releases",
    weight: 8,
    platforms: ["CrewAI"],
    geo: {
      label: "London, United Kingdom",
      lat: 51.507,
      lng: -0.128,
      region: "europe",
      role: "Regional publisher",
      confidence: "source"
    }
  });

  assert.deepEqual(item.platforms, ["CrewAI"]);
  assert.equal(item.geo.region, "europe");
});

test("platform-owned repository releases are excluded", () => {
  const item = normalizeItem({
    title: "Version 1.4.0",
    description: "Reliability and runtime improvements.",
    url: "https://example.com/releases/1.4.0",
    source: "CrewAI Releases",
    publishedAt: "2026-07-17T12:00:00Z",
    platforms: ["CrewAI"],
    release: true
  }, Date.parse("2026-07-17T13:00:00Z"));

  assert.equal(item, null);
});

test("unrelated generic feed items are still rejected", () => {
  const item = normalizeItem({
    title: "Quarterly office update",
    description: "A general company announcement.",
    url: "https://example.com/news/office",
    publishedAt: "2026-07-17T12:00:00Z"
  }, Date.parse("2026-07-17T13:00:00Z"));

  assert.equal(item, null);
});

test("a vendor mention alone does not make a generic story agentic", () => {
  const item = normalizeItem({
    title: "OpenAI updates its office policy",
    description: "The company shared a general workplace announcement.",
    url: "https://example.com/news/openai-office",
    publishedAt: "2026-07-17T12:00:00Z"
  }, Date.parse("2026-07-17T13:00:00Z"));

  assert.equal(item, null);
});

test("repository releases and commits are filtered without suppressing product news", () => {
  const now = Date.parse("2026-07-17T13:00:00Z");
  const release = normalizeItem({
    title: "1.15.4",
    description: "Agent runtime maintenance release.",
    url: "https://example.com/releases/1.15.4",
    source: "CrewAI Releases",
    publishedAt: "2026-07-17T12:00:00Z",
    sourceWeight: 8,
    platforms: ["CrewAI"],
    release: true
  }, now);
  const commit = normalizeItem({
    title: "fix(runtime): retry agent tool calls",
    description: "Agent runtime maintenance.",
    url: "https://github.com/example/agent-runtime/commit/abc123",
    source: "Repository activity",
    publishedAt: "2026-07-17T12:00:00Z",
    platforms: ["CrewAI"]
  }, now);
  const news = normalizeItem({
    title: "GitHub Copilot adds governed AI agent platform controls",
    description: "The platform added production governance and observability.",
    url: "https://github.blog/changelog/2026-07-17-governed-agent-deployment/",
    source: "GitHub Changelog",
    publishedAt: "2026-07-17T12:00:00Z",
    sourceWeight: 7
  }, now);

  assert.equal(release, null);
  assert.equal(commit, null);
  assert.ok(news);
});

test("dedupe keeps the first copy of a repeated story", () => {
  const items = [
    { title: "Agent platform launches", url: "https://example.com/story?ref=feed" },
    { title: "Agent platform launches", url: "https://example.com/story" }
  ];

  assert.deepEqual(dedupe(items), [items[0]]);
});

test("reported signal geography is normalized for the market globe", () => {
  const item = normalizeItem({
    title: "Agent platform launches in Singapore",
    description: "A production agent platform is now available in the region.",
    url: "https://example.com/news/singapore-launch",
    source: "Market News",
    publishedAt: "2026-07-17T12:00:00Z",
    geo: { label: "Singapore", lat: "1.3521", lng: 103.8198, region: "asia-pacific" }
  }, Date.parse("2026-07-17T13:00:00Z"));

  assert.deepEqual(item.geo, {
    label: "Singapore",
    lat: 1.3521,
    lng: 103.8198,
    region: "asia-pacific",
    role: "Reported location",
    confidence: "reported"
  });
});

test("global news discovery uses one rate-limited GDELT query", () => {
  const [source] = globalNewsSources();

  assert.equal(globalNewsSources().length, 1);
  assert.equal(source.kind, "gdelt");
  assert.ok(source.url.startsWith("https://api.gdeltproject.org/api/v2/doc/doc?"));
  assert.ok(source.url.includes("maxrecords=100"));
});

test("GDELT articles preserve publisher country geography", () => {
  const [item] = parseGdeltArticles({ articles: [{
    title: "Estonian companies expand agentic AI deployments",
    url: "https://example.ee/agentic-ai",
    domain: "example.ee",
    seendate: "20260718T144500Z",
    sourcecountry: "Estonia"
  }] }, { name: "GDELT Global News Index", weight: 7 });

  assert.equal(item.publishedAt, "2026-07-18T14:45:00Z");
  assert.equal(item.geo.region, "europe");
  assert.equal(item.geo.role, "Source country");
  assert.equal(sourceCountryGeo("Nigeria").region, "middle-east-africa");
});

test("expanded archives preserve source diversity", () => {
  const dominant = Array.from({ length: 35 }, (_, index) => ({
    id: `dominant-${index}`,
    source: "Dominant feed",
    platforms: []
  }));
  const diverse = Array.from({ length: 10 }, (_, index) => ({
    id: `diverse-${index}`,
    source: `Source ${index}`,
    platforms: [`Platform ${index}`]
  }));

  const selected = selectDiverseItems(dominant.concat(diverse), 30);
  assert.equal(selected.length, 30);
  assert.equal(selected.filter((item) => item.source === "Dominant feed").length, 28);
  assert.equal(new Set(selected.map((item) => item.source)).size, 3);
});
