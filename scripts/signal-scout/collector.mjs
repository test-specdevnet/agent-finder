import {
  dedupe,
  hasForeignScript,
  isEnglishLanguage,
  normalizeItem,
  normalizeLanguage,
  parseFeed,
  parseGdeltArticles,
  preserveSurfacedAt,
  selectDiverseItems,
  sourceCountryGeo
} from "../../functions/api/market-watch.js";

const MAX_DISCOVERY_AGE_DAYS = 14;
const MAX_ARCHIVE_ITEMS = 900;
const SIGNAL_WINDOW_MS = 72 * 36e5;
const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);
const TRANSLATION_BATCH_SIZE = 6;
const TRANSLATION_CONCURRENCY = 2;
const COUNTRY_CODES = {
  US: "United States", CA: "Canada", GB: "United Kingdom", IE: "Ireland", FR: "France", DE: "Germany", ES: "Spain", PT: "Portugal",
  IT: "Italy", BE: "Belgium", NL: "Netherlands", CH: "Switzerland", AT: "Austria", DK: "Denmark", NO: "Norway", SE: "Sweden",
  FI: "Finland", EE: "Estonia", PL: "Poland", CZ: "Czechia", RO: "Romania", GR: "Greece", UA: "Ukraine", TR: "Turkey",
  IN: "India", SG: "Singapore", JP: "Japan", KR: "South Korea", CN: "China", HK: "Hong Kong", TW: "Taiwan", AU: "Australia",
  NZ: "New Zealand", ID: "Indonesia", MY: "Malaysia", TH: "Thailand", VN: "Vietnam", PH: "Philippines", PK: "Pakistan",
  BD: "Bangladesh", LK: "Sri Lanka", BR: "Brazil", MX: "Mexico", AR: "Argentina", CL: "Chile", CO: "Colombia", PE: "Peru",
  UY: "Uruguay", CR: "Costa Rica", EC: "Ecuador", PA: "Panama", NG: "Nigeria", ZA: "South Africa", KE: "Kenya", GH: "Ghana",
  RW: "Rwanda", EG: "Egypt", MA: "Morocco", IL: "Israel", JO: "Jordan", SA: "Saudi Arabia", AE: "United Arab Emirates",
  QA: "Qatar", BH: "Bahrain"
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hashValue(value) {
  let hash = 2166136261;
  for (const char of String(value)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function selectSourceShard(sources, shardIndex = 0, shardCount = 1) {
  const count = Math.max(1, Number(shardCount) || 1);
  const index = ((Number(shardIndex) || 0) % count + count) % count;
  return sources.filter((source) => source.schedule === "always" || hashValue(source.id || source.url || source.name) % count === index);
}

class HostQueue {
  constructor(delayMs = 180) {
    this.delayMs = delayMs;
    this.queues = new Map();
  }

  async run(url, task) {
    const host = new URL(url).host;
    const previous = this.queues.get(host) || Promise.resolve();
    const current = previous.catch(() => {}).then(async () => {
      try {
        return await task();
      } finally {
        await sleep(this.delayMs);
      }
    });
    this.queues.set(host, current);
    try {
      return await current;
    } finally {
      if (this.queues.get(host) === current) this.queues.delete(host);
    }
  }
}

async function fetchWithRetry(source, fetchImpl, options = {}) {
  let lastError;
  const attempts = Math.max(1, Number(source.maxAttempts || 3));
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), Number(source.timeoutMs || 15000));
    try {
      const response = await fetchImpl(source.url, {
        ...options,
        headers: {
          "User-Agent": "AgentFinder-SignalScout/2.0 (+https://agent-finder.pages.dev/)",
          Accept: options.headers?.Accept || "application/json, application/rss+xml, application/atom+xml, application/xml, text/xml",
          ...options.headers
        },
        signal: controller.signal
      });
      if (response.ok) return response;
      if (!RETRYABLE_STATUS.has(response.status)) throw new Error(`HTTP ${response.status}`);
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
      if (attempt === attempts - 1) break;
    } finally {
      clearTimeout(timeout);
    }
    await sleep(500 * 2 ** attempt);
  }
  throw lastError || new Error("Source request failed");
}

function abstractFromIndex(index = {}) {
  return Object.entries(index || {})
    .flatMap(([word, positions]) => (positions || []).map((position) => [position, word]))
    .sort((a, b) => a[0] - b[0])
    .slice(0, 90)
    .map((entry) => entry[1])
    .join(" ");
}

