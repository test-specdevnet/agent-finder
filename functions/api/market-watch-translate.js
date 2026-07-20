import { hasForeignScript, isEnglishLanguage, normalizeLanguage } from "./market-watch.js";
import { authorized } from "./market-watch-ingest.js";

const MODEL = "@cf/meta/m2m100-1.2b";
const MAX_ITEMS = 6;
const MAX_TEXT_LENGTH = 700;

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

function cleanText(value = "") {
  return String(value).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function validItem(item) {
  const language = normalizeLanguage(item?.sourceLanguage);
  return item
    && typeof item.key === "string"
    && typeof item.title === "string"
    && item.title.trim().length > 0
    && item.title.length <= MAX_TEXT_LENGTH
    && typeof item.summary === "string"
    && item.summary.length <= MAX_TEXT_LENGTH
    && (!item.summaryLanguage || normalizeLanguage(item.summaryLanguage))
    && language
    && !isEnglishLanguage(language);
}

async function translateText(ai, text, sourceLanguage) {
  if (!text) return "";
  const result = await ai.run(MODEL, {
    text,
    source_lang: sourceLanguage,
    target_lang: "en"
  });
  return cleanText(result?.translated_text || result?.translation || result?.response);
}

async function translateItem(ai, item) {
  const sourceLanguage = normalizeLanguage(item.sourceLanguage);
  const summaryLanguage = normalizeLanguage(item.summaryLanguage || sourceLanguage);
  try {
    const [title, summary] = await Promise.all([
      translateText(ai, cleanText(item.title), sourceLanguage),
      isEnglishLanguage(summaryLanguage)
        ? Promise.resolve(cleanText(item.summary))
        : translateText(ai, cleanText(item.summary), summaryLanguage)
    ]);
    if (!title || hasForeignScript(`${title} ${summary}`)) return { key: item.key, status: "failed" };
    return {
      key: item.key,
      status: "translated",
      title,
      summary,
      sourceLanguage,
      targetLanguage: "en",
      provider: "Cloudflare Workers AI / Meta M2M100"
    };
  } catch {
    return { key: item.key, status: "failed" };
  }
}

export async function onRequestPost({ request, env }) {
  if (!authorized(request, env.SIGNAL_SCOUT_INGEST_TOKEN)) return jsonResponse({ error: "Unauthorized" }, 401);
  if (!env.AI?.run) return jsonResponse({ error: "Translation service is not bound" }, 503);

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Request must be valid JSON" }, 400);
  }
  if (!Array.isArray(payload?.items) || payload.items.length === 0 || payload.items.length > MAX_ITEMS || !payload.items.every(validItem)) {
    return jsonResponse({ error: "Translation request schema is invalid" }, 422);
  }

  const items = await Promise.all(payload.items.map((item) => translateItem(env.AI, item)));
  return jsonResponse({ model: MODEL, items });
}

export { MAX_ITEMS, MODEL, translateItem, validItem };
