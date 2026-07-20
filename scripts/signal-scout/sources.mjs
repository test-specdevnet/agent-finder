const ENGLISH_TERMS = '"AI agent" OR "AI agents" OR "agentic AI" OR "agent platform" OR "autonomous agent"';
const PLATFORM_TERMS = '"OpenAI" OR "Agentforce" OR "AgentCore" OR "Copilot Studio" OR "LangChain" OR "CrewAI" OR "n8n"';

// Country editions give every discovery a conservative geographic fallback.
const SEARCH_LOCALES = [
  ["United States", "en-US", "US:en", ENGLISH_TERMS],
  ["Canada", "en-CA", "CA:en", ENGLISH_TERMS],
  ["United Kingdom", "en-GB", "GB:en", ENGLISH_TERMS],
  ["Ireland", "en-IE", "IE:en", ENGLISH_TERMS],
  ["France", "fr", "FR:fr", '"agent IA" OR "agents IA" OR "IA agentique" OR "AI agent"'],
  ["Germany", "de", "DE:de", '"KI-Agent" OR "KI-Agenten" OR "agentische KI" OR "AI agent"'],
  ["Spain", "es", "ES:es", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Portugal", "pt-PT", "PT:pt-150", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Italy", "it", "IT:it", '"agente IA" OR "agenti IA" OR "IA agentica" OR "AI agent"'],
  ["Belgium", "nl", "BE:nl", ENGLISH_TERMS],
  ["Netherlands", "nl", "NL:nl", '"AI-agent" OR "AI-agenten" OR "agentische AI" OR "AI agent"'],
  ["Switzerland", "de", "CH:de", '"KI-Agent" OR "KI-Agenten" OR "agentische KI" OR "AI agent"'],
  ["Austria", "de", "AT:de", '"KI-Agent" OR "KI-Agenten" OR "agentische KI" OR "AI agent"'],
  ["Denmark", "da", "DK:da", ENGLISH_TERMS],
  ["Norway", "no", "NO:no", ENGLISH_TERMS],
  ["Sweden", "sv", "SE:sv", ENGLISH_TERMS],
  ["Finland", "fi", "FI:fi", ENGLISH_TERMS],
  ["Estonia", "et", "EE:et", ENGLISH_TERMS],
  ["Poland", "pl", "PL:pl", '"agent AI" OR "agenci AI" OR "agentowa AI" OR "AI agent"'],
  ["Czechia", "cs", "CZ:cs", ENGLISH_TERMS],
  ["Romania", "ro", "RO:ro", ENGLISH_TERMS],
  ["Greece", "el", "GR:el", ENGLISH_TERMS],
  ["Ukraine", "uk", "UA:uk", ENGLISH_TERMS],
  ["Turkey", "tr", "TR:tr", '"yapay zeka ajani" OR "otonom ajan" OR "agentic AI" OR "AI agent"'],
  ["India", "en-IN", "IN:en", ENGLISH_TERMS],
  ["Singapore", "en-SG", "SG:en", ENGLISH_TERMS],
  ["Japan", "ja", "JP:ja", '"AIエージェント" OR "自律型AI" OR "エージェントAI" OR "AI agent"'],
  ["South Korea", "ko", "KR:ko", '"AI 에이전트" OR "에이전틱 AI" OR "자율 에이전트" OR "AI agent"'],
  ["China", "zh-CN", "CN:zh-Hans", '"AI智能体" OR "人工智能代理" OR "自主智能体" OR "AI agent"'],
  ["Hong Kong", "zh-HK", "HK:zh-Hant", '"AI智能體" OR "人工智能代理" OR "自主智能體" OR "AI agent"'],
  ["Taiwan", "zh-TW", "TW:zh-Hant", '"AI代理" OR "AI智能體" OR "自主代理" OR "AI agent"'],
  ["Australia", "en-AU", "AU:en", ENGLISH_TERMS],
  ["New Zealand", "en-NZ", "NZ:en", ENGLISH_TERMS],
  ["Indonesia", "id", "ID:id", '"agen AI" OR "agen kecerdasan buatan" OR "agentic AI" OR "AI agent"'],
  ["Malaysia", "en-MY", "MY:en", ENGLISH_TERMS],
  ["Thailand", "th", "TH:th", '"AI agent" OR "agentic AI" OR "ตัวแทน AI"'],
  ["Vietnam", "vi", "VN:vi", '"tac nhan AI" OR "AI agent" OR "agentic AI"'],
  ["Philippines", "en-PH", "PH:en", ENGLISH_TERMS],
  ["Pakistan", "en-PK", "PK:en", ENGLISH_TERMS],
  ["Bangladesh", "en-BD", "BD:en", ENGLISH_TERMS],
  ["Sri Lanka", "en-LK", "LK:en", ENGLISH_TERMS],
  ["Brazil", "pt-BR", "BR:pt-419", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Mexico", "es-419", "MX:es-419", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Argentina", "es-419", "AR:es-419", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Chile", "es-419", "CL:es-419", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Colombia", "es-419", "CO:es-419", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Peru", "es-419", "PE:es-419", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Uruguay", "es-419", "UY:es-419", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Costa Rica", "es-419", "CR:es-419", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Ecuador", "es-419", "EC:es-419", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Panama", "es-419", "PA:es-419", '"agente de IA" OR "agentes de IA" OR "IA agentica" OR "AI agent"'],
  ["Nigeria", "en-NG", "NG:en", ENGLISH_TERMS],
  ["South Africa", "en-ZA", "ZA:en", ENGLISH_TERMS],
  ["Kenya", "en-KE", "KE:en", ENGLISH_TERMS],
  ["Ghana", "en-GH", "GH:en", ENGLISH_TERMS],
  ["Rwanda", "en-RW", "RW:en", ENGLISH_TERMS],
  ["Egypt", "ar", "EG:ar", '"وكيل ذكاء اصطناعي" OR "وكلاء الذكاء الاصطناعي" OR "ذكاء اصطناعي وكيلي" OR "AI agent"'],
  ["Morocco", "fr", "MA:fr", '"agent IA" OR "agents IA" OR "IA agentique" OR "AI agent"'],
  ["Israel", "he", "IL:he", ENGLISH_TERMS],
  ["Jordan", "ar", "JO:ar", '"وكيل ذكاء اصطناعي" OR "وكلاء الذكاء الاصطناعي" OR "AI agent"'],
  ["Saudi Arabia", "ar", "SA:ar", '"وكيل ذكاء اصطناعي" OR "وكلاء الذكاء الاصطناعي" OR "ذكاء اصطناعي وكيلي" OR "AI agent"'],
  ["United Arab Emirates", "en-AE", "AE:en", ENGLISH_TERMS],
  ["Qatar", "ar", "QA:ar", '"وكيل ذكاء اصطناعي" OR "وكلاء الذكاء الاصطناعي" OR "AI agent"'],
  ["Bahrain", "ar", "BH:ar", '"وكيل ذكاء اصطناعي" OR "وكلاء الذكاء الاصطناعي" OR "AI agent"']
];

function regionalSearchSources(geoResolver) {
  return SEARCH_LOCALES.flatMap(([country, language, edition, terms]) => {
    const countryCode = edition.split(":")[0];
    const geo = geoResolver(country);
    const location = geo ? { ...geo, role: "Regional search", confidence: "search locale" } : null;
    const queries = [
      { suffix: "Agent market", query: `(${terms}) when:3d` },
      { suffix: "Platform movement", query: `(${PLATFORM_TERMS}) (${terms}) when:3d` }
    ];
    return queries.map(({ suffix, query }) => {
      const params = new URLSearchParams({ q: query, hl: language, gl: countryCode, ceid: edition });
      return {
        id: `regional-${countryCode.toLowerCase()}-${suffix === "Agent market" ? "agents" : "platforms"}`,
        name: `${country} ${suffix}`,
        url: `https://news.google.com/rss/search?${params}`,
        kind: "feed",
        weight: 7,
        maxItems: 24,
        timeoutMs: 12000,
        language,
        geo: location,
        schedule: "sharded"
      };
    });
  });
}

function researchSources(now = Date.now()) {
  const fromDate = new Date(now - 4 * 24 * 36e5).toISOString().slice(0, 10);
  const openAlexParams = new URLSearchParams({
    search: '"agentic AI" "AI agents" agent platform',
    filter: `from_publication_date:${fromDate}`,
    sort: "publication_date:desc",
    "per-page": "100"
  });
  const crossrefParams = new URLSearchParams({
    "query.title": "agentic AI agent platform autonomous agents",
    filter: `from-index-date:${fromDate}`,
    rows: "100",
    sort: "indexed",
    order: "desc"
  });
  const arxivParams = new URLSearchParams({
    search_query: 'all:"agentic AI" OR all:"AI agent" OR all:"multi-agent system"',
    start: "0",
    max_results: "100",
    sortBy: "submittedDate",
    sortOrder: "descending"
  });
  return [
    { id: "global-gdelt", name: "GDELT Global News Index", kind: "gdelt", weight: 7, timeoutMs: 25000, schedule: "always" },
    { id: "research-openalex", name: "OpenAlex Agent Research", kind: "openalex", weight: 8, language: "en", url: `https://api.openalex.org/works?${openAlexParams}`, timeoutMs: 20000, schedule: "always" },
    { id: "research-crossref", name: "Crossref Agent Research", kind: "crossref", weight: 7, language: "en", url: `https://api.crossref.org/works?${crossrefParams}`, timeoutMs: 20000, schedule: "always" },
    { id: "research-arxiv", name: "arXiv Agent Research", kind: "feed", weight: 8, language: "en", url: `https://export.arxiv.org/api/query?${arxivParams}`, maxItems: 40, timeoutMs: 25000, schedule: "always", geo: null }
  ];
}

function canonicalSourceUrl(source) {
  return String(source.url || source.id || source.name);
}

export function buildFanoutSources({ baseSources = [], geoResolver, now = Date.now() }) {
  const direct = baseSources.map((source, index) => ({
    ...source,
    id: source.id || `direct-${index}-${source.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    kind: source.kind || "feed",
    schedule: "always"
  }));
  const all = direct.concat(regionalSearchSources(geoResolver), researchSources(now));
  const seen = new Set();
  return all.filter((source) => {
    const key = canonicalSourceUrl(source);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export { SEARCH_LOCALES };
