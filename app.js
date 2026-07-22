const platformById = new Map(PLATFORM_DATA.map((platformItem) => [platformItem.id, platformItem]));

function loadStoredBrief() {
  try {
    return AgentFinderFitEngine.normalizeBrief(JSON.parse(localStorage.getItem("agentfinder-fit-brief") || "{}"));
  } catch {
    return AgentFinderFitEngine.cloneDefaultBrief();
  }
}

const state = {
  filters: {
    search: "",
    category: "all"
  },
  brief: loadStoredBrief(),
  sort: "fit",
  visibleCount: 12,
  selected: new Set(),
  market: {
    items: [],
    category: "all",
    search: "",
    view: "globe",
    agent: null,
    loading: false,
    fallback: true
  },
  theme: document.documentElement.dataset.theme === "light" ? "light" : "dark"
};

const els = {
  globalSearch: document.querySelector("#globalSearch"),
  platformSearch: document.querySelector("#platformSearch"),
  sort: document.querySelector("#sortSelect"),
  resetFilters: document.querySelector("#resetFilters"),
  agentBriefForm: document.querySelector("#agentBriefForm"),
  resetBrief: document.querySelector("#resetBrief"),
  copyBrief: document.querySelector("#copyBrief"),
  briefHeadline: document.querySelector("#briefHeadline"),
  briefDescription: document.querySelector("#briefDescription"),
  briefPreviewChips: document.querySelector("#briefPreviewChips"),
  briefReadinessBar: document.querySelector("#briefReadinessBar"),
  briefReadinessLabel: document.querySelector("#briefReadinessLabel"),
  recommendationSpotlight: document.querySelector("#recommendationSpotlight"),
  shortlistDescription: document.querySelector("#shortlistDescription"),
  categoryTabs: Array.from(document.querySelectorAll("[data-category]")),
  platformGrid: document.querySelector("#platformGrid"),
  resultCount: document.querySelector("#resultCount"),
  trackedCount: document.querySelector("#trackedCount"),
  navPlatformCount: document.querySelector("#navPlatformCount"),
  liveInsightCount: document.querySelector("#liveInsightCount"),
  loadMore: document.querySelector("#loadMoreButton"),
  marketNavDot: document.querySelector("#marketNavDot"),
  marketStatusDot: document.querySelector("#marketStatusDot"),
  marketStatusLabel: document.querySelector("#marketStatusLabel"),
  marketSourceCount: document.querySelector("#marketSourceCount"),
  marketRegionStatus: document.querySelector("#marketRegionStatus"),
  marketRefreshTime: document.querySelector("#marketRefreshTime"),
  refreshMarket: document.querySelector("#refreshMarket"),
  thoughtStage: document.querySelector("#thoughtStage"),
  thoughtBubbles: document.querySelector("#thoughtBubbles"),
  thoughtCount: document.querySelector("#thoughtCount"),
  thoughtEmpty: document.querySelector("#thoughtEmpty"),
  watchAgentCore: document.querySelector("#watchAgentCore"),
  marketFilters: Array.from(document.querySelectorAll("[data-market-category]")),
  marketSignalSearch: document.querySelector("#marketSignalSearch"),
  marketSearchStatus: document.querySelector("#marketSearchStatus"),
  clearMarketSearch: document.querySelector("#clearMarketSearch"),
  marketViewButtons: Array.from(document.querySelectorAll("[data-market-view]")),
  marketGlobeView: document.querySelector("#marketGlobeView"),
  marketListView: document.querySelector("#marketListView"),
  marketGlobeStage: document.querySelector("#marketGlobeStage"),
  marketGlobeCanvas: document.querySelector("#marketGlobeCanvas"),
  marketRegion: document.querySelector("#marketRegion"),
  globeMappedCount: document.querySelector("#globeMappedCount"),
  globeViewLabel: document.querySelector("#globeViewLabel"),
  globeInspector: document.querySelector("#globeInspector"),
  globeControls: Array.from(document.querySelectorAll("[data-globe-action]")),
  marketNewswire: document.querySelector("#marketNewswire"),
  compareTray: document.querySelector("#compareTray"),
  compareCount: document.querySelector("#compareCount"),
  compareList: document.querySelector("#compareList"),
  closeTray: document.querySelector("#closeTray"),
  platformDialog: document.querySelector("#platformDialog"),
  platformDialogContent: document.querySelector("#platformDialogContent"),
  closePlatformDialog: document.querySelector("#closePlatformDialog"),
  themeButtons: Array.from(document.querySelectorAll("[data-theme-toggle]")),
  themeColor: document.querySelector('meta[name="theme-color"]'),
  mobileMenuButton: document.querySelector("#mobileMenuButton"),
  sideRail: document.querySelector("#sideRail"),
  railProgress: document.querySelector("#railProgress"),
  workspaceViews: Array.from(document.querySelectorAll("[data-workspace]")),
  railLinks: Array.from(document.querySelectorAll(".rail-link")),
  destinationCards: Array.from(document.querySelectorAll("[data-destination-card]")),
  heroPanel: document.querySelector("#heroPanel"),
  heroVideo: document.querySelector("#heroVideo"),
  cursorLight: document.querySelector("#cursorLight"),
  toast: document.querySelector("#toast")
};