function geoFromCountryCode(code, role = "Research institution") {
  const country = COUNTRY_CODES[String(code || "").toUpperCase()];
  const geo = country ? sourceCountryGeo(country) : null;
  return geo ? { ...geo, role, confidence: "institution country" } : null;
}

export function parseOpenAlex(payload, source = {}) {
  return (payload?.results || []).map((work) => {
    const institution = work.authorships?.flatMap((authorship) => authorship.institutions || []).find((entry) => entry.country_code);
    return {
      title: work.display_name || work.title,
      description: abstractFromIndex(work.abstract_inverted_index) || `New agentic systems research indexed by OpenAlex as ${work.type || "research"}.`,
      url: work.doi || work.primary_location?.landing_page_url || work.id,
      source: work.primary_location?.source?.display_name || source.name || "OpenAlex",
      publishedAt: work.publication_date,
      language: normalizeLanguage(work.language || source.language),
      summaryLanguage: normalizeLanguage(work.language || source.language),
      sourceWeight: source.weight || 8,
      geo: geoFromCountryCode(institution?.country_code)
    };
  }).filter((item) => item.title && item.url);
}

function crossrefDate(item) {
  const parts = item.published?.["date-parts"]?.[0] || item.created?.["date-parts"]?.[0];
  if (parts?.length) {
    const [year, month = 1, day = 1] = parts;
    return new Date(Date.UTC(year, month - 1, day)).toISOString();
  }
  return item.indexed?.["date-time"] || item.created?.["date-time"];
}

export function parseCrossref(payload, source = {}) {
  return (payload?.message?.items || []).map((work) => ({
    title: work.title?.[0],
    description: work.abstract || `Research metadata for agentic AI systems from ${work.publisher || "a scholarly publisher"}.`,
    url: work.URL || (work.DOI ? `https://doi.org/${work.DOI}` : null),
    source: work.publisher || source.name || "Crossref",
    publishedAt: crossrefDate(work),
    language: normalizeLanguage(work.language || source.language),
    summaryLanguage: normalizeLanguage(work.language || source.language),
    sourceWeight: source.weight || 7,
    geo: null
  })).filter((item) => item.title && item.url);
}

function gdeltUrl(source) {
  if (source.url) return source.url;
  const params = new URLSearchParams({
    query: '("AI agent" OR "agentic AI" OR "agent platform" OR "autonomous agent" OR "digital worker")',
    mode: "ArtList",
    maxrecords: "250",
    format: "json",
    sort: "DateDesc",
    timespan: "72h"
  });
  return `https://api.gdeltproject.org/api/v2/doc/doc?${params}`;
}

async function collectSource(source, fetchImpl, hostQueue) {
  const resolvedSource = source.kind === "gdelt" ? { ...source, url: gdeltUrl(source) } : source;
  let items;
  if (resolvedSource.kind === "curated") {
    items = resolvedSource.items || [];
  } else {
    items = await hostQueue.run(resolvedSource.url, async () => {
    const response = await fetchWithRetry(resolvedSource, fetchImpl);
    if (resolvedSource.kind === "feed") return parseFeed(await response.text(), resolvedSource);
    const payload = await response.json();
    if (resolvedSource.kind === "gdelt") return parseGdeltArticles(payload, resolvedSource);
    if (resolvedSource.kind === "openalex") return parseOpenAlex(payload, resolvedSource);
    if (resolvedSource.kind === "crossref") return parseCrossref(payload, resolvedSource);
    return [];
    });
  }
  return items.map((item) => ({
    ...item,
    language: normalizeLanguage(item.language || resolvedSource.language),
    collectorSourceId: resolvedSource.id
  }));
}

