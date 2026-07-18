const PLATFORM_TERMS = [
  ["OpenAI Frontier", "OpenAI"],
  ["Gemini Enterprise Agent Platform", "Google Cloud", "Vertex AI Agent Builder"],
  ["Microsoft Agent Platform", "Microsoft Copilot Studio"],
  ["Amazon Bedrock AgentCore", "AgentCore", "Strands Agents"],
  ["Agentforce", "Salesforce"],
  ["ServiceNow AI Agent Platform", "ServiceNow AI Agents"],
  ["watsonx Orchestrate", "IBM"],
  ["Oracle AI Agent Studio", "Oracle"],
  ["SAP Joule Studio", "Joule Studio"],
  ["Workday Agent System of Record", "Workday agents"],
  ["Rovo Studio", "Atlassian Rovo"],
  ["Zia Agents", "Zoho Zia"],
  ["HubSpot Breeze", "Breeze Agents"],
  ["Glean Agents", "Glean"],
  ["WRITER AI HQ", "Writer agents"],
  ["Dataiku Agent Hub", "Dataiku agents"],
  ["Snowflake Cortex Agents", "Cortex Agents"],
  ["Mosaic AI Agent Framework", "Databricks agents"],
  ["Palantir AIP", "Palantir agents"],
  ["Appian AI Agents", "Appian agents"],
  ["UiPath Agentic Automation", "UiPath agents"],
  ["AI Agent Studio", "Automation Anywhere agents"],
  ["LangSmith Platform", "LangGraph Platform", "LangChain"],
  ["CrewAI", "CrewAI Enterprise"],
  ["LlamaIndex", "LlamaCloud"],
  ["Dify", "Dify agents"],
  ["Flowise", "FlowiseAI"],
  ["Langflow", "Langflow agents"],
  ["Cloudflare Agents", "Agents SDK"],
  ["Claude Agent SDK", "Anthropic agents"],
  ["Vercel AI SDK", "Vercel agents"],
  ["Mastra", "Mastra agents"],
  ["AutoGen", "Microsoft AutoGen"],
  ["Semantic Kernel", "Microsoft Semantic Kernel"],
  ["PydanticAI", "Pydantic AI"],
  ["Agno AgentOS", "AgentOS"],
  ["Haystack", "deepset agents"],
  ["smolagents", "Hugging Face agents"],
  ["Rasa", "Rasa agents"],
  ["n8n", "n8n agents"],
  ["Zapier AI", "Zapier agents"],
  ["Make AI Agents", "Make.com agents"],
  ["Relevance AI", "Relevance agents"],
  ["Lindy", "Lindy AI"],
  ["Gumloop", "Gumloop agents"],
  ["Relay.app", "Relay agents"],
  ["Lyzr Agent Studio", "Lyzr"],
  ["Stack AI", "Stack AI agents"],
  ["Voiceflow", "Voiceflow agents"],
  ["Botpress", "Botpress agents"],
  ["Vapi", "Vapi agents"],
  ["Retell AI", "Retell agents"],
  ["ElevenAgents", "ElevenLabs Agents Platform"],
  ["Synthflow", "Synthflow AI"],
  ["Cognigy.AI", "Cognigy agents"],
  ["Kore.ai AI for Service", "Kore.ai agents"],
  ["Sierra Agent OS", "Sierra AI"],
  ["Decagon", "Decagon AI"],
  ["Parloa AMP", "Parloa agents"],
  ["Virtuals Protocol", "Virtuals agents"],
  ["Agentverse", "Fetch.ai agents"],
  ["Olas", "Autonolas"],
  ["Coinbase AgentKit", "AgentKit"],
  ["elizaOS", "Eliza OS"]
];