let toastTimer;
let marketPollTimer;
let marketResizeTimer;
let marketSearchTimer;
let marketGlobe;
let marketGlobePoints = [];
let marketGlobePolygons = [];
let marketGlobeResizeObserver;
let marketGlobePulseFrame;
let marketGlobeBarMeshes = [];
let marketGlobeMeshSyncAt = 0;
let marketGlobePulseAt = 0;
let marketGlobeRadarCanvas;
let marketGlobeRadarContext;
let hoveredMarketCountryId = "";
let selectedMarketCountryId = "";
let marketPointFocusUntil = 0;
let marketViewFocusLabel = "Global view";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function labelize(value) {
  const labels = {
    cx: "Voice + CX",
    onchain: "On-chain",
    "self-host": "Self-hosted",
    "no-code": "No-code",
    "low-code": "Low-code",
    "pro-code": "Pro-code",
    "customer-experience": "Customer experience",
    "sales-marketing": "Sales + marketing",
    "on-chain": "On-chain"
  };
  if (labels[value]) return labels[value];
  return String(value)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function sentenceList(values) {
  const items = values.filter(Boolean);
  if (items.length <= 1) return items[0] || "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}

function initials(name) {
  return String(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function logoMarkup(platformItem, size = "card") {
  const domain = encodeURIComponent(`https://${platformItem.domain}`);
  return `
    <span class="platform-logo platform-logo-${size}" data-logo>
      <img src="https://www.google.com/s2/favicons?domain_url=${domain}&sz=128" alt="" loading="lazy" referrerpolicy="no-referrer">
      <span class="platform-logo-fallback" aria-hidden="true">${initials(platformItem.company)}</span>
    </span>`;
}

function bindLogoFallbacks(root = document) {
  root.querySelectorAll("[data-logo]").forEach((logo) => {
    const image = logo.querySelector("img");
    if (!image || image.dataset.bound) return;
    image.dataset.bound = "true";
    const fail = () => logo.classList.add("logo-failed");
    image.addEventListener("error", fail, { once: true });
    if (image.complete && !image.naturalWidth) fail();
  });
}

function evidenceLinks(platformItem) {
  return [platformItem.officialUrl, platformItem.docsUrl, platformItem.pricingUrl].filter(Boolean);
}

function evidenceScore(platformItem) {
  const uniqueLinks = new Set(evidenceLinks(platformItem)).size;
  let score = uniqueLinks * 3;
  if (platformItem.products.length >= 4) score += 2;
  if (platformItem.notableAgents.length >= 3) score += 2;
  if (!/contact sales|by quote/i.test(platformItem.pricing)) score += 2;
  return score;
}

function matchesFilters(platformItem) {
  const query = state.filters.search.trim().toLowerCase();
  const haystack = [
    platformItem.name,
    platformItem.company,
    platformItem.description,
    platformItem.category,
    platformItem.builder,
    platformItem.deployment,
    platformItem.pricing,
    ...platformItem.specialties,
    ...platformItem.products,
    ...platformItem.notableAgents
  ].join(" ").toLowerCase();
  const searchMatch = !query || haystack.includes(query);
  const categoryMatch = state.filters.category === "all" || platformItem.category === state.filters.category;
  return searchMatch && categoryMatch;
}

function platformFit(platformItem) {
  return AgentFinderFitEngine.scorePlatform(platformItem, state.brief);
}

function scorePlatform(platformItem) {
  return platformFit(platformItem).score;
}

function getBriefRankedPlatforms() {
  return PLATFORM_DATA.map((platformItem) => {
    const fit = platformFit(platformItem);
    return { ...platformItem, match: fit.score, fit };
  }).sort((a, b) => b.match - a.match || evidenceScore(b) - evidenceScore(a) || a.name.localeCompare(b.name));
}

function getRankedPlatforms() {
  const enriched = getBriefRankedPlatforms().filter(matchesFilters);

  const sorters = {
    fit: (a, b) => b.match - a.match || evidenceScore(b) - evidenceScore(a) || a.name.localeCompare(b.name),
    budget: (a, b) => b.fit.budgetAlignment - a.fit.budgetAlignment || b.match - a.match || a.name.localeCompare(b.name),
    evidence: (a, b) => evidenceScore(b) - evidenceScore(a) || a.name.localeCompare(b.name),
    name: (a, b) => a.name.localeCompare(b.name)
  };

  return enriched.sort(sorters[state.sort] || sorters.fit);
}

function evidencePills(platformItem) {
  return [
    [platformItem.officialUrl, "Official", "#42e8ce"],
    [platformItem.docsUrl, "Docs", "#6fe7ff"],
    [platformItem.pricingUrl, "Pricing", "#ffcf4c"]
  ].filter(([href]) => href).map(([, label, color]) => (
    `<span class="source-pill" style="--source-color:${color}">${label}</span>`
  )).join("");
}

function renderMetrics() {
  els.trackedCount.textContent = PLATFORM_DATA.length;
  els.navPlatformCount.textContent = PLATFORM_DATA.length;
}

function safeExternalUrl(value) {
  try {
    const url = new URL(value, window.location.origin);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "#";
  } catch {
    return "#";
  }
}

function englishSignalReaderUrl(id) {
  const url = new URL("/api/signal-source", window.location.origin);
  url.searchParams.set("id", String(id));
  return url.href;
}

function formatRelativeTime(value) {
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return "Recently";
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(timestamp));
}

function marketDate(value) {
  const timestamp = new Date(value);
  if (Number.isNaN(timestamp.getTime())) return "Recent";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(timestamp);
}

const MARKET_REGIONS = {
  global: { label: "Global view", lat: 18, lng: -15, altitude: 2.25 },
  "north-america": { label: "North America", lat: 38, lng: -101, altitude: 1.55 },
  europe: { label: "Europe", lat: 50, lng: 12, altitude: 1.48 },
  "asia-pacific": { label: "Asia-Pacific", lat: 24, lng: 115, altitude: 1.65 },
  "latin-america": { label: "Latin America", lat: -14, lng: -64, altitude: 1.68 },
  "middle-east-africa": { label: "Middle East & Africa", lat: 8, lng: 29, altitude: 1.75 }
};

const MARKET_SIGNAL_WINDOW_HOURS = 72;
const MARKET_SIGNAL_WINDOW_MS = MARKET_SIGNAL_WINDOW_HOURS * 36e5;
const MARKET_CACHE_KEY = "agentfinder-market-cache-v4";
const MARKET_RING_RESOLUTION = 12;
const MARKET_RADAR_FRAME_MS = 1000 / 30;
const MARKET_RADAR_CYCLE_SECONDS = 2.5;
const MARKET_RADAR_OPACITY = 0.24;
const MARKET_SIGNAL_PALETTES = {
  launch: ["#ff2f88", "#ff4f68", "#ff63b7", "#ef46e8"],
  product: ["#35f0dc", "#2fc4ff", "#43e38b", "#79f5ff"],
  funding: ["#ffcf4c", "#ff9f43", "#f3e85c", "#b8ed58"],
  research: ["#a78bfa", "#7f72ff", "#d66cff", "#668dff"],
  policy: ["#ff7648", "#ff5964", "#f28cff", "#ffc15c"]
};

const MARKET_LOCATION_HINTS = [
  { pattern: /\b(germany|german|berlin|munich)\b/i, label: "Berlin, Germany", lat: 52.52, lng: 13.405, region: "europe" },
  { pattern: /\b(france|french|paris)\b/i, label: "Paris, France", lat: 48.857, lng: 2.352, region: "europe" },
  { pattern: /\b(netherlands|dutch|amsterdam)\b/i, label: "Amsterdam, Netherlands", lat: 52.367, lng: 4.904, region: "europe" },
  { pattern: /\b(switzerland|swiss|zurich|geneva)\b/i, label: "Zurich, Switzerland", lat: 47.376, lng: 8.541, region: "europe" },
  { pattern: /\b(sweden|swedish|stockholm)\b/i, label: "Stockholm, Sweden", lat: 59.329, lng: 18.069, region: "europe" },
  { pattern: /\b(spain|spanish|madrid|barcelona)\b/i, label: "Madrid, Spain", lat: 40.417, lng: -3.704, region: "europe" },
  { pattern: /\b(italy|italian|rome|milan)\b/i, label: "Milan, Italy", lat: 45.464, lng: 9.19, region: "europe" },
  { pattern: /\b(ireland|irish|dublin)\b/i, label: "Dublin, Ireland", lat: 53.35, lng: -6.26, region: "europe" },
  { pattern: /\b(poland|polish|warsaw)\b/i, label: "Warsaw, Poland", lat: 52.23, lng: 21.012, region: "europe" },
  { pattern: /\b(united kingdom|britain|british|london|uk market)\b/i, label: "London, United Kingdom", lat: 51.507, lng: -0.128, region: "europe" },
  { pattern: /\b(european union|european commission|eu market|across europe|in europe)\b/i, label: "Brussels, European Union", lat: 50.85, lng: 4.352, region: "europe" },
  { pattern: /\b(canada|canadian|toronto|montreal|vancouver)\b/i, label: "Toronto, Canada", lat: 43.653, lng: -79.383, region: "north-america" },
  { pattern: /\b(united states|u\.s\. market|us market|american market)\b/i, label: "United States", lat: 38.907, lng: -77.037, region: "north-america" },
  { pattern: /\b(india|indian|bengaluru|bangalore|mumbai|delhi)\b/i, label: "Bengaluru, India", lat: 12.972, lng: 77.595, region: "asia-pacific" },
  { pattern: /\b(japan|japanese|tokyo)\b/i, label: "Tokyo, Japan", lat: 35.677, lng: 139.65, region: "asia-pacific" },
  { pattern: /\b(singapore|singaporean)\b/i, label: "Singapore", lat: 1.352, lng: 103.82, region: "asia-pacific" },
  { pattern: /\b(australia|australian|sydney|melbourne)\b/i, label: "Sydney, Australia", lat: -33.869, lng: 151.209, region: "asia-pacific" },
  { pattern: /\b(china|chinese|beijing|shanghai|shenzhen)\b/i, label: "Beijing, China", lat: 39.904, lng: 116.407, region: "asia-pacific" },
  { pattern: /\b(south korea|korean|seoul)\b/i, label: "Seoul, South Korea", lat: 37.566, lng: 126.978, region: "asia-pacific" },
  { pattern: /\b(taiwan|taiwanese|taipei)\b/i, label: "Taipei, Taiwan", lat: 25.033, lng: 121.565, region: "asia-pacific" },
  { pattern: /\b(hong kong)\b/i, label: "Hong Kong", lat: 22.319, lng: 114.169, region: "asia-pacific" },
  { pattern: /\b(indonesia|indonesian|jakarta)\b/i, label: "Jakarta, Indonesia", lat: -6.208, lng: 106.846, region: "asia-pacific" },
  { pattern: /\b(malaysia|malaysian|kuala lumpur)\b/i, label: "Kuala Lumpur, Malaysia", lat: 3.139, lng: 101.687, region: "asia-pacific" },
  { pattern: /\b(thailand|thai|bangkok)\b/i, label: "Bangkok, Thailand", lat: 13.756, lng: 100.502, region: "asia-pacific" },
  { pattern: /\b(vietnam|vietnamese|hanoi|ho chi minh)\b/i, label: "Ho Chi Minh City, Vietnam", lat: 10.824, lng: 106.63, region: "asia-pacific" },
  { pattern: /\b(philippines|filipino|manila)\b/i, label: "Manila, Philippines", lat: 14.6, lng: 120.984, region: "asia-pacific" },
  { pattern: /\b(new zealand|auckland)\b/i, label: "Auckland, New Zealand", lat: -36.851, lng: 174.764, region: "asia-pacific" },
  { pattern: /\b(brazil|brazilian|sao paulo)\b/i, label: "Sao Paulo, Brazil", lat: -23.551, lng: -46.633, region: "latin-america" },
  { pattern: /\b(mexico|mexican|mexico city)\b/i, label: "Mexico City, Mexico", lat: 19.433, lng: -99.133, region: "latin-america" },
  { pattern: /\b(argentina|argentine|buenos aires)\b/i, label: "Buenos Aires, Argentina", lat: -34.604, lng: -58.382, region: "latin-america" },
  { pattern: /\b(chile|chilean|santiago)\b/i, label: "Santiago, Chile", lat: -33.449, lng: -70.669, region: "latin-america" },
  { pattern: /\b(colombia|colombian|bogota)\b/i, label: "Bogota, Colombia", lat: 4.711, lng: -74.072, region: "latin-america" },
  { pattern: /\b(latin america|latam)\b/i, label: "Latin America", lat: -12.047, lng: -77.043, region: "latin-america" },
  { pattern: /\b(united arab emirates|uae|dubai|abu dhabi)\b/i, label: "Dubai, United Arab Emirates", lat: 25.205, lng: 55.271, region: "middle-east-africa" },
  { pattern: /\b(saudi arabia|saudi|riyadh)\b/i, label: "Riyadh, Saudi Arabia", lat: 24.714, lng: 46.675, region: "middle-east-africa" },
  { pattern: /\b(israel|israeli|tel aviv)\b/i, label: "Tel Aviv, Israel", lat: 32.085, lng: 34.782, region: "middle-east-africa" },
  { pattern: /\b(south africa|johannesburg|cape town)\b/i, label: "Johannesburg, South Africa", lat: -26.204, lng: 28.047, region: "middle-east-africa" },
  { pattern: /\b(nigeria|nigerian|lagos)\b/i, label: "Lagos, Nigeria", lat: 6.524, lng: 3.379, region: "middle-east-africa" },
  { pattern: /\b(kenya|kenyan|nairobi)\b/i, label: "Nairobi, Kenya", lat: -1.286, lng: 36.818, region: "middle-east-africa" },
  { pattern: /\b(egypt|egyptian|cairo)\b/i, label: "Cairo, Egypt", lat: 30.044, lng: 31.236, region: "middle-east-africa" },
  { pattern: /\b(africa|african market)\b/i, label: "Africa", lat: -1.286, lng: 36.818, region: "middle-east-africa" }
];

const MARKET_ORIGIN_HINTS = [
  { pattern: /\b(tech\.eu|tech eu)\b/i, label: "Brussels, Belgium", lat: 50.85, lng: 4.352, region: "europe" },
  { pattern: /\b(sifted europe|sifted)\b/i, label: "London, United Kingdom", lat: 51.507, lng: -0.128, region: "europe" },
  { pattern: /\b(eu-startups|eu startups)\b/i, label: "Barcelona, Spain", lat: 41.388, lng: 2.17, region: "europe" },
  { pattern: /\b(the decoder)\b/i, label: "Germany", lat: 51.166, lng: 10.452, region: "europe" },
  { pattern: /\b(artificial intelligence news)\b/i, label: "United Kingdom", lat: 54, lng: -2, region: "europe" },
  { pattern: /\b(uktn|uk tech news)\b/i, label: "London, United Kingdom", lat: 51.507, lng: -0.128, region: "europe" },
  { pattern: /\b(itnews asia|it news asia)\b/i, label: "Singapore", lat: 1.352, lng: 103.82, region: "asia-pacific" },
  { pattern: /\b(channel newsasia|cna asia)\b/i, label: "Singapore", lat: 1.352, lng: 103.82, region: "asia-pacific" },
  { pattern: /\b(inc42|indian express technology)\b/i, label: "New Delhi, India", lat: 28.614, lng: 77.209, region: "asia-pacific" },
  { pattern: /\b(techcabal|techpoint africa)\b/i, label: "Lagos, Nigeria", lat: 6.524, lng: 3.379, region: "middle-east-africa" },
  { pattern: /\b(it news africa)\b/i, label: "Johannesburg, South Africa", lat: -26.204, lng: 28.047, region: "middle-east-africa" },
  { pattern: /\b(disrupt africa)\b/i, label: "Cape Town, South Africa", lat: -33.925, lng: 18.424, region: "middle-east-africa" },
  { pattern: /\b(wamda)\b/i, label: "Dubai, United Arab Emirates", lat: 25.205, lng: 55.271, region: "middle-east-africa" },
  { pattern: /\b(amazon bedrock|agentcore|strands agents|aws)\b/i, label: "Seattle, United States", lat: 47.606, lng: -122.332, region: "north-america" },
  { pattern: /\b(microsoft|autogen|semantic kernel|copilot studio|azure ai|foundry agent)\b/i, label: "Redmond, United States", lat: 47.674, lng: -122.122, region: "north-america" },
  { pattern: /\b(google cloud|gemini enterprise|vertex ai|agent development kit)\b/i, label: "Mountain View, United States", lat: 37.386, lng: -122.084, region: "north-america" },
  { pattern: /\b(openai|agentkit|agents sdk|frontier)\b/i, label: "San Francisco, United States", lat: 37.775, lng: -122.419, region: "north-america" },
  { pattern: /\b(agentforce|salesforce|slack agent)\b/i, label: "San Francisco, United States", lat: 37.785, lng: -122.401, region: "north-america" },
  { pattern: /\b(cloudflare|vercel|langchain|langgraph|langsmith|crewai|llamaindex|llama index|mastra|coinbase|techcrunch|venturebeat)\b/i, label: "San Francisco, United States", lat: 37.79, lng: -122.405, region: "north-america" },
  { pattern: /\b(servicenow|nvidia)\b/i, label: "Santa Clara, United States", lat: 37.354, lng: -121.955, region: "north-america" },
  { pattern: /\b(hugging face|smolagents|uipath|agno agentos|agno releases)\b/i, label: "New York, United States", lat: 40.713, lng: -74.006, region: "north-america" },
  { pattern: /\b(ibm|watsonx)\b/i, label: "Armonk, United States", lat: 41.126, lng: -73.714, region: "north-america" },
  { pattern: /\b(oracle ai|oracle fusion)\b/i, label: "Austin, United States", lat: 30.267, lng: -97.743, region: "north-america" },
  { pattern: /\b(snowflake|cortex agents)\b/i, label: "Bozeman, United States", lat: 45.677, lng: -111.043, region: "north-america" },
  { pattern: /\b(github changelog|github copilot)\b/i, label: "San Francisco, United States", lat: 37.766, lng: -122.416, region: "north-america" },
  { pattern: /\b(n8n)\b/i, label: "Berlin, Germany", lat: 52.52, lng: 13.405, region: "europe" },
  { pattern: /\b(rasa)\b/i, label: "Berlin, Germany", lat: 52.525, lng: 13.395, region: "europe" },
  { pattern: /\b(deepset|haystack)\b/i, label: "Berlin, Germany", lat: 52.51, lng: 13.39, region: "europe" },
  { pattern: /\b(sap|joule studio)\b/i, label: "Walldorf, Germany", lat: 49.306, lng: 8.643, region: "europe" },
  { pattern: /\b(pydantic|elevenlabs|elevenagents)\b/i, label: "London, United Kingdom", lat: 51.507, lng: -0.128, region: "europe" },
  { pattern: /\b(fetch\.ai|agentverse|uagents)\b/i, label: "Cambridge, United Kingdom", lat: 52.205, lng: 0.122, region: "europe" },
  { pattern: /\b(olas|autonolas)\b/i, label: "Zug, Switzerland", lat: 47.166, lng: 8.516, region: "europe" },
  { pattern: /\b(atlassian|rovo)\b/i, label: "Sydney, Australia", lat: -33.869, lng: 151.209, region: "asia-pacific" },
  { pattern: /\b(dify|langgenius|flowise)\b/i, label: "Singapore", lat: 1.352, lng: 103.82, region: "asia-pacific" }
];

function inferMarketLocation(item) {
  const reportedGeo = item.geo && Number.isFinite(Number(item.geo.lat)) && Number.isFinite(Number(item.geo.lng))
    ? {
      label: String(item.geo.label || "Reported location"),
      lat: Number(item.geo.lat),
      lng: Number(item.geo.lng),
      region: String(item.geo.region || "global"),
      role: String(item.geo.role || "Reported location"),
      confidence: String(item.geo.confidence || "reported"),
      spread: Number(item.geo.spread || 0)
    }
    : null;
  if (reportedGeo && !["Regional publisher", "Regional search"].includes(reportedGeo.role)) return reportedGeo;

  const subject = [item.title, item.summary].filter(Boolean).join(" ");
  const affectedMarket = MARKET_LOCATION_HINTS.find((hint) => hint.pattern.test(subject));
  if (affectedMarket) return { ...affectedMarket, role: "Affected market", confidence: "high" };
  if (reportedGeo) return reportedGeo;

  const originText = [item.source, item.title, item.summary, ...(item.platforms || []), item.url].filter(Boolean).join(" ");
  const origin = MARKET_ORIGIN_HINTS.find((hint) => hint.pattern.test(originText));
  return origin ? { ...origin, role: "Platform origin", confidence: "inferred" } : null;
}

function marketCategoryColor(category) {
  const property = category === "launch" ? "--pink" : `--${category}`;
  return getComputedStyle(document.documentElement).getPropertyValue(property).trim() || "#ff2f88";
}

function marketSignalColor(category, value) {
  const palette = MARKET_SIGNAL_PALETTES[category] || MARKET_SIGNAL_PALETTES.product;
  return palette[marketPointHash(value) % palette.length];
}

function marketPointHash(value) {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function marketClusterPositions(entries) {
  const ordered = [...entries].sort((a, b) => marketPointHash(a.item.id) - marketPointHash(b.item.id));
  const countryLevel = ordered[0]?.geo.role === "Source country";
  const spreadLimit = countryLevel ? Math.max(1.2, Number(ordered[0]?.geo.spread || 6)) : 4.2;
  const clusterRadius = Math.min(spreadLimit, 0.36 + Math.sqrt(ordered.length) * (countryLevel ? 0.9 : 0.46));
  return ordered.map((entry, index) => {
    if (ordered.length === 1) return { entry, lat: entry.geo.lat, lng: entry.geo.lng };
    const angle = (index * 137.508 + marketPointHash(entry.item.id) % 31) * Math.PI / 180;
    const radius = clusterRadius * Math.sqrt((index + 0.35) / ordered.length);
    const longitudeScale = Math.max(0.35, Math.cos(entry.geo.lat * Math.PI / 180));
    return {
      entry,
      lat: entry.geo.lat + Math.sin(angle) * radius,
      lng: entry.geo.lng + Math.cos(angle) * radius / longitudeScale
    };
  });
}

function buildMarketGlobePoints(items) {
  const mapped = items
    .map((item) => ({ item, geo: inferMarketLocation(item) }))
    .filter((entry) => entry.geo);
  const groups = new Map();
  mapped.forEach((entry) => {
    const key = entry.geo.label.toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  });

  return Array.from(groups.values()).flatMap((entries) => {
    const positions = marketClusterPositions(entries);
    const clusterItems = entries.map((entry) => entry.item)
      .sort((a, b) => new Date(b.surfacedAt) - new Date(a.surfacedAt));
    return positions.map(({ entry, lat, lng }, index) => {
      const { item, geo } = entry;
      const fresh = Date.now() - new Date(item.surfacedAt).getTime() <= MARKET_SIGNAL_WINDOW_MS;
      const pointHash = marketPointHash(item.id);
      const baseAltitude = Math.min(0.13, 0.05 + Math.max(0, Number(item.score || 0)) / 1350);
      return {
        ...geo,
        lat,
        lng,
        category: item.category,
        items: [item],
        latest: item,
        count: 1,
        clusterIndex: index + 1,
        clusterSize: entries.length,
        clusterItems,
        originLat: geo.lat,
        originLng: geo.lng,
        fresh,
        markerRadius: fresh ? 0.18 : 0.135,
        baseAltitude,
        barAltitude: baseAltitude,
        pulsePhase: (pointHash % 628) / 100,
        color: marketSignalColor(item.category, item.id)
      };
    });
  });
}

function normalizeMarketClientItem(item, index) {
  const translated = item.translation?.status === "translated" && item.translation?.targetLanguage === "en";
  if (item.language !== "en" || (!translated && item.translation?.status !== "original-english")) return null;
  const now = Date.now();
  const publishedAt = Number.isNaN(new Date(item.publishedAt).getTime()) ? new Date(now).toISOString() : new Date(item.publishedAt).toISOString();
  const surfacedAt = item.surfacedAt || publishedAt;
  const id = String(item.id || `market-${index}`);
  return {
    id,
    title: String(item.title || "Agent market update"),
    summary: String(item.summary || "Signal Scout matched this update to the tracked platform market."),
    url: translated ? englishSignalReaderUrl(id) : safeExternalUrl(item.url),
    originalUrl: safeExternalUrl(item.originalUrl || item.translation?.originalUrl || item.url),
    language: "en",
    translation: item.translation,
    source: String(item.source || "Market source"),
    publishedAt,
    surfacedAt,
    category: ["launch", "product", "funding", "research", "policy"].includes(item.category) ? item.category : "product",
    platforms: Array.isArray(item.platforms) ? item.platforms.slice(0, 4).map(String) : [],
    signal: String(item.signal || "Market signal"),
    score: Number(item.score || 0),
    geo: item.geo && typeof item.geo === "object" ? item.geo : null
  };
}

function useMarketSeed() {
  state.market.items = MARKET_WATCH_SEED.map((item, index) => normalizeMarketClientItem({
    ...item,
    language: "en",
    translation: {
      status: "original-english",
      provider: "source",
      sourceLanguage: "en",
      targetLanguage: "en",
      originalUrl: item.url
    }
  }, index)).filter(Boolean);
  state.market.agent = {
    status: "ready",
    mode: "verified archive",
    refreshedAt: new Date().toISOString(),
    sourcesSucceeded: MARKET_WATCH_SEED.length,
    sourcesTotal: MARKET_WATCH_SEED.length,
  };
  state.market.fallback = true;
  renderMarketWatch();
}

function storeMarketPayload(payload) {
  try {
    const previous = JSON.parse(localStorage.getItem(MARKET_CACHE_KEY) || "null");
    const combined = payload.items.concat(Array.isArray(previous?.items) ? previous.items : [])
      .filter((item) => item.language === "en" && ["translated", "original-english"].includes(item.translation?.status));
    const seen = new Set();
    const items = combined
      .filter((item) => {
        const key = String(item.id || item.url || `${item.title}|${item.source}`);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => new Date(b.surfacedAt || b.publishedAt) - new Date(a.surfacedAt || a.publishedAt))
      .slice(0, 900);
    localStorage.setItem(MARKET_CACHE_KEY, JSON.stringify({
      cachedAt: new Date().toISOString(),
      agent: payload.agent || {},
      items
    }));
    return items;
  } catch {
    // A live response remains usable when browser storage is unavailable.
    return payload.items;
  }
}

function useCachedMarketWatch() {
  try {
    const payload = JSON.parse(localStorage.getItem(MARKET_CACHE_KEY) || "null");
    if (!Array.isArray(payload?.items)) return false;
    const items = payload.items.map((item, index) => normalizeMarketClientItem(item, index)).filter(Boolean);
    const freshItems = items.filter((item) => Date.now() - new Date(item.surfacedAt).getTime() <= MARKET_SIGNAL_WINDOW_MS);
    if (!freshItems.length) return false;
    state.market.items = items;
    state.market.agent = { ...payload.agent, status: "ready", mode: "recent cached sweep" };
    state.market.fallback = true;
    renderMarketWatch();
    return true;
  } catch {
    return false;
  }
}

function getMarketCollections() {
  const sorted = [...state.market.items].sort((a, b) => {
    return new Date(b.surfacedAt) - new Date(a.surfacedAt) || new Date(b.publishedAt) - new Date(a.publishedAt);
  });
  const fresh = sorted.filter((item) => Date.now() - new Date(item.surfacedAt).getTime() <= MARKET_SIGNAL_WINDOW_MS);
  const thoughtLimit = window.innerWidth <= 680 ? 4 : (window.innerWidth <= 900 ? 6 : 8);
  const featured = AgentFinderSignalPreview.select(fresh, { limit: thoughtLimit });
  const featuredIds = new Set(featured.map((item) => item.id));
  const archive = sorted.filter((item) => !featuredIds.has(item.id));
  return { sorted, fresh, featured, archive };
}

function marketSourceLabel(item) {
  return item.translation?.status === "translated" ? `${item.source} / English translation` : item.source;
}

function marketSourceAction(item) {
  return item.translation?.status === "translated" ? "Read English signal" : "Open source";
}

function normalizeMarketSearchValue(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function marketSearchIndex(item) {
  if (item.searchIndex) return item.searchIndex;
  const location = inferMarketLocation(item);
  item.searchIndex = normalizeMarketSearchValue([
    item.title,
    item.summary,
    item.source,
    item.signal,
    item.category,
    labelize(item.category),
    ...(item.platforms || []),
    ...Object.values(item.geo || {}),
    location?.label,
    location?.role,
    MARKET_REGIONS[location?.region]?.label
  ].filter(Boolean).join(" "));
  return item.searchIndex;
}

function marketItemMatchesFilters(item) {
  if (state.market.category !== "all" && item.category !== state.market.category) return false;
  const terms = normalizeMarketSearchValue(state.market.search).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const searchIndex = marketSearchIndex(item);
  return terms.every((term) => searchIndex.includes(term));
}

function filterMarketItems(items) {
  return items.filter(marketItemMatchesFilters);
}

function renderThoughtBubbles(featured) {
  els.thoughtBubbles.innerHTML = featured.map((item, index) => `
    <a class="thought-bubble thought-${item.category}" data-slot="${index + 1}" href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer" style="--float-delay:${(index * -0.73).toFixed(2)}s;--float-duration:${8 + (index % 4) * 1.1}s">
      <span class="thought-signal">${item.previewReason === "latest" ? "Latest" : "Significant"} / ${escapeHtml(item.signal)}</span>
      <strong>${escapeHtml(item.title)}</strong>
      <small>${escapeHtml(marketSourceLabel(item))} / Surfaced ${formatRelativeTime(item.surfacedAt)}</small>
    </a>`).join("");
  els.thoughtEmpty.hidden = featured.length > 0;
}

function renderNewswire(archive) {
  const filtered = filterMarketItems(archive);
  if (!filtered.length) {
    const query = state.market.search.trim();
    els.marketNewswire.innerHTML = `
      <div class="newswire-empty"><strong>${query ? `No signals match &ldquo;${escapeHtml(query)}&rdquo;` : `No ${state.market.category === "all" ? "signals" : labelize(state.market.category).toLowerCase() + " signals"}`}</strong><span>${query ? "Try another keyword or clear the signal search." : "Signal Scout will add matching insights as the 72-hour window rolls forward."}</span></div>`;
    return;
  }

  els.marketNewswire.innerHTML = filtered.map((item) => `
    <a class="newswire-row" href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">
      <time datetime="${escapeHtml(item.publishedAt)}"><strong>${formatRelativeTime(item.publishedAt)}</strong><small>${marketDate(item.publishedAt)}</small></time>
      <span class="newswire-category category-${item.category}">${labelize(item.category)}</span>
      <span class="newswire-story">
        <small>${escapeHtml(marketSourceLabel(item))}</small>
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.summary)}</span>
      </span>
      <span class="newswire-platforms">${item.platforms.length ? item.platforms.map((platform) => `<b>${escapeHtml(platform)}</b>`).join("") : "<b>Agent market</b>"}</span>
      <span class="newswire-open">${marketSourceAction(item)}</span>
    </a>`).join("");
}

function renderGlobeInspector(point) {
  if (!point) {
    const query = state.market.search.trim();
    els.globeInspector.innerHTML = `
      <span class="inspector-location">No mapped signals</span>
      <h4>${query ? `No globe results for &ldquo;${escapeHtml(query)}&rdquo;.` : "This filter has no reliable location yet."}</h4>
      <p>${query ? "The current globe position is preserved while you refine the search." : "Its source-linked coverage remains available in List view."}</p>`;
    return;
  }

  const item = point.latest;
  const related = (point.clusterItems || point.items).filter((relatedItem) => relatedItem.id !== item.id).slice(0, 7);
  els.globeInspector.innerHTML = `
    <span class="inspector-location">${escapeHtml(point.label)}</span>
    <span class="inspector-category category-${item.category}">${escapeHtml(labelize(item.category))} / ${escapeHtml(point.role)}</span>
    <h4>${escapeHtml(item.title)}</h4>
    <p>${escapeHtml(item.summary)}</p>
    <span class="inspector-meta">${escapeHtml(marketSourceLabel(item))} / ${formatRelativeTime(item.surfacedAt)} / ${escapeHtml(point.confidence)} location</span>
    <div class="inspector-platforms">${item.platforms.length ? item.platforms.map((platform) => `<span>${escapeHtml(platform)}</span>`).join("") : "<span>Agent market</span>"}</div>
    <a class="inspector-open" href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">${marketSourceAction(item)}</a>
    ${related.length ? `<div class="inspector-more"><small>${Math.max(0, (point.clusterItems || point.items).length - 1)} more at this location</small>${related.map((relatedItem) => `<a href="${escapeHtml(relatedItem.url)}" target="_blank" rel="noreferrer">${escapeHtml(relatedItem.title)}</a>`).join("")}</div>` : ""}`;
}

function marketPointLabel(point) {
  return `<div style="max-width:260px;padding:8px 10px;color:#fbfbff;background:rgba(7,8,16,.92);border:1px solid rgba(255,255,255,.18);border-radius:5px;font:600 11px/1.4 Inter,system-ui,sans-serif"><strong style="display:block;color:${escapeHtml(point.color)}">${escapeHtml(point.label)}</strong><span>${escapeHtml(point.latest.title)}</span><small style="display:block;margin-top:4px;opacity:.65">Signal ${point.clusterIndex} of ${point.clusterSize} here / ${escapeHtml(marketSourceLabel(point.latest))} / ${formatRelativeTime(point.latest.surfacedAt)}</small></div>`;
}

function marketCountryId(country) {
  const properties = country?.properties || {};
  return String(properties.ADM0_A3 || properties.ISO_A3 || properties.ADMIN || properties.NAME || "");
}

function marketCountryName(country) {
  const properties = country?.properties || {};
  return properties.ADMIN || properties.NAME_EN || properties.NAME_LONG || properties.NAME || "Country";
}

function marketCountryLabel(country) {
  return `<div class="globe-country-label"><i></i><span>${escapeHtml(marketCountryName(country))}</span></div>`;
}

function updateGlobePointOfViewLabel(pointOfView = {}) {
  if (!els.marketGlobeCanvas) return;
  const label = marketViewFocusLabel || els.marketRegion?.selectedOptions?.[0]?.textContent || "Global view";
  els.globeViewLabel.textContent = `${label} / ${Number(pointOfView.altitude || 2.25).toFixed(1)}x`;
  els.marketGlobeCanvas.dataset.pov = JSON.stringify({
    lat: Number(pointOfView.lat || 0).toFixed(2),
    lng: Number(pointOfView.lng || 0).toFixed(2),
    altitude: Number(pointOfView.altitude || 2.25).toFixed(2)
  });
}

function resizeMarketGlobe() {
  if (!marketGlobe || !els.marketGlobeStage) return;
  const width = Math.max(320, els.marketGlobeStage.clientWidth);
  const height = Math.max(480, els.marketGlobeStage.clientHeight);
  marketGlobe.width(width).height(height);
  if (typeof marketGlobe.globeOffset === "function") {
    marketGlobe.globeOffset(window.innerWidth <= 680 ? [0, -58] : window.innerWidth <= 900 ? [-80, 0] : [-135, 0]);
  }
}

function syncMarketGlobePolygons() {
  if (!marketGlobe) return;
  const light = state.theme === "light";
  const isHovered = (country) => hoveredMarketCountryId && marketCountryId(country) === hoveredMarketCountryId;
  const isSelected = (country) => selectedMarketCountryId && marketCountryId(country) === selectedMarketCountryId;
  marketGlobe
    .polygonAltitude((country) => isSelected(country) ? 0.008 : (isHovered(country) ? 0.004 : 0.001))
    .polygonCapColor((country) => isHovered(country) || isSelected(country)
      ? (light ? "rgba(0,143,134,0.18)" : "rgba(58,248,229,0.16)")
      : (light ? "rgba(255,255,255,0.18)" : "rgba(80,103,147,0.12)"))
    .polygonSideColor((country) => isHovered(country) || isSelected(country)
      ? (light ? "rgba(0,143,134,0.06)" : "rgba(58,248,229,0.055)")
      : (light ? "rgba(103,88,223,0.03)" : "rgba(160,150,255,0.025)"))
    .polygonStrokeColor((country) => isHovered(country) || isSelected(country)
      ? (light ? "rgba(0,143,134,0.68)" : "rgba(58,248,229,0.76)")
      : (light ? "rgba(73,94,126,0.26)" : "rgba(58,248,229,0.18)"));
}

function buildMarketRadarCanvas() {
  if (!marketGlobe || !els.marketGlobeCanvas) return false;
  if (!marketGlobeRadarCanvas) {
    marketGlobeRadarCanvas = document.createElement("canvas");
    marketGlobeRadarCanvas.className = "market-radar-overlay";
    marketGlobeRadarCanvas.setAttribute("aria-hidden", "true");
    marketGlobeRadarContext = marketGlobeRadarCanvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!marketGlobeRadarContext) {
      marketGlobeRadarCanvas = undefined;
      return false;
    }
    els.marketGlobeCanvas.appendChild(marketGlobeRadarCanvas);
  }
  return true;
}

function syncMarketRadarLayer() {
  if (!marketGlobe) return;
  if (buildMarketRadarCanvas()) {
    marketGlobe.ringsData([]);
    marketGlobePoints.forEach((point) => {
      point.radarWorld = marketGlobe.getCoords(point.lat, point.lng, 0.003);
      const edgeLatitude = point.lat > 88 ? point.lat - 1 : point.lat + 1;
      point.radarEdgeWorld = marketGlobe.getCoords(edgeLatitude, point.lng, 0.003);
    });
    els.marketGlobeCanvas.dataset.ringRenderer = "canvas";
    updateMarketRadarLayer(0);
    return;
  }
  marketGlobe.ringsData(marketGlobePoints);
  els.marketGlobeCanvas.dataset.ringRenderer = "fallback";
}

function updateMarketRadarLayer(elapsed) {
  if (!marketGlobeRadarCanvas || !marketGlobeRadarContext || !marketGlobe) return;
  const width = Math.max(1, els.marketGlobeCanvas.clientWidth);
  const height = Math.max(1, els.marketGlobeCanvas.clientHeight);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  const renderWidth = Math.round(width * pixelRatio);
  const renderHeight = Math.round(height * pixelRatio);
  if (marketGlobeRadarCanvas.width !== renderWidth || marketGlobeRadarCanvas.height !== renderHeight) {
    marketGlobeRadarCanvas.width = renderWidth;
    marketGlobeRadarCanvas.height = renderHeight;
  }

  const context = marketGlobeRadarContext;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.lineWidth = 1;
  context.lineCap = "round";
  const cameraObject = marketGlobe.camera();
  const camera = cameraObject.position;
  const projection = cameraObject.projectionMatrix.clone().multiply(cameraObject.matrixWorldInverse).elements;
  const ringPaths = new Map();

  for (let index = 0; index < marketGlobePoints.length; index += 1) {
    const point = marketGlobePoints[index];
    const worldPoint = point.radarWorld;
    const edgePoint = point.radarEdgeWorld;
    if (!worldPoint || !edgePoint) continue;
    const facing = worldPoint.x * (camera.x - worldPoint.x)
      + worldPoint.y * (camera.y - worldPoint.y)
      + worldPoint.z * (camera.z - worldPoint.z);
    if (facing <= 0) continue;

    const progress = (elapsed / MARKET_RADAR_CYCLE_SECONDS + point.pulsePhase / (Math.PI * 2)) % 1;
    const radiusDegrees = 0.35 + progress * 1.4;
    const centerW = projection[3] * worldPoint.x + projection[7] * worldPoint.y + projection[11] * worldPoint.z + projection[15];
    const centerX = ((projection[0] * worldPoint.x + projection[4] * worldPoint.y + projection[8] * worldPoint.z + projection[12]) / centerW + 1) * width / 2;
    const centerY = (1 - (projection[1] * worldPoint.x + projection[5] * worldPoint.y + projection[9] * worldPoint.z + projection[13]) / centerW) * height / 2;
    if (centerX < -24 || centerX > width + 24 || centerY < -24 || centerY > height + 24) continue;
    const edgeW = projection[3] * edgePoint.x + projection[7] * edgePoint.y + projection[11] * edgePoint.z + projection[15];
    const edgeX = ((projection[0] * edgePoint.x + projection[4] * edgePoint.y + projection[8] * edgePoint.z + projection[12]) / edgeW + 1) * width / 2;
    const edgeY = (1 - (projection[1] * edgePoint.x + projection[5] * edgePoint.y + projection[9] * edgePoint.z + projection[13]) / edgeW) * height / 2;
    const radius = Math.max(2.4, Math.min(16, Math.hypot(edgeX - centerX, edgeY - centerY) * radiusDegrees));
    let path = ringPaths.get(point.color);
    if (!path) {
      path = new Path2D();
      ringPaths.set(point.color, path);
    }
    path.moveTo(centerX + radius, centerY);
    path.arc(centerX, centerY, radius, 0, Math.PI * 2);
  }
  context.globalAlpha = MARKET_RADAR_OPACITY;
  ringPaths.forEach((path, color) => {
    context.strokeStyle = color;
    context.stroke(path);
  });
  context.globalAlpha = 1;
}

function syncMarketGlobeTheme() {
  if (!marketGlobe) return;
  const light = state.theme === "light";
  const material = marketGlobe.globeMaterial();
  if (material?.color?.set) material.color.set(light ? "#dfe9f4" : "#0b1020");
  if (material?.emissive?.set) material.emissive.set(light ? "#c9d8e7" : "#11172a");
  material.emissiveIntensity = light ? 0.16 : 0.58;
  material.opacity = light ? 0.94 : 0.9;
  material.transparent = true;
  material.roughness = 0.7;
  material.needsUpdate = true;

  marketGlobe
    .atmosphereColor(marketCategoryColor("product"))
    .atmosphereAltitude(light ? 0.13 : 0.17);

  syncMarketGlobePolygons();

  marketGlobePoints.forEach((point) => { point.color = marketSignalColor(point.category, point.latest.id); });
  marketGlobe.pointsData([...marketGlobePoints]);
  syncMarketRadarLayer();
}

function pulseMarketGlobeBars(timestamp = performance.now()) {
  marketGlobePulseFrame = window.requestAnimationFrame(pulseMarketGlobeBars);
  if (!marketGlobe || document.hidden || document.body.dataset.workspace !== "market-watch" || state.market.view !== "globe" || !marketGlobePoints.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (timestamp - marketGlobePulseAt < MARKET_RADAR_FRAME_MS) return;
  marketGlobePulseAt = timestamp;

  if (!marketGlobeBarMeshes.length || timestamp - marketGlobeMeshSyncAt > 1200) {
    marketGlobeBarMeshes = [];
    marketGlobe.scene().traverse((object) => {
      if (object.__globeObjType === "point" && object.__data?.baseAltitude) marketGlobeBarMeshes.push(object);
    });
    marketGlobeMeshSyncAt = timestamp;
  }

  const elapsed = timestamp / 1000;
  marketGlobeBarMeshes.forEach((mesh) => {
    const point = mesh.__data;
    mesh.scale.z = point.baseAltitude * 100 * (1 + Math.sin(elapsed * 0.95 + point.pulsePhase) * 0.28);
  });
  updateMarketRadarLayer(elapsed);
}

function renderMarketGlobe(items) {
  const filtered = filterMarketItems(items);
  marketGlobePoints = buildMarketGlobePoints(filtered).sort((a, b) => {
    return new Date(b.latest.surfacedAt) - new Date(a.latest.surfacedAt) || b.count - a.count;
  });
  marketGlobeBarMeshes = [];
  marketGlobeMeshSyncAt = 0;
  const mappedLocations = new Set(marketGlobePoints.map((point) => point.label.toLowerCase())).size;
  els.globeMappedCount.textContent = `${marketGlobePoints.length} live 72h bars / ${mappedLocations} locations`;
  els.marketGlobeCanvas.dataset.pointCount = String(marketGlobePoints.length);
  els.marketGlobeCanvas.dataset.ringCount = String(marketGlobePoints.length);
  const regionCounts = marketGlobePoints.reduce((counts, point) => {
    counts[point.region] = (counts[point.region] || 0) + 1;
    return counts;
  }, {});
  Array.from(els.marketRegion.options).forEach((option) => {
    const baseLabel = option.dataset.baseLabel || option.textContent.replace(/\s+\(\d+\)$/, "");
    option.dataset.baseLabel = baseLabel;
    const count = option.value === "global" ? marketGlobePoints.length : (regionCounts[option.value] || 0);
    option.textContent = `${baseLabel} (${count})`;
  });
  if (marketGlobe) updateGlobePointOfViewLabel(marketGlobe.pointOfView());
  renderGlobeInspector(marketGlobePoints[0]);

  if (!marketGlobe) return;
  marketGlobe.pointsData(marketGlobePoints);
  syncMarketRadarLayer();
}

function setMarketView(view) {
  state.market.view = view === "list" ? "list" : "globe";
  const globeActive = state.market.view === "globe";
  els.marketGlobeView.hidden = !globeActive;
  els.marketListView.hidden = globeActive;
  els.marketRegion.disabled = !globeActive;
  els.marketViewButtons.forEach((button) => {
    const active = button.dataset.marketView === state.market.view;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  if (marketGlobe) {
    if (globeActive && !document.hidden && document.body.dataset.workspace === "market-watch") marketGlobe.resumeAnimation();
    else marketGlobe.pauseAnimation();
  }
  if (globeActive && document.body.dataset.workspace === "market-watch") window.requestAnimationFrame(resizeMarketGlobe);
}

function focusMarketRegion(regionKey, duration = 900) {
  if (!marketGlobe) return;
  const view = MARKET_REGIONS[regionKey] || MARKET_REGIONS.global;
  const regionPoint = regionKey === "global"
    ? marketGlobePoints[0]
    : marketGlobePoints.find((point) => point.region === regionKey);
  selectedMarketCountryId = "";
  marketViewFocusLabel = view.label;
  marketPointFocusUntil = Date.now() + duration + 250;
  if (els.marketRegion.querySelector(`option[value="${regionKey}"]`)) els.marketRegion.value = regionKey;
  syncMarketGlobePolygons();
  marketGlobe.pointOfView({ lat: view.lat, lng: view.lng, altitude: view.altitude }, duration);
  els.globeViewLabel.textContent = view.label;
  renderGlobeInspector(regionPoint);
}

function marketCountryRegion(country) {
  const properties = country?.properties || {};
  const continent = String(properties.CONTINENT || "").toLowerCase();
  const subregion = String(properties.SUBREGION || "").toLowerCase();
  if (continent === "europe") return "europe";
  if (continent === "africa" || subregion === "western asia") return "middle-east-africa";
  if (continent === "south america" || subregion === "central america" || subregion === "caribbean") return "latin-america";
  if (continent === "asia" || continent === "oceania") return "asia-pacific";
  if (continent === "north america") return "north-america";
  return "global";
}

function focusMarketCountry(country) {
  if (!marketGlobe || !country) return;
  const properties = country.properties || {};
  const bounds = Array.isArray(country.bbox) ? country.bbox.map(Number) : [];
  const labelLat = Number(properties.LABEL_Y);
  const labelLng = Number(properties.LABEL_X);
  const lat = Number.isFinite(labelLat) ? labelLat : (bounds.length === 4 ? (bounds[1] + bounds[3]) / 2 : 0);
  const lng = Number.isFinite(labelLng) ? labelLng : (bounds.length === 4 ? (bounds[0] + bounds[2]) / 2 : 0);
  const latSpan = bounds.length === 4 ? Math.abs(bounds[3] - bounds[1]) : 12;
  let lngSpan = bounds.length === 4 ? Math.abs(bounds[2] - bounds[0]) : 12;
  if (lngSpan > 180) lngSpan = 360 - lngSpan;
  const visibleSpan = Math.max(latSpan, lngSpan * Math.max(0.3, Math.cos(lat * Math.PI / 180)));
  const altitude = Math.max(0.55, Math.min(1.35, 0.5 + visibleSpan / 82));
  const countryName = marketCountryName(country);
  const regionKey = marketCountryRegion(country);
  const countryNames = [countryName, properties.NAME, properties.NAME_LONG, properties.SOVEREIGNT, properties.ADMIN]
    .filter(Boolean)
    .map((name) => String(name).toLowerCase().replace(/ of america$/, ""));
  const countryPoints = marketGlobePoints.filter((point) => {
    const pointCountry = String(point.label).split(",").at(-1).trim().toLowerCase().replace(/ of america$/, "");
    return countryNames.includes(pointCountry);
  });

  selectedMarketCountryId = marketCountryId(country);
  marketViewFocusLabel = countryName;
  marketPointFocusUntil = Date.now() + 1010;
  if (els.marketRegion.querySelector(`option[value="${regionKey}"]`)) els.marketRegion.value = regionKey;
  syncMarketGlobePolygons();
  marketGlobe.pointOfView({ lat, lng, altitude }, 760);
  els.globeViewLabel.textContent = countryName;
  if (countryPoints.length) {
    renderGlobeInspector(countryPoints[0]);
  } else {
    els.globeInspector.innerHTML = `
      <span class="inspector-location">${escapeHtml(countryName)}</span>
      <span class="inspector-category">Rolling 72-hour window</span>
      <h4>No live signals mapped here right now.</h4>
      <p>Verified coverage will appear here as Signal Scout finds it.</p>`;
  }
}

function selectMarketPoint(point) {
  if (!point) return;
  marketPointFocusUntil = Date.now() + 900;
  renderGlobeInspector(point);
  els.marketGlobeCanvas.dataset.selectedPoint = point.latest.id;
  const pointOfView = marketGlobe?.pointOfView?.() || {};
  if (marketGlobe && point.clusterSize > 1 && Number(pointOfView.altitude || 2.25) > 0.42) {
    marketGlobe.pointOfView({
      lat: point.originLat,
      lng: point.originLng,
      altitude: point.clusterSize > 24 ? 0.23 : 0.32
    }, 720);
  }
}

async function setupMarketGlobe() {
  if (!window.Globe || !els.marketGlobeCanvas) {
    setMarketView("list");
    return;
  }

  try {
    const response = await fetch("assets/world-countries.geojson");
    if (!response.ok) throw new Error("World boundaries unavailable");
    const world = await response.json();
    marketGlobePolygons = Array.isArray(world.features) ? world.features : [];
    marketGlobe = window.Globe({ waitForGlobeReady: true, animateIn: !window.matchMedia("(prefers-reduced-motion: reduce)").matches })(els.marketGlobeCanvas)
      .backgroundColor("rgba(0,0,0,0)")
      .showAtmosphere(true)
      .showGraticules(true)
      .polygonsData(marketGlobePolygons)
      .polygonAltitude(0.001)
      .polygonsTransitionDuration(180)
      .polygonLabel(marketCountryLabel)
      .pointLat("lat")
      .pointLng("lng")
      .pointColor("color")
      .pointRadius("markerRadius")
      .pointAltitude("barAltitude")
      .pointResolution(10)
      .pointsTransitionDuration(180)
      .pointsMerge(false)
      .pointLabel(marketPointLabel)
      .ringLat("lat")
      .ringLng("lng")
      .ringColor((point) => [point.color, "rgba(255,255,255,0)"])
      .ringResolution(MARKET_RING_RESOLUTION)
      .ringMaxRadius(1.25)
      .ringPropagationSpeed(1.05)
      .ringRepeatPeriod(1550)
      .onPointClick(selectMarketPoint)
      .onPointHover((point) => {
        els.marketGlobeCanvas.style.cursor = point ? "pointer" : "grab";
        els.marketGlobeCanvas.dataset.hoveredPoint = point?.latest?.id || "";
        if (point && Date.now() >= marketPointFocusUntil) renderGlobeInspector(point);
      })
      .onPolygonHover((country) => {
        const nextCountryId = country ? marketCountryId(country) : "";
        if (nextCountryId === hoveredMarketCountryId) return;
        hoveredMarketCountryId = nextCountryId;
        els.marketGlobeCanvas.style.cursor = country ? "pointer" : (els.marketGlobeCanvas.dataset.hoveredPoint ? "pointer" : "grab");
        syncMarketGlobePolygons();
      })
      .onPolygonClick(focusMarketCountry)
      .onZoom(updateGlobePointOfViewLabel)
      .onGlobeReady(() => {
        els.marketGlobeCanvas.dataset.ready = "true";
        resizeMarketGlobe();
        syncMarketRadarLayer();
      });

    const controls = marketGlobe.controls();
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotate = false;
    controls.minDistance = 120;
    controls.maxDistance = 520;

    window.cancelAnimationFrame(marketGlobePulseFrame);
    marketGlobePulseFrame = window.requestAnimationFrame(pulseMarketGlobeBars);

    const renderer = marketGlobe.renderer();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.outputColorSpace = "srgb";
    syncMarketGlobeTheme();
    resizeMarketGlobe();
    renderMarketGlobe(getMarketCollections().fresh);
    focusMarketRegion("global", 0);

    marketGlobeResizeObserver = new ResizeObserver(resizeMarketGlobe);
    marketGlobeResizeObserver.observe(els.marketGlobeStage);
  } catch {
    els.marketGlobeCanvas.dataset.ready = "error";
    setMarketView("list");
    showToast("Globe unavailable; signal list is still live");
  }
}

function renderMarketWatch() {
  const { sorted, fresh, featured } = getMarketCollections();
  const matchingFresh = filterMarketItems(fresh);
  const agent = state.market.agent || {};
  const live = !state.market.fallback && agent.status === "live";
  renderThoughtBubbles(featured);
  renderNewswire(sorted);
  renderMarketGlobe(fresh);
  setMarketView(state.market.view);

  els.thoughtCount.textContent = featured.length
    ? (fresh.length > featured.length
        ? `${featured.length} on Scout's mind / ${fresh.length} fresh`
        : `${fresh.length} fresh signal${fresh.length === 1 ? "" : "s"}`)
    : "Scanning the market";
  els.liveInsightCount.textContent = `${fresh.length} fresh insight${fresh.length === 1 ? "" : "s"}`;
  els.marketStatusLabel.textContent = live ? `Signal Scout live / ${String(agent.mode || "agent-assisted").replace("-", " ")}` : "Signal Scout ready";
  els.marketStatusDot.classList.toggle("online", live);
  els.marketNavDot.classList.toggle("online", live || fresh.length > 0);
  els.marketSourceCount.textContent = state.market.fallback
    ? `${agent.sourcesSucceeded || 0} verified`
    : `${agent.sourcesSucceeded || 0}/${agent.sourcesTotal || 0} live`;
  const activeRegions = new Set(fresh
    .map((item) => inferMarketLocation(item)?.region)
    .filter((region) => MARKET_REGIONS[region] && region !== "global"));
  els.marketRegionStatus.textContent = `${activeRegions.size}/5 active`;
  els.marketRefreshTime.textContent = formatRelativeTime(agent.refreshedAt || new Date());
  els.marketFilters.forEach((button) => button.classList.toggle("active", button.dataset.marketCategory === state.market.category));
  const hasSearch = Boolean(state.market.search.trim());
  els.marketSearchStatus.textContent = hasSearch
    ? `${matchingFresh.length} match${matchingFresh.length === 1 ? "" : "es"}`
    : `${fresh.length} live`;
  els.clearMarketSearch.hidden = !hasSearch;
}

async function loadMarketWatch(options = {}) {
  if (state.market.loading) return;
  state.market.loading = true;
  els.refreshMarket.disabled = true;
  els.refreshMarket.classList.add("is-loading");
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 22000);
  try {
    const response = await fetch("/api/market-watch", {
      headers: { Accept: "application/json" },
      signal: controller.signal,
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`Market feed returned ${response.status}`);
    const payload = await response.json();
    if (!Array.isArray(payload.items) || payload.items.length === 0) throw new Error("Market feed is empty");
    const cachedItems = storeMarketPayload(payload);
    state.market.items = cachedItems.map((item, index) => normalizeMarketClientItem(item, index)).filter(Boolean);
    state.market.agent = payload.agent || {};
    state.market.fallback = false;
    renderMarketWatch();
    if (options.announce) showToast("Signal Scout completed a fresh sweep");
  } catch {
    if (!state.market.items.length && !useCachedMarketWatch()) useMarketSeed();
    if (options.announce) showToast("Live sweep unavailable; verified signals remain visible");
  } finally {
    window.clearTimeout(timeout);
    state.market.loading = false;
    els.refreshMarket.disabled = false;
    els.refreshMarket.classList.remove("is-loading");
  }
}

function readBriefForm() {
  const data = new FormData(els.agentBriefForm);
  return AgentFinderFitEngine.normalizeBrief({
    mission: data.get("mission"),
    workflows: data.getAll("workflows"),
    builder: data.get("builder"),
    deployment: data.get("deployment"),
    budget: data.get("budget"),
    scale: data.get("scale"),
    custom: data.get("custom")
  });
}

function syncBriefForm(briefInput) {
  const brief = AgentFinderFitEngine.normalizeBrief(briefInput);
  els.agentBriefForm.querySelectorAll('[name="mission"]').forEach((input) => {
    input.checked = input.value === brief.mission;
  });
  els.agentBriefForm.querySelectorAll('[name="workflows"]').forEach((input) => {
    input.checked = brief.workflows.includes(input.value);
  });
  els.agentBriefForm.elements.builder.value = brief.builder;
  els.agentBriefForm.elements.deployment.value = brief.deployment;
  els.agentBriefForm.elements.budget.value = brief.budget;
  els.agentBriefForm.elements.scale.value = brief.scale;
  els.agentBriefForm.elements.custom.value = brief.custom;
}

function updateBriefPreview() {
  const brief = readBriefForm();
  const labels = AgentFinderFitEngine.briefLabels(brief);
  const criteriaCount = 5 + brief.workflows.length + (brief.custom ? 1 : 0);
  els.briefHeadline.textContent = `${labels.mission} agent`;
  els.briefDescription.textContent = `${labels.deployment}, ${labels.budget.toLowerCase()}, for a ${labels.builder.toLowerCase()}.`;
  els.briefPreviewChips.innerHTML = [
    ...labels.workflows.slice(0, 3),
    labels.scale,
    ...(brief.custom ? ["Custom criteria"] : [])
  ].map((label) => `<span>${escapeHtml(label)}</span>`).join("");
  els.briefReadinessBar.style.width = `${Math.min(100, 54 + criteriaCount * 5)}%`;
  els.briefReadinessLabel.textContent = `${criteriaCount} criteria ready`;
}

function briefShareText(briefInput = state.brief) {
  const brief = AgentFinderFitEngine.normalizeBrief(briefInput);
  const labels = AgentFinderFitEngine.briefLabels(brief);
  return [
    `Agent type: ${labels.mission}`,
    `Workflow needs: ${labels.workflows.length ? labels.workflows.join(", ") : "No specific workflow priority"}`,
    `Team: ${labels.builder}`,
    `Deployment: ${labels.deployment}`,
    `Budget: ${labels.budget}`,
    `Scale: ${labels.scale}`,
    ...(brief.custom ? [`Specific criteria: ${brief.custom}`] : [])
  ].join("\n");
}

async function copyBrief() {
  const text = briefShareText(readBriefForm());
  try {
    await navigator.clipboard.writeText(text);
    showToast("Agent brief copied");
  } catch {
    showToast("Brief copy is unavailable in this browser");
  }
}

function breakdownRow(label, value) {
  return `<div class="fit-breakdown-row"><span>${escapeHtml(label)}</span><i><b style="width:${value}%"></b></i><strong>${value}</strong></div>`;
}

function recommendationExplanation(winner, labels, caution) {
  const workflows = sentenceList(labels.workflows.map((label) => label.toLowerCase())) || "the selected workflow mix";
  const specialties = sentenceList(winner.specialties.slice(0, 2).map((item) => labelize(item).toLowerCase()));
  const mission = /\bagent\b/i.test(labels.mission) ? labels.mission.toLowerCase() : `${labels.mission.toLowerCase()} agent`;
  const builderAlignment = winner.fit.breakdown.builder >= 76
    ? "closely matches"
    : winner.fit.breakdown.builder >= 50 ? "is workable for" : "requires a compromise for";
  const deploymentAlignment = winner.fit.breakdown.deployment >= 76
    ? "matches"
    : winner.fit.breakdown.deployment >= 50 ? "can support" : "conflicts with";
  const budgetAlignment = winner.fit.breakdown.budget >= 76
    ? "aligns with"
    : winner.fit.breakdown.budget >= 50 ? "is a partial fit for" : "may exceed";
  const customRequirement = state.brief.custom
    ? ` Your added requirement, "${state.brief.custom}", was included in the ranking and has ${winner.fit.breakdown.custom}% documented profile coverage.`
    : "";

  return {
    lead: `ranks first for your ${mission} because its documented ${specialties || "agent platform"} capabilities score ${winner.fit.breakdown.mission}% for the mission and ${winner.fit.breakdown.workflows}% across ${workflows}.`,
    operating: `Its ${labelize(winner.builder).toLowerCase()} building model ${builderAlignment} your ${labels.builder.toLowerCase()}, while ${labelize(winner.deployment).toLowerCase()} deployment ${deploymentAlignment} your ${labels.deployment.toLowerCase()} preference. ${labelize(winner.priceTier)} pricing ${budgetAlignment} your ${labels.budget.toLowerCase()} approach, with ${winner.fit.breakdown.scale}% readiness for ${labels.scale.toLowerCase()}.${customRequirement} The main point to validate is: ${caution}.`
  };
}

function renderRecommendation() {
  const ranked = getBriefRankedPlatforms();
  const winner = ranked[0];
  const alternatives = ranked.slice(1, 4);
  const labels = AgentFinderFitEngine.briefLabels(state.brief);
  const caution = winner.fit.cautions[0] || "No hard compatibility blockers detected";
  const explanation = recommendationExplanation(winner, labels, caution);
  const article = /^[aeiou]/i.test(labels.mission) ? "an" : "a";
  els.shortlistDescription.textContent = `${ranked.length} platforms ranked for ${article} ${labels.mission.toLowerCase()} agent, with fit reasons and constraints shown on every result.`;
  els.recommendationSpotlight.innerHTML = `
    <div class="recommendation-heading">
      <div><p class="eyebrow"><span></span> Best fit for this agent</p><h2>Recommendation</h2></div>
      <span class="recommendation-confidence">${labelize(winner.fit.confidence)} confidence</span>
    </div>
    <div class="recommendation-main" style="--recommendation-color:${winner.accent}">
      <div class="recommendation-identity">
        ${logoMarkup(winner, "profile")}
        <div><span>${escapeHtml(winner.company)}</span><h3>${escapeHtml(winner.name)}</h3><p>${escapeHtml(winner.description)}</p></div>
      </div>
      <div class="recommendation-score" style="--fit-score:${winner.match * 3.6}deg"><strong>${winner.match}</strong><span>% fit</span></div>
    </div>
    <section class="recommendation-tailored-summary" style="--recommendation-color:${winner.accent}">
      <span>Why this is your best fit</span>
      <div class="recommendation-tailored-copy">
        <p><strong>${escapeHtml(winner.name)}</strong> ${escapeHtml(explanation.lead)}</p>
        <p>${escapeHtml(explanation.operating)}</p>
      </div>
    </section>
    <div class="recommendation-detail-grid">
      <section class="recommendation-reasons">
        <span>Why it leads</span>
        <ul>${winner.fit.reasons.slice(0, 4).map((reason) => `<li>${escapeHtml(reason)}</li>`).join("")}</ul>
        <p class="recommendation-caution"><strong>Constraint</strong>${escapeHtml(caution)}</p>
      </section>
      <section class="fit-breakdown" aria-label="Recommendation score breakdown">
        <span>Fit breakdown</span>
        ${breakdownRow("Agent mission", winner.fit.breakdown.mission)}
        ${breakdownRow("Workflow", winner.fit.breakdown.workflows)}
        ${breakdownRow("Builder", winner.fit.breakdown.builder)}
        ${breakdownRow("Deployment", winner.fit.breakdown.deployment)}
        ${breakdownRow("Budget", winner.fit.breakdown.budget)}
      </section>
    </div>
    <div class="recommendation-actions">
      <div class="recommendation-brief-line"><span>Current brief</span><strong>${escapeHtml(labels.mission)} / ${escapeHtml(labels.deployment)} / ${escapeHtml(labels.budget)} / ${escapeHtml(labels.scale)}</strong></div>
      <div><button class="secondary-action pressable" type="button" data-action="profile" data-platform-id="${winner.id}">Open profile</button><button class="primary-action pressable" type="button" data-action="compare" data-platform-id="${winner.id}">${state.selected.has(winner.id) ? "Queued" : "Add to compare"}</button></div>
    </div>
    <div class="recommendation-alternatives">
      <span>Closest alternatives</span>
      <div>${alternatives.map((platformItem, index) => `<button type="button" data-action="profile" data-platform-id="${platformItem.id}"><b>${index + 2}</b>${logoMarkup(platformItem, "mini")}<span><strong>${escapeHtml(platformItem.name)}</strong><small>${escapeHtml(platformItem.fit.reasons[0])}</small></span><em>${platformItem.match}%</em></button>`).join("")}</div>
    </div>`;
  bindLogoFallbacks(els.recommendationSpotlight);
}

function applyAgentBrief() {
  state.brief = readBriefForm();
  state.sort = "fit";
  state.visibleCount = 12;
  state.filters.category = "all";
  els.sort.value = "fit";
  els.categoryTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.category === "all"));
  localStorage.setItem("agentfinder-fit-brief", JSON.stringify(state.brief));
  updateBriefPreview();
  renderRecommendation();
  renderPlatforms();
  showToast("Platform shortlist recalculated");
  els.recommendationSpotlight.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetAgentBrief() {
  state.brief = AgentFinderFitEngine.cloneDefaultBrief();
  syncBriefForm(state.brief);
  applyAgentBrief();
}

function renderPlatforms() {
  const ranked = getRankedPlatforms();
  const visible = ranked.slice(0, state.visibleCount);
  els.resultCount.textContent = ranked.length;

  if (!ranked.length) {
    els.platformGrid.innerHTML = `
      <div class="empty-state">
        <h3>No platforms match this brief</h3>
        <p>Clear the search or platform category to reopen the ranked shortlist.</p>
        <button class="quiet-command pressable" type="button" data-action="reset">Clear browse filters</button>
      </div>`;
    els.loadMore.hidden = true;
    return;
  }

  els.platformGrid.innerHTML = visible.map((platformItem, index) => `
    <article class="agent-card platform-card" data-platform-id="${platformItem.id}" style="--agent-color:${platformItem.accent}">
      <div class="agent-topline">
        <div class="agent-identity">
          ${logoMarkup(platformItem)}
          <span class="agent-rank">${String(index + 1).padStart(2, "0")}</span>
        </div>
        <span class="tag ${index === 0 ? "best-fit-tag" : ""}">${index === 0 ? "Best fit" : labelize(platformItem.category)}</span>
      </div>
      <h3>${escapeHtml(platformItem.name)}</h3>
      <p class="agent-company">${escapeHtml(platformItem.company)} / ${labelize(platformItem.deployment)} / ${labelize(platformItem.builder)}</p>
      <p class="agent-note">${escapeHtml(platformItem.description)}</p>
      <div class="tag-row specialty-row">
        ${platformItem.specialties.slice(0, 3).map((item) => `<span class="tag">${labelize(item)}</span>`).join("")}
      </div>
      <div class="card-fit-signals">
        <span>Why it fits</span>
        <p>${platformItem.fit.reasons.slice(0, 2).map(escapeHtml).join(" / ")}</p>
      </div>
      ${platformItem.fit.cautions.length ? `<p class="card-fit-caveat"><span>Watch</span>${escapeHtml(platformItem.fit.cautions[0])}</p>` : ""}
      <div class="platform-products">
        <span>Products</span>
        <p>${platformItem.products.slice(0, 3).map(escapeHtml).join(" / ")}</p>
      </div>
      <div class="notable-agents">
        <span>Notable agents + templates</span>
        <div>${platformItem.notableAgents.slice(0, 3).map((item) => `<b>${escapeHtml(item)}</b>`).join("")}</div>
      </div>
      <div class="platform-pricing"><span>${labelize(platformItem.priceTier)}</span><strong>${escapeHtml(platformItem.pricing)}</strong></div>
      <div class="source-row">${evidencePills(platformItem)}</div>
      <div class="agent-footer">
        <div class="match-score" title="Compatibility with the configured agent brief"><strong>${platformItem.match}</strong><span>% fit</span></div>
        <div class="card-actions">
          <button class="card-action" type="button" data-action="profile" data-platform-id="${platformItem.id}">Profile</button>
          <button class="card-action ${state.selected.has(platformItem.id) ? "selected" : ""}" type="button" data-action="compare" data-platform-id="${platformItem.id}">${state.selected.has(platformItem.id) ? "Queued" : "Compare"}</button>
        </div>
      </div>
    </article>`).join("");

  els.loadMore.hidden = visible.length >= ranked.length;
  bindLogoFallbacks(els.platformGrid);
  attachCardMotion();
}

function bounded(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function sourceLink(label, href, detail) {
  if (!href) return "";
  return `<div class="profile-source"><span><strong>${escapeHtml(label)}</strong><small>${escapeHtml(detail)}</small></span><a href="${href}" target="_blank" rel="noreferrer">Open</a></div>`;
}

function openPlatformProfile(platformId) {
  const platformItem = platformById.get(platformId);
  if (!platformItem) return;
  const fit = platformFit(platformItem);
  els.platformDialogContent.innerHTML = `
    <div class="profile-header">
      ${logoMarkup(platformItem, "profile")}
      <div><h2>${escapeHtml(platformItem.name)}</h2><p>${escapeHtml(platformItem.company)} / Checked ${escapeHtml(platformItem.lastChecked)}</p></div>
      <div class="profile-match"><strong>${fit.score}</strong><span>% fit</span></div>
    </div>
    <p class="profile-summary">${escapeHtml(platformItem.description)}</p>
    <div class="profile-grid profile-grid-four">
      <div><span>Platform type</span><strong>${labelize(platformItem.category)}</strong></div>
      <div><span>Builder</span><strong>${labelize(platformItem.builder)}</strong></div>
      <div><span>Deployment</span><strong>${labelize(platformItem.deployment)}</strong></div>
      <div><span>Pricing model</span><strong>${labelize(platformItem.priceTier)}</strong></div>
    </div>
    <div class="profile-columns">
      <section class="profile-list"><h3>Products</h3><div>${platformItem.products.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div></section>
      <section class="profile-list"><h3>Notable agents + templates</h3><div>${platformItem.notableAgents.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div></section>
    </div>
    <section class="profile-pricing"><span>Pricing snapshot</span><strong>${escapeHtml(platformItem.pricing)}</strong><small>Verify current terms before purchasing.</small></section>
    <div class="profile-specialties">${platformItem.specialties.map((item) => `<span class="tag">${labelize(item)}</span>`).join("")}</div>
    <div class="profile-fit"><span>Why it fits this brief</span><p>${fit.reasons.map(escapeHtml).join(" / ")}</p>${fit.cautions.length ? `<small>Watch: ${escapeHtml(fit.cautions[0])}</small>` : ""}</div>
    <section class="profile-sources">
      <h3>Primary sources</h3>
      ${sourceLink("Official product", platformItem.officialUrl, platformItem.domain)}
      ${sourceLink("Documentation", platformItem.docsUrl, "Build and operations reference")}
      ${sourceLink("Pricing", platformItem.pricingUrl, platformItem.pricing)}
    </section>
    <div class="profile-actions">
      <a class="secondary-action pressable" href="${platformItem.officialUrl}" target="_blank" rel="noreferrer">Visit platform</a>
      <button class="primary-action pressable" type="button" data-action="dialog-compare" data-platform-id="${platformItem.id}">${state.selected.has(platformItem.id) ? "Remove from compare" : "Add to compare"}</button>
    </div>`;
  bindLogoFallbacks(els.platformDialogContent);
  els.platformDialog.showModal();
}

function renderCompareTray() {
  const selectedPlatforms = PLATFORM_DATA.filter((platformItem) => state.selected.has(platformItem.id));
  els.compareTray.classList.toggle("open", selectedPlatforms.length > 0);
  els.compareTray.setAttribute("aria-hidden", selectedPlatforms.length ? "false" : "true");
  els.compareCount.textContent = `${selectedPlatforms.length} of 4 selected`;
  els.compareList.innerHTML = selectedPlatforms.map((platformItem) => `
    <button class="compare-item" type="button" data-platform-id="${platformItem.id}">
      ${logoMarkup(platformItem, "mini")}
      <span><strong>${escapeHtml(platformItem.name)}</strong><small>${labelize(platformItem.builder)} / ${labelize(platformItem.deployment)}</small></span>
      <span class="compare-score">${scorePlatform(platformItem)}</span>
    </button>`).join("");
  bindLogoFallbacks(els.compareList);
}

function toggleCompare(platformId) {
  if (state.selected.has(platformId)) {
    state.selected.delete(platformId);
    showToast("Removed from comparison");
  } else if (state.selected.size >= 4) {
    showToast("Comparison is limited to four platforms");
    return;
  } else {
    state.selected.add(platformId);
    showToast("Added to comparison");
  }
  renderPlatforms();
  renderRecommendation();
  renderCompareTray();
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add("show");
  toastTimer = window.setTimeout(() => els.toast.classList.remove("show"), 1900);
}

function applyTheme(theme, announce = false) {
  state.theme = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = state.theme;
  localStorage.setItem("agentfinder-theme", state.theme);
  els.themeColor.setAttribute("content", state.theme === "light" ? "#f4f7fc" : "#070810");

  els.themeButtons.forEach((button) => {
    const nextTheme = state.theme === "dark" ? "light" : "dark";
    const compact = button.classList.contains("compact-theme");
    button.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
    button.setAttribute("aria-pressed", String(state.theme === "light"));
    button.querySelector(".theme-toggle-text").textContent = compact ? labelize(nextTheme) : `${labelize(nextTheme)} mode`;
  });

  syncMarketGlobeTheme();

  if (announce) showToast(`${labelize(state.theme)} mode enabled`);
}

function applyFilters() {
  state.filters.search = els.platformSearch.value;
  state.sort = els.sort.value;
  state.visibleCount = 12;
  renderPlatforms();
}

function resetFilters() {
  els.platformSearch.value = "";
  els.globalSearch.value = "";
  els.sort.value = "fit";
  state.filters.category = "all";
  els.categoryTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.category === "all"));
  applyFilters();
  showToast("Browse filters cleared");
}

function attachCardMotion() {
  if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
  els.platformGrid.querySelectorAll(".agent-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      card.style.setProperty("--rx", `${(0.5 - y) * 4}deg`);
      card.style.setProperty("--ry", `${(x - 0.5) * 5}deg`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
}

function setupRevealObserver() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));
}

function setupWorkspaceUI() {
  const workspaceIds = new Set(els.workspaceViews.map((view) => view.dataset.workspace));
  const workspaceTitles = {
    dashboard: "AgentFinder - Agentic Platform Intelligence",
    "market-watch": "Market Watch - AgentFinder",
    compare: "Platform Finder - AgentFinder"
  };
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    els.railProgress.style.width = `${bounded(progress * 100, 0, 100)}%`;
  };

  const activateWorkspace = (options = {}) => {
    const requested = window.location.hash.replace(/^#/, "");
    const workspaceId = workspaceIds.has(requested) ? requested : "dashboard";
    els.workspaceViews.forEach((view) => {
      const active = view.dataset.workspace === workspaceId;
      view.hidden = !active;
      view.classList.toggle("is-active", active);
    });
    els.railLinks.forEach((link) => {
      const active = link.dataset.section === workspaceId;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.body.dataset.workspace = workspaceId;
    document.title = workspaceTitles[workspaceId];
    if (options.scroll !== false) window.scrollTo({ top: 0, behavior: "auto" });
    window.requestAnimationFrame(() => {
      if (!marketGlobe) return;
      if (workspaceId === "market-watch" && state.market.view === "globe") {
        resizeMarketGlobe();
        marketGlobe.resumeAnimation();
      } else {
        marketGlobe.pauseAnimation();
      }
    });
    updateProgress();
  };

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("hashchange", () => activateWorkspace());
  activateWorkspace({ scroll: false });
}

function setupHeroVideo() {
  if (!els.heroVideo) return;
  const revealVideo = () => window.requestAnimationFrame(() => els.heroVideo.classList.add("is-ready"));
  if (els.heroVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) revealVideo();
  else els.heroVideo.addEventListener("loadeddata", revealVideo, { once: true });
}

function setupDestinationCardMotion() {
  if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
  els.destinationCards.forEach((card) => {
    let frame;
    let pointerX = 0;
    let pointerY = 0;
    const update = () => {
      frame = undefined;
      const rect = card.getBoundingClientRect();
      const x = bounded((pointerX - rect.left) / rect.width, 0, 1);
      const y = bounded((pointerY - rect.top) / rect.height, 0, 1);
      card.style.setProperty("--card-mx", `${x * 100}%`);
      card.style.setProperty("--card-my", `${y * 100}%`);
      card.style.setProperty("--card-rx", `${(0.5 - y) * 3.5}deg`);
      card.style.setProperty("--card-ry", `${(x - 0.5) * 4.5}deg`);
      card.style.setProperty("--card-media-x", `${(x - 0.5) * -7}px`);
      card.style.setProperty("--card-media-y", `${(y - 0.5) * -5}px`);
    };
    card.addEventListener("pointermove", (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(update);
    }, { passive: true });
    card.addEventListener("pointerleave", () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = undefined;
      card.style.setProperty("--card-rx", "0deg");
      card.style.setProperty("--card-ry", "0deg");
      card.style.setProperty("--card-media-x", "0px");
      card.style.setProperty("--card-media-y", "0px");
    });
  });
}

function setupPointerEffects() {
  if (!window.matchMedia("(pointer: fine)").matches) return;
  window.addEventListener("pointermove", (event) => {
    els.cursorLight.style.setProperty("--cursor-x", `${event.clientX}px`);
    els.cursorLight.style.setProperty("--cursor-y", `${event.clientY}px`);
  }, { passive: true });

  els.heroPanel.addEventListener("pointermove", (event) => {
    const rect = els.heroPanel.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    els.heroPanel.style.setProperty("--hero-x", `${x * -7}px`);
    els.heroPanel.style.setProperty("--hero-y", `${y * -5}px`);
  });
  els.heroPanel.addEventListener("pointerleave", () => {
    els.heroPanel.style.setProperty("--hero-x", "0px");
    els.heroPanel.style.setProperty("--hero-y", "0px");
  });
}

function setupWatchAgentMotion() {
  if (!els.watchAgentCore) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  let motionFrame;
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;

  const updateGaze = () => {
    const rect = els.watchAgentCore.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = bounded((pointerX - centerX) / Math.max(window.innerWidth * 0.32, 1), -1, 1);
    const deltaY = bounded((pointerY - centerY) / Math.max(window.innerHeight * 0.32, 1), -1, 1);
    els.watchAgentCore.style.setProperty("--look-x", `${deltaX * 4}px`);
    els.watchAgentCore.style.setProperty("--look-y", `${deltaY * 3}px`);
    els.watchAgentCore.style.setProperty("--widget-x", `${deltaX * 5}px`);
    els.watchAgentCore.style.setProperty("--widget-y", `${deltaY * 3}px`);
    els.watchAgentCore.style.setProperty("--widget-ry", `${deltaX * 3.2}deg`);
    els.watchAgentCore.style.setProperty("--widget-rx", `${deltaY * -2.2}deg`);
    motionFrame = null;
  };

  if (finePointer && !reducedMotion) {
    window.addEventListener("pointermove", (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!motionFrame) motionFrame = window.requestAnimationFrame(updateGaze);
    }, { passive: true });
  }

  if (!reducedMotion) {
    const scheduleBlink = () => {
      const delay = 1600 + Math.random() * 2200;
      window.setTimeout(() => {
        els.watchAgentCore.classList.add("is-blinking");
        window.setTimeout(() => els.watchAgentCore.classList.remove("is-blinking"), 145);
        scheduleBlink();
      }, delay);
    };
    scheduleBlink();
  }
}

function bindEvents() {
  els.platformSearch.addEventListener("input", () => {
    els.globalSearch.value = els.platformSearch.value;
    applyFilters();
  });
  els.globalSearch.addEventListener("input", () => {
    els.platformSearch.value = els.globalSearch.value;
    applyFilters();
    if (els.globalSearch.value.trim() && document.body.dataset.workspace !== "compare") window.location.hash = "compare";
  });
  els.sort.addEventListener("change", applyFilters);
  els.resetFilters.addEventListener("click", resetFilters);
  els.agentBriefForm.addEventListener("input", updateBriefPreview);
  els.agentBriefForm.addEventListener("change", updateBriefPreview);
  els.agentBriefForm.addEventListener("submit", (event) => {
    event.preventDefault();
    applyAgentBrief();
  });
  els.resetBrief.addEventListener("click", resetAgentBrief);
  els.copyBrief.addEventListener("click", copyBrief);
  els.refreshMarket.addEventListener("click", () => loadMarketWatch({ announce: true }));
  els.marketSignalSearch.addEventListener("input", () => {
    state.market.search = els.marketSignalSearch.value;
    els.clearMarketSearch.hidden = !state.market.search.trim();
    window.clearTimeout(marketSearchTimer);
    marketSearchTimer = window.setTimeout(renderMarketWatch, 140);
  });
  els.marketSignalSearch.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !state.market.search) return;
    event.preventDefault();
    els.marketSignalSearch.value = "";
    state.market.search = "";
    window.clearTimeout(marketSearchTimer);
    renderMarketWatch();
  });
  els.clearMarketSearch.addEventListener("click", () => {
    els.marketSignalSearch.value = "";
    state.market.search = "";
    window.clearTimeout(marketSearchTimer);
    renderMarketWatch();
    els.marketSignalSearch.focus();
  });
  els.marketFilters.forEach((button) => {
    button.addEventListener("click", () => {
      state.market.category = button.dataset.marketCategory;
      renderMarketWatch();
    });
  });
  els.marketViewButtons.forEach((button) => {
    button.addEventListener("click", () => setMarketView(button.dataset.marketView));
  });
  els.marketRegion.addEventListener("change", () => focusMarketRegion(els.marketRegion.value));
  els.globeControls.forEach((button) => {
    button.addEventListener("click", () => {
      if (!marketGlobe) return;
      const action = button.dataset.globeAction;
      if (action === "reset") {
        els.marketRegion.value = "global";
        focusMarketRegion("global");
        return;
      }
      const current = marketGlobe.pointOfView();
      const altitude = action === "zoom-in"
        ? Math.max(0.72, current.altitude * 0.76)
        : Math.min(4, current.altitude * 1.28);
      marketGlobe.pointOfView({ lat: current.lat, lng: current.lng, altitude }, 420);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !/input|select|textarea/i.test(document.activeElement.tagName)) {
      event.preventDefault();
      els.globalSearch.focus();
    }
    if (event.key === "Escape" && els.sideRail.classList.contains("open")) {
      els.sideRail.classList.remove("open");
      els.mobileMenuButton.setAttribute("aria-expanded", "false");
    }
  });

  els.categoryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.filters.category = tab.dataset.category;
      state.visibleCount = 12;
      els.categoryTabs.forEach((item) => item.classList.toggle("active", item === tab));
      renderPlatforms();
    });
  });

  els.platformGrid.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]");
    if (!action) return;
    if (action.dataset.action === "profile") openPlatformProfile(action.dataset.platformId);
    if (action.dataset.action === "compare") toggleCompare(action.dataset.platformId);
    if (action.dataset.action === "reset") resetFilters();
  });

  els.recommendationSpotlight.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]");
    if (!action) return;
    if (action.dataset.action === "profile") openPlatformProfile(action.dataset.platformId);
    if (action.dataset.action === "compare") toggleCompare(action.dataset.platformId);
  });

  els.loadMore.addEventListener("click", () => {
    state.visibleCount += 12;
    renderPlatforms();
  });

  els.compareList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-platform-id]");
    if (button) openPlatformProfile(button.dataset.platformId);
  });

  els.closeTray.addEventListener("click", () => {
    state.selected.clear();
    renderPlatforms();
    renderRecommendation();
    renderCompareTray();
    showToast("Comparison queue cleared");
  });

  els.closePlatformDialog.addEventListener("click", () => els.platformDialog.close());
  els.platformDialog.addEventListener("click", (event) => {
    if (event.target === els.platformDialog) els.platformDialog.close();
  });
  els.platformDialogContent.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action='dialog-compare']");
    if (!button) return;
    toggleCompare(button.dataset.platformId);
    button.textContent = state.selected.has(button.dataset.platformId) ? "Remove from compare" : "Add to compare";
  });

  els.themeButtons.forEach((button) => {
    button.addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark", true));
  });

  els.mobileMenuButton.addEventListener("click", () => {
    const open = els.sideRail.classList.toggle("open");
    els.mobileMenuButton.setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll(".rail-link").forEach((link) => {
    link.addEventListener("click", () => {
      els.sideRail.classList.remove("open");
      els.mobileMenuButton.setAttribute("aria-expanded", "false");
    });
  });

  window.addEventListener("resize", () => {
    window.clearTimeout(marketResizeTimer);
    marketResizeTimer = window.setTimeout(() => {
      renderMarketWatch();
      resizeMarketGlobe();
    }, 160);
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    const refreshedAt = new Date(state.market.agent?.refreshedAt || 0).getTime();
    if (marketGlobe) {
      if (document.hidden || document.body.dataset.workspace !== "market-watch" || state.market.view !== "globe") marketGlobe.pauseAnimation();
      else marketGlobe.resumeAnimation();
    }
    if (!document.hidden && Date.now() - refreshedAt > 5 * 60000) loadMarketWatch();
  });
}

function init() {
  applyTheme(state.theme);
  renderMetrics();
  if (!useCachedMarketWatch()) useMarketSeed();
  syncBriefForm(state.brief);
  updateBriefPreview();
  renderRecommendation();
  renderPlatforms();
  renderCompareTray();
  bindEvents();
  setupRevealObserver();
  setupWorkspaceUI();
  setupHeroVideo();
  setupDestinationCardMotion();
  setupPointerEffects();
  setupWatchAgentMotion();
  setupMarketGlobe();
  loadMarketWatch();
  marketPollTimer = window.setInterval(loadMarketWatch, 5 * 60000);
}

init();