async function mapConcurrent(items, limit, mapper) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(Math.max(1, limit), items.length || 1) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await mapper(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

function normalizeStoredItems(items, now) {
  return (items || []).map((item) => normalizeItem(item, now)).filter(Boolean);
}

function sourceHealthMap(envelope) {
  return new Map((envelope?.collector?.sourceHealth || []).map((entry) => [entry.id, entry]));
}

function rawCanonicalUrl(value = "") {
  try {
    const url = new URL(value);
    url.search = "";
    url.hash = "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return String(value).split(/[?#]/)[0].replace(/\/$/, "");
  }
}

function dedupeRawItems(items) {
  const seenUrls = new Set();
  const seenTitles = new Set();
  return (items || []).filter((item) => {
    const url = rawCanonicalUrl(item.originalUrl || item.url);
    const title = String(item.title || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    if (!url || !title || seenUrls.has(url) || seenTitles.has(title)) return false;
    seenUrls.add(url);
    seenTitles.add(title);
    return true;
  });
}

function priorTranslationMap(items) {
  const translations = new Map();
  (items || []).forEach((item) => {
    if (item.translation?.status !== "translated") return;
    const key = rawCanonicalUrl(item.originalUrl || item.translation.originalUrl);
    if (key) translations.set(key, item);
  });
  return translations;
}

function reuseTranslation(raw, prior) {
  return {
    ...raw,
    title: prior.title,
    description: prior.summary,
    originalTitle: prior.originalTitle || raw.title,
    originalSummary: prior.originalSummary || raw.description || raw.summary,
    originalUrl: raw.url,
    language: "en",
    translation: { ...prior.translation, originalUrl: raw.url }
  };
}

function applyTranslation(raw, result) {
  return {
    ...raw,
    title: result.title,
    description: result.summary,
    originalTitle: raw.title,
    originalSummary: raw.description || raw.summary,
    originalUrl: raw.url,
    language: "en",
    translation: {
      status: "translated",
      provider: result.provider || "Cloudflare Workers AI",
      sourceLanguage: normalizeLanguage(result.sourceLanguage || raw.language),
      targetLanguage: "en",
      originalUrl: raw.url
    }
  };
}

export async function translateItemsForPublication(items, {
  historicalItems = [],
  translateBatch = null
} = {}) {
  const prior = priorTranslationMap(historicalItems);
  const ready = [];
  const pending = [];
  let reused = 0;
  let originalEnglish = 0;
  let rejected = 0;

  dedupeRawItems(items).forEach((item) => {
    const language = normalizeLanguage(item.language);
    if (isEnglishLanguage(language) && !hasForeignScript(`${item.title || ""} ${item.description || item.summary || ""}`)) {
      ready.push({ ...item, language: "en" });
      originalEnglish += 1;
      return;
    }
    const previous = prior.get(rawCanonicalUrl(item.originalUrl || item.url));
    if (previous) {
      ready.push(reuseTranslation(item, previous));
      reused += 1;
      return;
    }
    if (!language || isEnglishLanguage(language) || typeof translateBatch !== "function") {
      rejected += 1;
      return;
    }
    pending.push(item);
  });

  const batches = Array.from({ length: Math.ceil(pending.length / TRANSLATION_BATCH_SIZE) }, (_, index) => (
    pending.slice(index * TRANSLATION_BATCH_SIZE, (index + 1) * TRANSLATION_BATCH_SIZE)
  ));
  const translatedBatches = await mapConcurrent(batches, TRANSLATION_CONCURRENCY, async (batch) => {
    try {
      const results = await translateBatch(batch.map((item, index) => ({
        key: String(index),
        title: item.title,
        summary: item.description || item.summary || "",
        sourceLanguage: normalizeLanguage(item.language),
        summaryLanguage: normalizeLanguage(item.summaryLanguage || item.language)
      })));
      const byKey = new Map((results || []).filter((result) => result.status === "translated").map((result) => [String(result.key), result]));
      return batch.map((item, index) => {
        const result = byKey.get(String(index));
        return result ? applyTranslation(item, result) : null;
      });
    } catch {
      return batch.map(() => null);
    }
  });
  const translated = translatedBatches.flat().filter(Boolean);
  rejected += pending.length - translated.length;
  return {
    items: ready.concat(translated),
    stats: { originalEnglish, translated: translated.length, reused, rejected }
  };
}

export function createTranslationClient({ url, token, fetchImpl = fetch }) {
  if (!url || !token) return null;
  return async (items) => {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({ items })
    });
    if (!response.ok) throw new Error(`Translation endpoint failed with ${response.status}`);
    const payload = await response.json();
    return Array.isArray(payload.items) ? payload.items : [];
  };
}

