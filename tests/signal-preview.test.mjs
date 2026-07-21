import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const context = vm.createContext({});
const engineSource = readFileSync(new URL("../signal-preview.js", import.meta.url), "utf8");
vm.runInContext(engineSource, context);

const engine = context.AgentFinderSignalPreview;
const now = Date.parse("2026-07-21T18:00:00Z");

function signal(id, overrides = {}) {
  return {
    id,
    title: `Agent market signal ${id}`,
    source: `Source ${id}`,
    category: "product",
    platforms: ["Example"],
    score: 50,
    surfacedAt: new Date(now - 2 * 36e5).toISOString(),
    publishedAt: new Date(now - 3 * 36e5).toISOString(),
    ...overrides
  };
}

test("the thought preview always reserves room for the latest arrival", () => {
  const items = [
    signal("newest", { score: 5, surfacedAt: new Date(now - 2 * 60000).toISOString() }),
    signal("important", { score: 100, surfacedAt: new Date(now - 8 * 36e5).toISOString() }),
    signal("other", { score: 60 })
  ];

  const selected = engine.select(items, { limit: 2, now });
  assert.equal(selected[0].id, "newest");
  assert.equal(selected[0].previewReason, "latest");
  assert.ok(selected.some((item) => item.id === "important"));
});

test("significant coverage outranks routine items after the latest reserve", () => {
  const items = [
    signal("latest", { surfacedAt: new Date(now - 60000).toISOString() }),
    signal("routine", { score: 25, surfacedAt: new Date(now - 20 * 60000).toISOString() }),
    signal("significant", { score: 95, surfacedAt: new Date(now - 3 * 36e5).toISOString(), category: "funding" })
  ];

  const selected = engine.select(items, { limit: 2, now });
  assert.deepEqual(Array.from(selected, (item) => item.id), ["latest", "significant"]);
  assert.equal(selected[1].previewReason, "significant");
});

test("one publisher cannot take over a full thought preview when alternatives exist", () => {
  const dominant = Array.from({ length: 6 }, (_, index) => signal(`dominant-${index}`, {
    source: "One publisher",
    score: 90 - index,
    surfacedAt: new Date(now - index * 60000).toISOString(),
    title: `Distinct platform development number ${index}`
  }));
  const alternatives = [
    signal("alternative-a", { title: "European regulators establish autonomous systems policy", source: "Regional News", category: "policy", score: 70 }),
    signal("alternative-b", { title: "Researchers benchmark collaborative reasoning performance", source: "Industry Wire", category: "research", score: 68 }),
    signal("alternative-c", { title: "Workflow builder opens production deployment service", source: "Platform Desk", category: "launch", score: 66 }),
    signal("alternative-d", { title: "Enterprise automation startup closes growth round", source: "Capital Brief", category: "funding", score: 64 })
  ];

  const selected = engine.select(dominant.concat(alternatives), { limit: 6, now });
  assert.equal(selected.length, 6);
  assert.ok(selected.filter((item) => item.source === "One publisher").length <= 2);
  assert.ok(new Set(selected.map((item) => item.source)).size >= 4);
});

test("near-duplicate headlines are held back while distinct topics are available", () => {
  const items = [
    signal("latest", { title: "Acme unveils governed enterprise AI workflow tools", surfacedAt: new Date(now - 60000).toISOString() }),
    signal("duplicate", { title: "Acme unveils enterprise AI workflow tools for governance", source: "Second source", score: 99 }),
    signal("distinct", { title: "European regulators publish autonomous systems policy", source: "Third source", category: "policy", score: 70 })
  ];

  const selected = engine.select(items, { limit: 2, now });
  assert.deepEqual(Array.from(selected, (item) => item.id), ["latest", "distinct"]);
});
