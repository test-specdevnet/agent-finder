import assert from "node:assert/strict";
import test from "node:test";

import { SIGNAL_WINDOW_HOURS, activeNewsSources, dedupe, englishTranslationUrl, globalNewsSources, normalizeItem as normalizeMarketItem, parseFeed, parseGdeltArticles, preserveSurfacedAt, regionalNewsSources, selectDiverseItems, sourceCountryGeo } from "../functions/api/market-watch.js";

function normalizeItem(raw, ...rest) {
  return normalizeMarketItem({ language: "en", ...raw }, ...rest);
}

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

test("new discoveries get one 72-hour surfacing clock independent of publication time", () => {
  const now = Date.parse("2026-07-18T13:00:00Z");
  const item = normalizeItem({
    title: "Agentic AI platform expands regional deployment",
    description: "The AI agent platform added production orchestration.",
    url: "https://example.com/agent-platform-expansion",
    publishedAt: "2026-07-15T12:00:00Z"
  }, now, 7);
  const restored = normalizeItem({ ...item, surfacedAt: item.surfacedAt }, now + 2 * 36e5);

  assert.equal(item.surfacedAt, "2026-07-18T13:00:00.000Z");
  assert.equal(restored.surfacedAt, item.surfacedAt);
});

test("the live signal window is 72 hours", () => {
  assert.equal(SIGNAL_WINDOW_HOURS, 72);
});

test("rediscovered URLs retain their original surfacing clock", () => {
  const original = normalizeItem({
    title: "Agentic AI adoption expands in Brazil",
    description: "Companies are deploying AI agents in production workflows.",
    url: "https://example.com/brazil-agent-adoption?ref=first",
    publishedAt: "2026-07-10T12:00:00Z"
  }, Date.parse("2026-07-18T13:00:00Z"), 14);
  const rediscovered = normalizeItem({
    title: "Agentic AI adoption expands in Brazil",
    description: "Companies are deploying AI agents in production workflows.",
    url: "https://example.com/brazil-agent-adoption?ref=latest",
    publishedAt: "2026-07-10T12:00:00Z"
  }, Date.parse("2026-07-18T18:00:00Z"), 14);

  const [preserved] = preserveSurfacedAt([rediscovered], [original]);
  assert.equal(preserved.surfacedAt, original.surfacedAt);
});

test("global news discovery uses one fresh, high-recall GDELT query", () => {
  const [source] = globalNewsSources();

  assert.equal(globalNewsSources().length, 1);
  assert.equal(source.kind, "gdelt");
  assert.ok(source.url.startsWith("https://api.gdeltproject.org/api/v2/doc/doc?"));
  assert.ok(source.url.includes("maxrecords=150"));
  assert.ok(source.url.includes("timespan=72h"));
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

test("regional discovery covers every market region without private APIs", () => {
  const sources = regionalNewsSources();
  const regions = new Set(sources.map((source) => source.geo.region));

  assert.equal(sources.length, 14);
  assert.ok(sources.every((source) => source.url.startsWith("https://news.google.com/rss/search?")));
  assert.deepEqual([...regions].sort(), ["asia-pacific", "europe", "latin-america", "middle-east-africa", "north-america"]);
});

test("each sweep stays below the Worker external subrequest budget", () => {
  const sources = activeNewsSources(12345);
  const externalSources = sources.filter((source) => source.kind !== "curated");

  assert.ok(externalSources.length <= 40);
  assert.ok(externalSources.every((source) => !source.url.includes("news.google.com")));
  assert.ok(externalSources.every((source) => source.kind !== "gdelt"));
});

test("untranslated foreign-language signals are rejected", () => {
  const german = normalizeItem({
    title: "Neue KI-Agenten-Plattform startet in Deutschland",
    description: "Unternehmen bauen autonome Arbeitsabläufe.",
    url: "https://example.de/ki-agenten",
    language: "de",
    publishedAt: "2026-07-18T12:00:00Z"
  }, Date.parse("2026-07-18T13:00:00Z"));

  assert.equal(german, null);
});

test("translated signals publish English copy through the stable signal reader", () => {
  const originalUrl = "https://example.jp/agent-market";
  const translated = normalizeMarketItem({
    title: "AI agent market expands in Japan",
    description: "Companies are increasing production deployments of autonomous agents.",
    originalTitle: "AIエージェント市場が日本で拡大",
    originalSummary: "企業は自律型エージェントの本番導入を増やしています。",
    originalUrl,
    url: originalUrl,
    language: "en",
    translation: {
      status: "translated",
      provider: "Cloudflare Workers AI / Meta M2M100",
      sourceLanguage: "ja",
      targetLanguage: "en",
      originalUrl
    },
    publishedAt: "2026-07-18T12:00:00Z"
  }, Date.parse("2026-07-18T13:00:00Z"));

  assert.equal(translated.title, "AI agent market expands in Japan");
  assert.equal(translated.url, englishTranslationUrl(originalUrl, translated.id));
  assert.match(translated.url, /^\/api\/signal-source\?id=/);
  assert.doesNotMatch(translated.url, /translate\.google\.com/);
  assert.equal(translated.originalUrl, originalUrl);
  assert.equal(translated.translation.status, "translated");
});

test("translated source views dedupe by original article URL", () => {
  const items = [
    { title: "Agent platform launches in Japan", url: englishTranslationUrl("https://example.jp/one", "one"), originalUrl: "https://example.jp/one" },
    { title: "Agent investment rises in Japan", url: englishTranslationUrl("https://example.jp/two", "two"), originalUrl: "https://example.jp/two" }
  ];

  assert.equal(dedupe(items).length, 2);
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