// Publisher coordinates are fallbacks when an article does not name its affected market.
const REGIONAL_FEEDS = [
  { name: "Tech.eu Europe", url: "https://tech.eu/feed/", weight: 8, geo: { label: "Brussels, Belgium", lat: 50.85, lng: 4.352, region: "europe", role: "Regional publisher", confidence: "source" } },
  { name: "Sifted Europe", url: "https://sifted.eu/feed/", weight: 8, geo: { label: "London, United Kingdom", lat: 51.507, lng: -0.128, region: "europe", role: "Regional publisher", confidence: "source" } },
  { name: "EU-Startups", url: "https://www.eu-startups.com/feed/", weight: 8, geo: { label: "Barcelona, Spain", lat: 41.388, lng: 2.17, region: "europe", role: "Regional publisher", confidence: "source" } },
  { name: "The Decoder Europe", url: "https://the-decoder.com/feed/", weight: 8, geo: { label: "Germany", lat: 51.166, lng: 10.452, region: "europe", role: "Regional publisher", confidence: "source" } },
  { name: "Artificial Intelligence News UK", url: "https://www.artificialintelligence-news.com/feed/", weight: 8, geo: { label: "United Kingdom", lat: 54, lng: -2, region: "europe", role: "Regional publisher", confidence: "source" } },
  { name: "UKTN", url: "https://www.uktech.news/feed", weight: 8, geo: { label: "London, United Kingdom", lat: 51.507, lng: -0.128, region: "europe", role: "Regional publisher", confidence: "source" } },
  { name: "iTnews Asia", url: "https://www.itnews.asia/RSS/rss.ashx", weight: 8, geo: { label: "Singapore", lat: 1.352, lng: 103.82, region: "asia-pacific", role: "Regional publisher", confidence: "source" } },
  { name: "CNA Asia", url: "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6511", weight: 7, geo: { label: "Singapore", lat: 1.352, lng: 103.82, region: "asia-pacific", role: "Regional publisher", confidence: "source" } },
  { name: "Inc42 India", url: "https://inc42.com/feed/", weight: 8, geo: { label: "New Delhi, India", lat: 28.614, lng: 77.209, region: "asia-pacific", role: "Regional publisher", confidence: "source" } },
  { name: "Indian Express Technology", url: "https://indianexpress.com/section/technology/tech-news-technology/feed/", weight: 7, geo: { label: "New Delhi, India", lat: 28.614, lng: 77.209, region: "asia-pacific", role: "Regional publisher", confidence: "source" } },
  { name: "TechCabal Africa", url: "https://techcabal.com/feed/", weight: 8, geo: { label: "Lagos, Nigeria", lat: 6.524, lng: 3.379, region: "middle-east-africa", role: "Regional publisher", confidence: "source" } },
  { name: "IT News Africa", url: "https://www.itnewsafrica.com/feed/", weight: 8, geo: { label: "Johannesburg, South Africa", lat: -26.204, lng: 28.047, region: "middle-east-africa", role: "Regional publisher", confidence: "source" } },
  { name: "Disrupt Africa", url: "https://disruptafrica.com/feed/", weight: 8, geo: { label: "Cape Town, South Africa", lat: -33.925, lng: 18.424, region: "middle-east-africa", role: "Regional publisher", confidence: "source" } },
  { name: "Techpoint Africa", url: "https://techpoint.africa/feed/", weight: 8, geo: { label: "Lagos, Nigeria", lat: 6.524, lng: 3.379, region: "middle-east-africa", role: "Regional publisher", confidence: "source" } },
  { name: "Wamda Middle East", url: "https://www.wamda.com/feed", weight: 8, geo: { label: "Dubai, United Arab Emirates", lat: 25.205, lng: 55.271, region: "middle-east-africa", role: "Regional publisher", confidence: "source" } },
  { name: "LatamList", url: "https://latamlist.com/feed/", weight: 8 },
  { name: "Rest of World", url: "https://restofworld.org/feed/latest/", weight: 7 }
];

