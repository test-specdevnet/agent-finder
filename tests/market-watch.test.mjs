import assert from "node:assert/strict";
import test from "node:test";

import { dedupe, normalizeItem, parseFeed } from "../functions/api/market-watch.js";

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
    platforms: ["CrewAI"]
  });

  assert.deepEqual(item.platforms, ["CrewAI"]);
});

test("platform-owned releases remain relevant without generic agent wording", () => {
  const item = normalizeItem({
    title: "Version 1.4.0",
    description: "Reliability and runtime improvements.",
    url: "https://example.com/releases/1.4.0",
    source: "CrewAI Releases",
    publishedAt: "2026-07-17T12:00:00Z",
    platforms: ["CrewAI"]
  }, Date.parse("2026-07-17T13:00:00Z"));

  assert.ok(item);
  assert.deepEqual(item.platforms, ["CrewAI"]);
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

test("routine releases rank below current platform news", () => {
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
  const news = normalizeItem({
    title: "CrewAI launches governed AI agent platform controls",
    description: "The platform added production governance and observability.",
    url: "https://example.com/news/governed-deployment",
    source: "Market News",
    publishedAt: "2026-07-17T12:00:00Z",
    sourceWeight: 7
  }, now);

  assert.ok(news.score > release.score);
});

test("dedupe keeps the first copy of a repeated story", () => {
  const items = [
    { title: "Agent platform launches", url: "https://example.com/story?ref=feed" },
    { title: "Agent platform launches", url: "https://example.com/story" }
  ];

  assert.deepEqual(dedupe(items), [items[0]]);
});
