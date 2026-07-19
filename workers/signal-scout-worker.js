import { activeNewsSources, sourceCountryGeo } from "../functions/api/market-watch.js";
import { runCollector, selectSourceShard } from "../scripts/signal-scout/collector.mjs";
import { buildFanoutSources } from "../scripts/signal-scout/sources.mjs";

const STORE_KEY = "signal-scout:archive:v1";
const SHARD_COUNT = 5;
const SWEEP_INTERVAL_MS = 5 * 60 * 1000;

function scheduledShardIndex(scheduledTime = Date.now()) {
  return Math.floor(Number(scheduledTime) / SWEEP_INTERVAL_MS) % SHARD_COUNT;
}

function workerCatalog(now) {
  return buildFanoutSources({
    baseSources: activeNewsSources(0),
    geoResolver: sourceCountryGeo,
    now
  }).map((source) => ({
    ...source,
    schedule: "sharded",
    maxAttempts: 1
  }));
}

export default {
  async scheduled(controller, env, context) {
    context.waitUntil((async () => {
      const now = Number(controller.scheduledTime || Date.now());
      const catalogSources = workerCatalog(now);
      const shardIndex = scheduledShardIndex(now);
      const selectedSources = selectSourceShard(catalogSources, shardIndex, SHARD_COUNT);
      const historicalEnvelope = await env.SIGNAL_STORE.get(STORE_KEY, { type: "json" }) || {};
      const envelope = await runCollector({
        catalogSources,
        selectedSources,
        historicalEnvelope,
        now,
        shardIndex,
        shardCount: SHARD_COUNT,
        concurrency: 8
      });
      await env.SIGNAL_STORE.put(STORE_KEY, JSON.stringify(envelope), { expirationTtl: 60 * 24 * 60 * 60 });
    })());
  }
};

export { SHARD_COUNT, scheduledShardIndex, workerCatalog };
