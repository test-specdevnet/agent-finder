import { STORE_KEY, englishTranslationUrl, isEnglishPublicationReady, isLegacyEnglishTranslationUrl } from "./market-watch.js";

const MAX_ARCHIVE_ITEMS = 900;
const MAX_BODY_BYTES = 4_500_000;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function authorized(request, secret) {
  if (!secret) return false;
  const authorization = request.headers.get("Authorization") || "";
  const expected = `Bearer ${secret}`;
  if (authorization.length !== expected.length) return false;
  let mismatch = 0;
  for (let index = 0; index < expected.length; index += 1) {
    mismatch |= authorization.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return mismatch === 0;
}

function validEnvelope(envelope) {
  if (!envelope || typeof envelope !== "object") return false;
  if (!Number.isFinite(new Date(envelope.updatedAt).getTime())) return false;
  if (envelope.collector?.version !== 1) return false;
  if (!Array.isArray(envelope.items) || envelope.items.length > MAX_ARCHIVE_ITEMS) return false;
  return envelope.items.every((item) => item
    && typeof item.id === "string"
    && typeof item.title === "string"
    && typeof item.url === "string"
    && item.language === "en"
    && isEnglishPublicationReady(item)
    && (item.translation?.status !== "translated"
      || item.url === englishTranslationUrl(item.originalUrl || item.translation?.originalUrl, item.id)
      || isLegacyEnglishTranslationUrl(item.url, item.originalUrl || item.translation?.originalUrl))
    && typeof item.source === "string"
    && Number.isFinite(new Date(item.publishedAt).getTime())
    && Number.isFinite(new Date(item.surfacedAt).getTime()));
}

export async function onRequestGet({ request, env }) {
  if (!authorized(request, env.SIGNAL_SCOUT_INGEST_TOKEN)) return jsonResponse({ error: "Unauthorized" }, 401);
  if (!env.SIGNAL_STORE?.get) return jsonResponse({ error: "Signal store is not bound" }, 503);
  const envelope = await env.SIGNAL_STORE.get(STORE_KEY, { type: "json" });
  return jsonResponse(envelope || {});
}

export async function onRequestPost({ request, env }) {
  if (!authorized(request, env.SIGNAL_SCOUT_INGEST_TOKEN)) return jsonResponse({ error: "Unauthorized" }, 401);
  if (!env.SIGNAL_STORE?.put) return jsonResponse({ error: "Signal store is not bound" }, 503);
  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > MAX_BODY_BYTES) return jsonResponse({ error: "Archive is too large" }, 413);

  let envelope;
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) return jsonResponse({ error: "Archive is too large" }, 413);
    envelope = JSON.parse(body);
  } catch {
    return jsonResponse({ error: "Archive must be valid JSON" }, 400);
  }
  if (!validEnvelope(envelope)) return jsonResponse({ error: "Archive schema is invalid" }, 422);

  await env.SIGNAL_STORE.put(STORE_KEY, JSON.stringify(envelope), { expirationTtl: 60 * 24 * 60 * 60 });
  return jsonResponse({
    ok: true,
    updatedAt: envelope.updatedAt,
    items: envelope.items.length,
    sources: envelope.collector.catalogTotal
  });
}

export { authorized, validEnvelope };