export async function runCollector({
  catalogSources,
  selectedSources = catalogSources,
  historicalEnvelope = {},
  fetchImpl = fetch,
  now = Date.now(),
  concurrency = 10,
  translateBatch = null,
  shardIndex = 0,
  shardCount = 1
}) {
  const startedAt = Date.now();
  const hostQueue = new HostQueue();
  const health = sourceHealthMap(historicalEnvelope);
  const results = await mapConcurrent(selectedSources, concurrency, async (source) => {
    try {
      const items = await collectSource(source, fetchImpl, hostQueue);
      health.set(source.id, {
        id: source.id,
        name: source.name,
        status: items.length ? "live" : "empty",
        items: items.length,
        checkedAt: new Date(now).toISOString()
      });
      return { source, items };
    } catch (error) {
      health.set(source.id, {
        id: source.id,
        name: source.name,
        status: "failed",
        items: 0,
        checkedAt: new Date(now).toISOString(),
        error: String(error?.message || error).slice(0, 160)
      });
      return { source, items: [], error };
    }
  });

  catalogSources.forEach((source) => {
    if (!health.has(source.id)) health.set(source.id, { id: source.id, name: source.name, status: "pending", items: 0, checkedAt: null });
  });

  const rawItems = results.flatMap((result) => result.items);
  const publication = await translateItemsForPublication(rawItems, {
    historicalItems: historicalEnvelope.items,
    translateBatch
  });
  const historicalItems = normalizeStoredItems(historicalEnvelope.items, now);
  const normalized = selectDiverseItems(
    dedupe(publication.items.map((item) => normalizeItem(item, now, MAX_DISCOVERY_AGE_DAYS)).filter(Boolean))
      .sort((a, b) => b.score - a.score || new Date(b.publishedAt) - new Date(a.publishedAt)),
    MAX_ARCHIVE_ITEMS
  );
  const currentItems = preserveSurfacedAt(normalized, historicalItems);
  const items = dedupe(currentItems.concat(historicalItems))
    .sort((a, b) => b.score - a.score || new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, MAX_ARCHIVE_ITEMS);
  const sourceHealth = [...health.values()].sort((a, b) => a.name.localeCompare(b.name));
  const liveHealth = sourceHealth.filter((entry) => entry.status === "live");
  const failedHealth = sourceHealth.filter((entry) => entry.status === "failed");
  const freshItems = items.filter((item) => now - new Date(item.surfacedAt).getTime() <= SIGNAL_WINDOW_MS);
  const regionCounts = freshItems.reduce((counts, item) => {
    const region = item.geo?.region;
    if (region) counts[region] = (counts[region] || 0) + 1;
    return counts;
  }, {});

  return {
    updatedAt: new Date(now).toISOString(),
    collector: {
      version: 1,
      ranAt: new Date(now).toISOString(),
      durationMs: Date.now() - startedAt,
      shardIndex,
      shardCount,
      catalogTotal: catalogSources.length,
      sourcesAttempted: selectedSources.length,
      sourcesSucceeded: liveHealth.length,
      sourcesFailed: failedHealth.map((entry) => entry.name),
      itemsCollected: rawItems.length,
      itemsEnglishOriginal: publication.stats.originalEnglish,
      itemsTranslated: publication.stats.translated,
      translationsReused: publication.stats.reused,
      translationsRejected: publication.stats.rejected,
      itemsPublished: items.length,
      itemsFresh72h: freshItems.length,
      regionCounts,
      sourceHealth
    },
    items
  };
}

export async function readCloudflareKv({ accountId, namespaceId, apiToken, key }) {
  if (!accountId || !namespaceId || !apiToken) return null;
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/storage/kv/namespaces/${namespaceId}/values/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${apiToken}` }
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Cloudflare KV read failed with ${response.status}`);
  return response.json();
}

export async function writeCloudflareKv({ accountId, namespaceId, apiToken, key, envelope }) {
  if (!accountId || !namespaceId || !apiToken) throw new Error("Cloudflare KV credentials are incomplete");
  const endpoint = new URL(`https://api.cloudflare.com/client/v4/accounts/${accountId}/storage/kv/namespaces/${namespaceId}/values/${encodeURIComponent(key)}`);
  endpoint.searchParams.set("expiration_ttl", String(60 * 24 * 60 * 60));
  const response = await fetch(endpoint, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(envelope)
  });
  if (!response.ok) throw new Error(`Cloudflare KV write failed with ${response.status}: ${(await response.text()).slice(0, 240)}`);
  return response.json();
}

export async function readCollectorEndpoint({ url, token, fetchImpl = fetch }) {
  if (!url || !token) return null;
  const response = await fetchImpl(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json"
    }
  });
  if (response.status === 404 || response.status === 204) return null;
  if (!response.ok) throw new Error(`Collector endpoint read failed with ${response.status}`);
  const envelope = await response.json();
  return envelope?.items ? envelope : null;
}

export async function writeCollectorEndpoint({ url, token, envelope, fetchImpl = fetch }) {
  if (!url || !token) throw new Error("Collector endpoint credentials are incomplete");
  const response = await fetchImpl(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(envelope)
  });
  if (!response.ok) throw new Error(`Collector endpoint write failed with ${response.status}: ${(await response.text()).slice(0, 240)}`);
  return response.json();
}