const FEEDS = [
  { name: "OpenAI", url: "https://openai.com/news/rss.xml", weight: 10 },
  { name: "Cloudflare Blog", url: "https://blog.cloudflare.com/rss/", weight: 9 },
  { name: "AWS Machine Learning Blog", url: "https://aws.amazon.com/blogs/machine-learning/feed/", weight: 9 },
  { name: "Microsoft Cloud Blog", url: "https://www.microsoft.com/en-us/microsoft-cloud/blog/feed/", weight: 9 },
  { name: "Salesforce News", url: "https://www.salesforce.com/news/feed/", weight: 9 },
  { name: "TechCrunch AI", url: "https://techcrunch.com/category/artificial-intelligence/feed/", weight: 7 },
  { name: "VentureBeat AI", url: "https://venturebeat.com/category/ai/feed/", weight: 7 },
  { name: "Vercel", url: "https://vercel.com/atom", weight: 8 },
  { name: "n8n Blog", url: "https://blog.n8n.io/rss/", weight: 8 },
  { name: "Hugging Face Blog", url: "https://huggingface.co/blog/feed.xml", weight: 7 },
  { name: "GitHub Changelog", url: "https://github.blog/changelog/feed/", weight: 7 },
  { name: "Semantic Kernel Blog", url: "https://devblogs.microsoft.com/semantic-kernel/feed/", weight: 8, platforms: ["Semantic Kernel"] },
  { name: "NVIDIA AI Blog", url: "https://blogs.nvidia.com/feed/", weight: 7 },
  ...REGIONAL_FEEDS,
  { name: "LangGraph Releases", url: "https://github.com/langchain-ai/langgraph/releases.atom", weight: 8, platforms: ["LangSmith Platform"], release: true },
  { name: "CrewAI Releases", url: "https://github.com/crewAIInc/crewAI/releases.atom", weight: 8, platforms: ["CrewAI"], release: true },
  { name: "LlamaIndex Releases", url: "https://github.com/run-llama/llama_index/releases.atom", weight: 8, platforms: ["LlamaIndex"], release: true },
  { name: "Dify Releases", url: "https://github.com/langgenius/dify/releases.atom", weight: 8, platforms: ["Dify"], release: true },
  { name: "Flowise Releases", url: "https://github.com/FlowiseAI/Flowise/releases.atom", weight: 8, platforms: ["Flowise"], release: true },
  { name: "Langflow Releases", url: "https://github.com/langflow-ai/langflow/releases.atom", weight: 8, platforms: ["Langflow"], release: true },
  { name: "AutoGen Releases", url: "https://github.com/microsoft/autogen/releases.atom", weight: 8, platforms: ["AutoGen"], release: true },
  { name: "Semantic Kernel Releases", url: "https://github.com/microsoft/semantic-kernel/releases.atom", weight: 8, platforms: ["Semantic Kernel"], release: true },
  { name: "PydanticAI Releases", url: "https://github.com/pydantic/pydantic-ai/releases.atom", weight: 8, platforms: ["PydanticAI"], release: true },
  { name: "Agno Releases", url: "https://github.com/agno-agi/agno/releases.atom", weight: 8, platforms: ["Agno AgentOS"], release: true },
  { name: "smolagents Releases", url: "https://github.com/huggingface/smolagents/releases.atom", weight: 8, platforms: ["smolagents"], release: true },
  { name: "Cloudflare Agents Releases", url: "https://github.com/cloudflare/agents/releases.atom", weight: 8, platforms: ["Cloudflare Agents"], release: true },
  { name: "Vercel AI SDK Releases", url: "https://github.com/vercel/ai/releases.atom", weight: 8, platforms: ["Vercel AI SDK"], release: true },
  { name: "Mastra Releases", url: "https://github.com/mastra-ai/mastra/releases.atom", weight: 8, platforms: ["Mastra"], release: true },
  { name: "Haystack Releases", url: "https://github.com/deepset-ai/haystack/releases.atom", weight: 8, platforms: ["Haystack"], release: true },
  { name: "elizaOS Releases", url: "https://github.com/elizaOS/eliza/releases.atom", weight: 8, platforms: ["elizaOS"], release: true },
  { name: "OpenAI Agents SDK Releases", url: "https://github.com/openai/openai-agents-python/releases.atom", weight: 9, platforms: ["OpenAI Frontier"], release: true },
  { name: "Google ADK Releases", url: "https://github.com/google/adk-python/releases.atom", weight: 9, platforms: ["Gemini Enterprise Agent Platform"], release: true },
  { name: "Microsoft Agent Framework Releases", url: "https://github.com/microsoft/agent-framework/releases.atom", weight: 9, platforms: ["Microsoft Agent Platform"], release: true },
  { name: "Strands Agents Releases", url: "https://github.com/strands-agents/sdk-python/releases.atom", weight: 9, platforms: ["Amazon Bedrock AgentCore"], release: true },
  { name: "n8n Releases", url: "https://github.com/n8n-io/n8n/releases.atom", weight: 8, platforms: ["n8n"], release: true },
  { name: "Rasa Releases", url: "https://github.com/RasaHQ/rasa/releases.atom", weight: 8, platforms: ["Rasa"], release: true },
  { name: "Coinbase AgentKit Releases", url: "https://github.com/coinbase/agentkit/releases.atom", weight: 8, platforms: ["Coinbase AgentKit"], release: true },
  { name: "Fetch.ai uAgents Releases", url: "https://github.com/fetchai/uAgents/releases.atom", weight: 8, platforms: ["Agentverse"], release: true },
  { name: "Olas Open Autonomy Releases", url: "https://github.com/valory-xyz/open-autonomy/releases.atom", weight: 8, platforms: ["Olas"], release: true }
];

