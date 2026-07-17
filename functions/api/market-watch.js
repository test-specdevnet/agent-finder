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

const FEEDS = [
  { name: "OpenAI", url: "https://openai.com/news/rss.xml", weight: 10 },
  { name: "Cloudflare Blog", url: "https://blog.cloudflare.com/rss/", weight: 9 },
  { name: "AWS Machine Learning Blog", url: "https://aws.amazon.com/blogs/machine-learning/feed/", weight: 9 },
  { name: "Microsoft Cloud Blog", url: "https://www.microsoft.com/en-us/microsoft-cloud/blog/feed/", weight: 9 },
  { name: "Salesforce News", url: "https://www.salesforce.com/news/feed/", weight: 9 },
  { name: "TechCrunch AI", url: "https://techcrunch.com/category/artificial-intelligence/feed/", weight: 7 },
  { name: "VentureBeat AI", url: "https://venturebeat.com/category/ai/feed/", weight: 7 }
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

const AGENT_PATTERN = /\b(ai agents?|agentic|agent platform|agent builder|agent sdk|multi-agent|autonomous agents?|software agents?|coding agents?|voice agents?|enterprise agents?|agent workflows?|agent runtime|agentcore|copilot studio|agentforce|agentkit|agentos)\b/i;
const MAX_ITEM_AGE_DAYS = 45;
const CACHE_VERSION = "20260717-2";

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
  const itemBlocks = xml.match(/<(?:item|entry)(?:\s[^>]*)?>[\s\S]*?<\/(?:item|entry)>/gi) || [];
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
      sourceWeight: feed.weight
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

function normalizeItem(raw, now = Date.now()) {
  const title = cleanText(raw.title);
  const description = cleanText(raw.description || raw.summary).slice(0, 420);
  const combined = `${title} ${description}`;
  const platforms = matchPlatforms(combined);
  if (!AGENT_PATTERN.test(combined)) return null;

  const publishedAt = normalizeDate(raw.publishedAt) || new Date(now).toISOString();
  const ageHours = Math.max(0, (now - new Date(publishedAt).getTime()) / 36e5);
  if (ageHours > MAX_ITEM_AGE_DAYS * 24) return null;

  const category = raw.category || categorize(combined);
  const recencyScore = Math.max(0, 42 - ageHours / 6);
  const matchScore = Math.min(30, platforms.length * 8);
  const engagementScore = Math.min(18, Number(raw.engagement || 0) / 25);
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

async function fetchText(url, headers = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "AgentFinder-SignalScout/1.0", ...headers },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`Feed returned ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

function googleNewsFeeds() {
  const chunks = [];
  for (let index = 0; index < QUERY_PLATFORMS.length; index += 7) chunks.push(QUERY_PLATFORMS.slice(index, index + 7));
  return chunks.map((names, index) => {
    const platforms = names.map((name) => `"${name}"`).join(" OR ");
    const query = `(${platforms}) ("AI agent" OR agentic) when:7d`;
    return {
      name: `Agent market search ${index + 1}`,
      url: `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`,
      weight: 6
    };
  });
}

async function collectFeed(feed) {
  const xml = await fetchText(feed.url, { Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" });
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

  const sources = FEEDS.concat(googleNewsFeeds());
  const tasks = sources.map((feed) => collectFeed(feed));
  tasks.push(collectX(env.X_BEARER_TOKEN));
  const results = await Promise.allSettled(tasks);
  const rawItems = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  const normalized = dedupe(rawItems.map((item) => normalizeItem(item, now)).filter(Boolean))
    .sort((a, b) => b.score - a.score || new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, 60);
  const enriched = await enrichWithAI(normalized, env.AI);
  const feedSuccesses = results.slice(0, sources.length).filter((result) => result.status === "fulfilled").length;

  const response = jsonResponse({
    agent: {
      name: "Signal Scout",
      status: "live",
      mode: enriched.used ? "ai-assisted" : "rules-assisted",
      refreshedAt: new Date(now).toISOString(),
      refreshMinutes: 5,
      sourcesSucceeded: feedSuccesses,
      sourcesTotal: sources.length,
      xConnected: Boolean(env.X_BEARER_TOKEN && results.at(-1)?.status === "fulfilled")
    },
    items: enriched.items
  });

  try {
    waitUntil(caches.default.put(cacheKey, response.clone()));
  } catch {
    // Returning a fresh response is more important than edge cache availability.
  }
  return response;
}

export { categorize, matchPlatforms, normalizeItem, parseFeed };
