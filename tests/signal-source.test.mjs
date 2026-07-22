import assert from "node:assert/strict";
import test from "node:test";

import { STORE_KEY } from "../functions/api/market-watch.js";
import { cleanDisplayText, onRequestGet as readSignalSource } from "../functions/api/signal-source.js";

const translatedSignal = {
  id: "signal-japan-market",
  title: "AI agent market expands in Japan",
  summary: "Companies are increasing production deployments of autonomous agents.",
  originalTitle: "AI agent market original headline",
  originalUrl: "https://example.jp/agent-market?story=1&lang=ja",
  source: "Example Japan",
  publishedAt: "2026-07-22T12:00:00Z",
  language: "en",
  geo: { label: "Tokyo, Japan" },
  translation: {
    status: "translated",
    provider: "Cloudflare Workers AI / Meta M2M100",
    sourceLanguage: "ja",
    targetLanguage: "en",
    originalUrl: "https://example.jp/agent-market?story=1&lang=ja"
  }
};

function signalStore(items) {
  return {
    async get(key, options) {
      assert.equal(key, STORE_KEY);
      assert.deepEqual(options, { type: "json" });
      return { items };
    }
  };
}

test("translated signal reader renders English content and a direct publisher link", async () => {
  const response = await readSignalSource({
    request: new Request(`https://agent-finder.pages.dev/api/signal-source?id=${translatedSignal.id}`),
    env: { SIGNAL_STORE: signalStore([translatedSignal]) }
  });
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /Verified English translation/);
  assert.match(html, /AI agent market expands in Japan/);
  assert.match(html, /Companies are increasing production deployments/);
  assert.match(html, /Example Japan/);
  assert.match(html, /Tokyo, Japan/);
  assert.match(html, /https:\/\/example\.jp\/agent-market\?story=1&amp;lang=ja/);
  assert.doesNotMatch(html, /translate\.google\.com/);
});

test("translated signal reader fails closed for an unknown signal", async () => {
  const response = await readSignalSource({
    request: new Request("https://agent-finder.pages.dev/api/signal-source?id=missing"),
    env: { SIGNAL_STORE: signalStore([translatedSignal]) }
  });

  assert.equal(response.status, 404);
  assert.match(await response.text(), /no longer available/);
});

test("translated signal reader cleans encoded publisher spacing", () => {
  assert.equal(cleanDisplayText("Agent update &nbsp;&nbsp; Publisher &amp; Research"), "Agent update Publisher & Research");
});