const QUERY_PLATFORMS = [
  "OpenAI Frontier", "Gemini Enterprise Agent Platform", "Microsoft Agent Platform", "Amazon Bedrock AgentCore",
  "Agentforce", "ServiceNow AI Agent Platform", "watsonx Orchestrate", "SAP Joule Studio",
  "Snowflake Cortex Agents", "UiPath Agentic Automation", "LangChain", "CrewAI",
  "LlamaIndex", "Cloudflare Agents", "Claude Agent SDK", "Vercel AI SDK",
  "n8n", "Zapier AI", "Relevance AI", "Voiceflow",
  "Botpress", "Vapi", "ElevenLabs Agents Platform", "Sierra Agent OS",
  "Virtuals Protocol", "Coinbase AgentKit", "elizaOS", "Dify"
];

const AGENT_PATTERN = /\b(ai agents?|agentic|agent platform|agent builder|agent sdk|multi-agent|autonomous agents?|autonomous ai|software agents?|coding agents?|voice agents?|enterprise agents?|agent workflows?|agent runtime|digital workers?|ai copilots?|agentic enterprise|agentic commerce|agentcore|copilot studio|agentforce|agentkit|agentos)\b/i;
const MAX_ITEM_AGE_DAYS = 90;
const MAX_FEED_CHARS = 2_000_000;
const MAX_CURRENT_ITEMS = 360;
const MAX_ARCHIVE_ITEMS = 600;
const MAX_SOURCE_ITEMS = 28;
const MAX_PLATFORM_ITEMS = 20;
const CACHE_VERSION = "20260717-9";
const STORE_KEY = "signal-scout:archive:v1";

function decodeEntities(value = "") {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function cleanText(value = "") {
  return decodeEntities(value)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function readTag(block, names) {
  for (const name of names) {
    const escaped = name.replace(":", "\\:");
    const match = block.match(new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, "i"));
    if (match) return match[1];
  }
  return "";
}

function readLink(block) {
  const atom = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*>/i);
  const rss = readTag(block, ["link"]);
  return decodeEntities(atom?.[1] || cleanText(rss));
}

function parseFeed(xml, feed) {
  const itemBlocks = String(xml).slice(0, MAX_FEED_CHARS).match(/<(?:item|entry)(?:\s[^>]*)?>[\s\S]*?<\/(?:item|entry)>/gi) || [];
  return itemBlocks.map((block) => {
    const sourceMatch = block.match(/<source(?:\s[^>]*)?>([\s\S]*?)<\/source>/i);
    const title = cleanText(readTag(block, ["title"]));
    const description = cleanText(readTag(block, ["description", "summary", "content", "content:encoded"]));
    const publishedAt = cleanText(readTag(block, ["pubDate", "published", "updated", "dc:date"]));
    return {
      title,
      description,
      url: readLink(block),
      source: cleanText(sourceMatch?.[1]) || feed.name,
      publishedAt,
      sourceWeight: feed.weight,
      platforms: feed.platforms || [],
      geo: feed.geo || null,
      release: Boolean(feed.release)
    };
  }).filter((item) => item.title && item.url);
}

