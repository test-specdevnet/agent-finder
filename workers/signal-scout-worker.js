import { activeNewsSources, sourceCountryGeo } from "../functions/api/market-watch.js";
import { runCollector } from "../scripts/signal-scout/collector.mjs";
import { buildFanoutSources } from "../scripts/signal-scout/sources.mjs";

const STORE_KEY = "signal-scout:archive:v1";

function workerCatalog(now) {
  return buildFanoutSources({
    baseSources: activeNewsSources(0),
    geoResolver: sourceCountryGeo,
    now
  }).map((source) => ({
    ...source,
    maxAttempts: 1
  }));
}

function workerSafeSources(sources) {
  return sources.filter((source) => source.kind === "curated" || !String(source.url || "").includes("news.google.com"));
}

export default {
  async scheduled(controller, env, context) {
    context.waitUntil((async () => {
      const now = Number(controller.scheduledTime || Date.now());
      const catalogSources = workerCatalog(now);
      const selectedSources = workerSafeSources(catalogSources);
      const historicalEnvelope = await env.SIGNAL_STORE.get(STORE_KEY, { type: "json" }) || {};
      const envelope = await runCollector({
        catalogSources,
        selectedSources,
        historicalEnvelope,
        now,
        shardIndex: 0,
        shardCount: 1,
        concurrency: 8
      });
      await env.SIGNAL_STORE.put(STORE_KEY, JSON.stringify(envelope), { expirationTtl: 60 * 24 * 60 * 60 });
    })());
  }
};

export { workerCatalog, workerSafeSources };
