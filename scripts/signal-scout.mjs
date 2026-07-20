import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

import { activeNewsSources, sourceCountryGeo } from "../functions/api/market-watch.js";
import { createTranslationClient, readCloudflareKv, readCollectorEndpoint, runCollector, selectSourceShard, writeCloudflareKv, writeCollectorEndpoint } from "./signal-scout/collector.mjs";
import { buildFanoutSources } from "./signal-scout/sources.mjs";

const STORE_KEY = "signal-scout:archive:v1";

function argumentsMap(argv) {
  return new Map(argv.slice(2).map((argument) => {
    const [key, ...value] = argument.replace(/^--/, "").split("=");
    return [key, value.length ? value.join("=") : true];
  }));
}

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return null;
  }
}

const args = argumentsMap(process.argv);
const outputPath = resolve(String(args.get("output") || "out/signal-scout.json"));
const shardCount = Math.max(1, Number(args.get("shard-count") || process.env.SIGNAL_SCOUT_SHARD_COUNT || 1));
const shardIndex = Number(args.get("shard-index") || process.env.SIGNAL_SCOUT_SHARD_INDEX || 0);
const shouldPublish = args.has("publish-kv");
const publishEndpoint = args.get("publish-endpoint") || null;
const translationEndpoint = args.get("translation-endpoint") || (publishEndpoint ? publishEndpoint.replace(/market-watch-ingest\/?$/, "market-watch-translate") : null);
const ingestToken = process.env.SIGNAL_SCOUT_INGEST_TOKEN;
if (shouldPublish && publishEndpoint) throw new Error("Choose either --publish-kv or --publish-endpoint, not both");
if (publishEndpoint && !ingestToken) throw new Error("SIGNAL_SCOUT_INGEST_TOKEN is required for endpoint publishing");
const cloudflare = {
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  namespaceId: process.env.SIGNAL_STORE_NAMESPACE_ID,
  apiToken: process.env.CLOUDFLARE_API_TOKEN,
  key: STORE_KEY
};

const now = Date.now();
const catalogSources = buildFanoutSources({
  baseSources: activeNewsSources(0),
  geoResolver: sourceCountryGeo,
  now
});
const selectedSources = selectSourceShard(catalogSources, shardIndex, shardCount);
let historicalEnvelope = publishEndpoint
  ? await readCollectorEndpoint({ url: publishEndpoint, token: ingestToken })
  : (shouldPublish ? await readCloudflareKv(cloudflare) : null);
if (!historicalEnvelope) historicalEnvelope = await readJson(outputPath) || {};

const envelope = await runCollector({
  catalogSources,
  selectedSources,
  historicalEnvelope,
  now,
  shardIndex,
  shardCount,
  concurrency: Number(args.get("concurrency") || 10),
  translateBatch: createTranslationClient({ url: translationEndpoint, token: ingestToken })
});

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(envelope, null, 2)}\n`, "utf8");
if (shouldPublish) await writeCloudflareKv({ ...cloudflare, envelope });
if (publishEndpoint) await writeCollectorEndpoint({ url: publishEndpoint, token: ingestToken, envelope });

process.stdout.write(`${JSON.stringify({
  output: outputPath,
  published: Boolean(shouldPublish || publishEndpoint),
  publisher: publishEndpoint ? "ingest-endpoint" : (shouldPublish ? "cloudflare-kv-api" : "artifact-only"),
  shard: `${shardIndex + 1}/${shardCount}`,
  catalogSources: envelope.collector.catalogTotal,
  attempted: envelope.collector.sourcesAttempted,
  live: envelope.collector.sourcesSucceeded,
  failed: envelope.collector.sourcesFailed.length,
  collected: envelope.collector.itemsCollected,
  retained: envelope.items.length,
  translated: envelope.collector.itemsTranslated,
  translationReused: envelope.collector.translationsReused,
  translationRejected: envelope.collector.translationsRejected,
  fresh72h: envelope.collector.itemsFresh72h,
  regions: envelope.collector.regionCounts
})}\n`);