function matchPlatforms(text) {
  const haystack = ` ${String(text).toLowerCase()} `;
  return PLATFORM_TERMS.filter((terms) => terms.slice(1).concat(terms[0]).some((term) => {
    const needle = String(term).toLowerCase();
    return needle.length >= 3 && haystack.includes(needle);
  })).map((terms) => terms[0]);
}

function categorize(text) {
  if (/\b(fund(?:ing|raise|raises|raised)?|series [a-f]|investment|valuation|acqui(?:re|red|sition)|merger)\b/i.test(text)) return "funding";
  if (/\b(research|benchmark|study|paper|index|evaluation|evals?|leaderboard|report)\b/i.test(text)) return "research";
  if (/\b(policy|regulat|law|compliance|security|safety|governance|antitrust|privacy)\b/i.test(text)) return "policy";
  if (/\b(launch|introduc|announce|unveil|release|debut|general availability|now available)\b/i.test(text)) return "launch";
  return "product";
}

function stableId(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `signal-${(hash >>> 0).toString(36)}`;
}

function normalizeDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function signalLabel(category, text) {
  if (/\bpricing|price|pay-as-you-go|cost\b/i.test(text)) return "Pricing change";
  if (/\bgeneral availability|\bga\b/i.test(text)) return "Availability change";
  const labels = {
    launch: "Platform launch",
    product: "Product movement",
    funding: "Company movement",
    research: "Research signal",
    policy: "Governance signal"
  };
  return labels[category] || "Market signal";
}

function isRepositoryChurn(raw = {}) {
  const source = cleanText(raw.source);
  const title = cleanText(raw.title);
  const url = String(raw.url || "");
  return Boolean(raw.release)
    || /\b(?:releases?|commits?)\b/i.test(source)
    || /github\.com\/[^/]+\/[^/]+\/(?:releases|commit|commits)(?:\/|$)/i.test(url)
    || /\/releases\.atom(?:$|\?)/i.test(url)
    || /^(?:v?\d+\.){1,3}\d+(?:\b|[-+])/i.test(title)
    || /^(?:chore|fix|feat|refactor|build|ci|docs|test)(?:\(.+?\))?:/i.test(title);
}

function normalizeItem(raw, now = Date.now()) {
  if (isRepositoryChurn(raw)) return null;
  const title = cleanText(raw.title);
  const description = cleanText(raw.description || raw.summary).slice(0, 420);
  const combined = `${title} ${description}`;
  const ownedPlatforms = raw.platforms || [];
  const platforms = [...new Set([...ownedPlatforms, ...matchPlatforms(combined)])];
  if (!AGENT_PATTERN.test(combined) && ownedPlatforms.length === 0) return null;

  const publishedAt = normalizeDate(raw.publishedAt) || new Date(now).toISOString();
  const ageHours = Math.max(0, (now - new Date(publishedAt).getTime()) / 36e5);
  if (ageHours > MAX_ITEM_AGE_DAYS * 24) return null;

  const category = raw.category || categorize(combined);
  const recencyScore = Math.max(0, 42 - ageHours / 6);
  const scoredPlatformCount = ownedPlatforms.length || platforms.length;
  const matchScore = Math.min(30, scoredPlatformCount * 8);
  const engagementScore = Math.min(18, Number(raw.engagement || 0) / 25);
  const geo = raw.geo && Number.isFinite(Number(raw.geo.lat)) && Number.isFinite(Number(raw.geo.lng))
    ? {
        label: cleanText(raw.geo.label) || "Reported location",
        lat: Number(raw.geo.lat),
        lng: Number(raw.geo.lng),
        region: cleanText(raw.geo.region) || "global",
        role: cleanText(raw.geo.role) || "Reported location",
        confidence: cleanText(raw.geo.confidence) || "reported"
      }
    : null;
  return {
    id: raw.id || stableId(`${title}|${raw.url}`),
    title,
    summary: description || `Signal Scout matched this ${category} item to the tracked agent platform market.`,
    url: raw.url,
    source: cleanText(raw.source) || "Market source",
    publishedAt,
    surfacedAt: publishedAt,
    category,
    platforms,
    signal: raw.signal || signalLabel(category, combined),
    release: false,
    geo,
    score: Math.round(recencyScore + matchScore + Number(raw.sourceWeight || 5) + engagementScore)
  };
}

function dedupe(items) {
  const seenTitles = new Set();
  const seenUrls = new Set();
  return items.filter((item) => {
    const titleKey = item.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const urlKey = item.url.split("?")[0].replace(/\/$/, "");
    if (seenTitles.has(titleKey) || seenUrls.has(urlKey)) return false;
    seenTitles.add(titleKey);
    seenUrls.add(urlKey);
    return true;
  });
}

function selectDiverseItems(items, limit = MAX_CURRENT_ITEMS) {
  const selected = [];
  const overflow = [];
  const sourceCounts = new Map();
  const platformCounts = new Map();

  items.forEach((item) => {
    const sourceKey = String(item.source || "Market source").toLowerCase();
    const platformKey = item.platforms?.[0] || null;
    const sourceFull = (sourceCounts.get(sourceKey) || 0) >= MAX_SOURCE_ITEMS;
    const platformFull = platformKey && (platformCounts.get(platformKey) || 0) >= MAX_PLATFORM_ITEMS;
    if (sourceFull || platformFull) {
      overflow.push(item);
      return;
    }

    selected.push(item);
    sourceCounts.set(sourceKey, (sourceCounts.get(sourceKey) || 0) + 1);
    if (platformKey) platformCounts.set(platformKey, (platformCounts.get(platformKey) || 0) + 1);
  });

  if (selected.length < limit) selected.push(...overflow.slice(0, limit - selected.length));
  return selected.slice(0, limit);
}

async function readStoredItems(store) {
  if (!store?.get) return [];
  try {
    const stored = await store.get(STORE_KEY, { type: "json" });
    const items = Array.isArray(stored) ? stored : stored?.items;
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

async function writeStoredItems(store, items, now) {
  if (!store?.put) return;
  await store.put(STORE_KEY, JSON.stringify({
    updatedAt: new Date(now).toISOString(),
    items
  }), { expirationTtl: 60 * 24 * 60 * 60 });
}

async function fetchText(url, headers = {}, timeoutMs = 8500) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; AgentFinder-SignalScout/1.1; +https://agent-finder.pages.dev/)",
        ...headers
      },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`Feed returned ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

function newsSearchFeeds() {
  const chunks = [];
  for (let index = 0; index < QUERY_PLATFORMS.length; index += 4) chunks.push(QUERY_PLATFORMS.slice(index, index + 4));
  const platformFeeds = chunks.map((names, index) => {
    const platforms = names.map((name) => `"${name}"`).join(" OR ");
    const query = `(${platforms}) ("AI agent" OR agentic OR "agent platform")`;
    return {
      name: `Agent market search ${index + 1}`,
      url: `https://www.bing.com/news/search?q=${encodeURIComponent(query)}&format=rss&setlang=en-US&cc=US`,
      weight: 6
    };
  });
  const regionalSearches = [
    { name: "Europe agent market search", language: "en-GB", country: "GB", markets: "Europe OR European OR Britain OR Germany OR France OR Netherlands OR Spain OR Italy OR Sweden", geo: { label: "Europe market coverage", lat: 50.85, lng: 4.352, region: "europe", role: "Regional search", confidence: "query" } },
    { name: "Asia-Pacific agent market search", language: "en-SG", country: "SG", markets: "Asia OR Singapore OR India OR Japan OR Korea OR China OR Indonesia OR Australia", geo: { label: "Asia-Pacific market coverage", lat: 15, lng: 105, region: "asia-pacific", role: "Regional search", confidence: "query" } },
    { name: "Africa agent market search", language: "en-ZA", country: "ZA", markets: "Africa OR Nigeria OR Kenya OR Ghana OR Egypt OR South Africa", geo: { label: "Africa market coverage", lat: 1, lng: 20, region: "middle-east-africa", role: "Regional search", confidence: "query" } },
    { name: "Middle East agent market search", language: "en-AE", country: "AE", markets: "Middle East OR UAE OR Saudi Arabia OR Israel OR Qatar", geo: { label: "Middle East market coverage", lat: 25.205, lng: 55.271, region: "middle-east-africa", role: "Regional search", confidence: "query" } },
    { name: "Latin America agent market search", language: "en-US", country: "US", markets: "Latin America OR Brazil OR Mexico OR Argentina OR Chile OR Colombia", geo: { label: "Latin America market coverage", lat: -15, lng: -60, region: "latin-america", role: "Regional search", confidence: "query" } }
  ].map((region) => {
    const query = `("AI agent" OR agentic OR "agent platform" OR "digital worker") (${region.markets})`;
    return {
      name: region.name,
      url: `https://www.bing.com/news/search?q=${encodeURIComponent(query)}&format=rss&setlang=${region.language}&cc=${region.country}`,
      weight: 7,
      geo: region.geo
    };
  });
  return platformFeeds.concat(regionalSearches);
}

async function collectFeed(feed) {
  const xml = await fetchText(feed.url, { Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" }, feed.timeoutMs || 8500);
  return parseFeed(xml, feed);
}

async function collectX(token) {
  if (!token) return [];
  const query = '("AI agent" OR agentic) (OpenAI OR Agentforce OR AgentCore OR LangChain OR CrewAI OR n8n OR Voiceflow OR Botpress) lang:en -is:retweet';
  const params = new URLSearchParams({
    query,
    max_results: "25",
    "tweet.fields": "created_at,public_metrics,author_id",
    expansions: "author_id",
    "user.fields": "name,username"
  });
  const payload = JSON.parse(await fetchText(`https://api.x.com/2/tweets/search/recent?${params}`, {
    Authorization: `Bearer ${token}`,
    Accept: "application/json"
  }));
  const users = new Map((payload.includes?.users || []).map((user) => [user.id, user]));
  return (payload.data || []).map((post) => {
    const author = users.get(post.author_id);
    const metrics = post.public_metrics || {};
    return {
      id: `x-${post.id}`,
      title: cleanText(post.text).slice(0, 170),
      description: cleanText(post.text),
      url: `https://x.com/${author?.username || "i"}/status/${post.id}`,
      source: author?.name ? `${author.name} on X` : "X",
      publishedAt: post.created_at,
      sourceWeight: 5,
      engagement: Number(metrics.like_count || 0) + Number(metrics.retweet_count || 0) * 2
    };
  });
}

async function enrichWithAI(items, ai) {
  if (!ai || items.length === 0) return { items, used: false };
  const candidates = items.slice(0, 18).map((item) => ({ id: item.id, title: item.title, summary: item.summary }));
  const prompt = [
    "You are Signal Scout, an analyst for agentic AI platforms.",
    "Return only a JSON array. For each input id, provide id, category, summary, and signal.",
    "category must be one of launch, product, funding, research, policy.",
    "summary must be a factual sentence under 22 words. signal must be a label under 5 words.",
    JSON.stringify(candidates)
  ].join("\n");
  try {
    const result = await ai.run("@cf/meta/llama-3.1-8b-instruct", { prompt, max_tokens: 1300 });
    const raw = String(result?.response || result || "").replace(/```(?:json)?|```/g, "").trim();
    const parsed = JSON.parse(raw);
    const edits = new Map(parsed.map((entry) => [entry.id, entry]));
    return {
      used: true,
      items: items.map((item) => {
        const edit = edits.get(item.id);
        if (!edit) return item;
        const category = ["launch", "product", "funding", "research", "policy"].includes(edit.category) ? edit.category : item.category;
        return {
          ...item,
          category,
          summary: cleanText(edit.summary).slice(0, 220) || item.summary,
          signal: cleanText(edit.signal).slice(0, 48) || item.signal
        };
      })
    };
  } catch {
    return { items, used: false };
  }
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=120, s-maxage=300",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

export async function onRequestGet(context) {
  const { request, env, waitUntil } = context;
  const now = Date.now();
  const bucket = Math.floor(now / 300000);
  const cacheUrl = new URL(request.url);
  cacheUrl.search = `?v=${CACHE_VERSION}&bucket=${bucket}&x=${env.X_BEARER_TOKEN ? 1 : 0}`;
  const cacheKey = new Request(cacheUrl.toString(), { method: "GET" });

  try {
    const cached = await caches.default.match(cacheKey);
    if (cached) return cached;
  } catch {
    // Cache API is unavailable in some local Pages emulators.
  }

  const sources = FEEDS.concat(newsSearchFeeds()).filter((feed) => !feed.release);
  const tasks = sources.map((feed) => collectFeed(feed));
  tasks.push(collectX(env.X_BEARER_TOKEN));
  const [results, storedItems] = await Promise.all([
    Promise.allSettled(tasks),
    readStoredItems(env.SIGNAL_STORE)
  ]);
  const rawItems = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  const normalized = selectDiverseItems(
    dedupe(rawItems.map((item) => normalizeItem(item, now)).filter(Boolean))
      .sort((a, b) => b.score - a.score || new Date(b.publishedAt) - new Date(a.publishedAt)),
    MAX_CURRENT_ITEMS
  );
  const enriched = await enrichWithAI(normalized, env.AI);
  const restored = storedItems.map((item) => normalizeItem(item, now)).filter(Boolean);
  const merged = dedupe(enriched.items.concat(restored))
    .sort((a, b) => b.score - a.score || new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, MAX_ARCHIVE_ITEMS);
  const feedResults = results.slice(0, sources.length);
  const sourceHealth = sources.map((source, index) => {
    const result = feedResults[index];
    const itemCount = result?.status === "fulfilled" ? result.value.length : 0;
    return {
      name: source.name,
      status: result?.status === "fulfilled" ? (itemCount ? "live" : "empty") : "failed",
      items: itemCount
    };
  });
  const feedSuccesses = sourceHealth.filter((source) => source.status === "live").length;
  const freshItems = merged.filter((item) => now - new Date(item.publishedAt).getTime() <= 24 * 36e5).length;

  const response = jsonResponse({
    agent: {
      name: "Signal Scout",
      status: "live",
      mode: enriched.used ? "ai-assisted" : "rules-assisted",
      refreshedAt: new Date(now).toISOString(),
      refreshMinutes: 5,
      sourcesSucceeded: feedSuccesses,
      sourcesTotal: sources.length,
      sourcesFailed: sourceHealth.filter((source) => source.status === "failed").map((source) => source.name),
      sourceHealth,
      itemsCollected: rawItems.length,
      itemsPublished: merged.length,
      itemsFresh24h: freshItems,
      persistence: env.SIGNAL_STORE ? "kv" : "edge-only",
      xConnected: Boolean(env.X_BEARER_TOKEN && results.at(-1)?.status === "fulfilled")
    },
    items: merged
  });

  try {
    waitUntil(caches.default.put(cacheKey, response.clone()));
  } catch {
    // Returning a fresh response is more important than edge cache availability.
  }
  if (env.SIGNAL_STORE) {
    try {
      waitUntil(writeStoredItems(env.SIGNAL_STORE, merged, now));
    } catch {
      // Persistence is optional; live collection should still complete without it.
    }
  }
  return response;
}

export { categorize, dedupe, isRepositoryChurn, matchPlatforms, newsSearchFeeds, normalizeItem, parseFeed, selectDiverseItems };
