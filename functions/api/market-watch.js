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
  { name: "AI in Arabia", url: "https://aiinarabia.com/rss.xml", weight: 8, geo: { label: "Middle East and North Africa", lat: 25.205, lng: 45.271, region: "middle-east-africa", role: "Regional publisher", confidence: "source", spread: 9 } },
  { name: "LatamList", url: "https://latamlist.com/feed/", weight: 8, geo: { label: "Latin America", lat: -15, lng: -60, region: "latin-america", role: "Regional publisher", confidence: "source", spread: 8 } },
  { name: "LatamList Agent Search", url: "https://latamlist.com/?s=AI+agent&feed=rss2", weight: 8, geo: { label: "Latin America", lat: -15, lng: -60, region: "latin-america", role: "Regional publisher", confidence: "source", spread: 8 } },
  { name: "Nearshore Americas", url: "https://nearshoreamericas.com/feed/", weight: 8, geo: { label: "Latin America", lat: -15, lng: -60, region: "latin-america", role: "Regional publisher", confidence: "source", spread: 8 } },
  { name: "Nearshore Americas Agentic Search", url: "https://nearshoreamericas.com/?s=agentic&feed=rss2", weight: 8, geo: { label: "Latin America", lat: -15, lng: -60, region: "latin-america", role: "Regional publisher", confidence: "source", spread: 8 } },
  { name: "Rest of World", url: "https://restofworld.org/feed/latest/", weight: 7 }
];

const CURATED_REGIONAL_SOURCES = [
  {
    name: "Latin America Market Watch",
    kind: "curated",
    items: [
      {
        title: "Agents, robots, and us: How AI reshapes work and skills in Latin America",
        description: "McKinsey finds AI agents account for most of Latin America's automation potential and examines adoption across 15 regional economies.",
        url: "https://www.mckinsey.com/mgi/our-research/agents-robots-and-us-how-ai-reshapes-work-and-skills-in-latin-america",
        source: "McKinsey Global Institute",
        publishedAt: "2026-07-09T12:00:00Z",
        sourceWeight: 9,
        geo: { label: "Latin America", lat: -15, lng: -60, region: "latin-america", role: "Affected market", confidence: "source", spread: 8 }
      },
      {
        title: "AI agents: Brazil accelerates but still cannot measure returns",
        description: "Brazilian market analysis reports four in ten companies already invest in AI agents while ROI measurement remains a major deployment gap.",
        url: "https://tiinside.com.br/en/10/07/2026/agentes-de-ia-o-brasil-acelera-mas-ainda-nao-sabe-medir-o-retorno/",
        source: "TI Inside",
        publishedAt: "2026-07-10T12:00:00-03:00",
        sourceWeight: 8,
        geo: { label: "Sao Paulo, Brazil", lat: -23.551, lng: -46.633, region: "latin-america", role: "Source market", confidence: "source", spread: 3 }
      },
      {
        title: "Brazil commissions regulatory studies on AI agents and personal data",
        description: "Brazil's ANPD and UNDP opened a study covering AI-agent typologies, security risks, governance, transparency, impact assessment, and accountability.",
        url: "https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-e-pnud-selecionam-consultores-para-realizacao-de-estudos-sobre-ia-protecao-de-dados-e-publicidade-digital-voltada-a-criancas-e-adolescentes",
        source: "Brazil National Data Protection Authority",
        publishedAt: "2026-07-07T14:49:00-03:00",
        sourceWeight: 9,
        geo: { label: "Brasilia, Brazil", lat: -15.794, lng: -47.882, region: "latin-america", role: "Policy market", confidence: "source", spread: 2 }
      }
    ]
  },
  {
    name: "Global News Snapshot",
    kind: "curated",
    items: [
      { title: "Agoda Marks 11th Tech Camp Day with Agentic AI Focus", description: "Estonian coverage of Agoda's agentic AI developer program.", url: "https://balticbusinessnews.com/agoda-marks-11th-tech-camp-day-with-agentic-ai-focus/", source: "Baltic Business News", publishedAt: "2026-07-18T14:45:00Z", sourceWeight: 6, geo: { label: "Estonia", lat: 58.6, lng: 25.01, region: "europe", role: "Source country", confidence: "news index", spread: 2 } },
      { title: "GitLab 19.2 expands AI code governance and agent controls", description: "German coverage examines GitLab's controls for AI-generated code and software agents.", url: "https://www.drweb.de/gitlab-19-2-ki-code-governance-agenten/", source: "Dr. Web", publishedAt: "2026-07-17T19:00:00Z", sourceWeight: 6, geo: { label: "Germany", lat: 51.17, lng: 10.45, region: "europe", role: "Source country", confidence: "news index", spread: 4 } },
      { title: "TCG CREST launches MSc in Frontier Intelligence and Autonomous Agents", description: "Indian coverage tracks a new degree focused on autonomous agents and frontier AI.", url: "http://www.calcuttanews.net/news/279195743/tcg-crest-launches-one-year-msc-in-frontier-intelligence-and-autonomous-agents-to-prepare-future-ai-leaders", source: "Calcutta News", publishedAt: "2026-07-18T16:15:00Z", sourceWeight: 6, geo: { label: "India", lat: 20.59, lng: 78.96, region: "asia-pacific", role: "Source country", confidence: "news index", spread: 9 } },
      { title: "Huawei maps out the AI Agentverse at MWC 2026", description: "Asia-Pacific coverage follows Huawei's agent ecosystem strategy and telecom deployment roadmap.", url: "https://developingtelecoms.com/telecom-business/vendor-news/19958-huawei-maps-out-the-ai-agentverse-at-mwc-2026.html", source: "Developing Telecoms", publishedAt: "2026-07-18T11:15:00Z", sourceWeight: 6, geo: { label: "India", lat: 20.59, lng: 78.96, region: "asia-pacific", role: "Source country", confidence: "news index", spread: 9 } },
      { title: "Agoda's Tech Camp Day puts agentic AI at the center", description: "Thai coverage highlights agentic AI skills and implementation work across Agoda's engineering teams.", url: "https://www.thailand-business-news.com/pr-news/agoda-marks-11th-tech-camp-day-with-agentic-ai-focus", source: "Thailand Business News", publishedAt: "2026-07-18T08:45:00Z", sourceWeight: 6, geo: { label: "Thailand", lat: 15.87, lng: 100.99, region: "asia-pacific", role: "Source country", confidence: "news index", spread: 5 } },
      { title: "Claude update lets AI complete online tasks without exposing passwords", description: "Pakistani coverage tracks credential-safe task execution by an AI agent.", url: "https://www.samaa.tv/2087353761-claude-s-latest-update-lets-ai-complete-online-tasks-without-exposing-passwords", source: "Samaa", publishedAt: "2026-07-18T08:00:00Z", sourceWeight: 6, geo: { label: "Pakistan", lat: 30.38, lng: 69.35, region: "asia-pacific", role: "Source country", confidence: "news index", spread: 7 } },
      { title: "Governance is the new moat in the AI era, says ServiceNow executive", description: "Indian enterprise coverage focuses on governance for production agentic AI deployments.", url: "https://telecom.economictimes.indiatimes.com/news/enterprise-services/governance-is-the-new-moat-in-ai-era-says-servicenows-top-executive/132472495", source: "Economic Times Telecom", publishedAt: "2026-07-18T06:00:00Z", sourceWeight: 6, geo: { label: "India", lat: 20.59, lng: 78.96, region: "asia-pacific", role: "Source country", confidence: "news index", spread: 9 } },
      { title: "Agentic AI takes center stage at Indian Institutional Quant Conference", description: "Indian market coverage tracks agentic AI and alternative data in institutional investing.", url: "https://economictimes.indiatimes.com/markets/stocks/news/agentic-ai-alternative-data-and-sifs-take-centre-stage-at-indian-institutional-quant-conference-2026/articleshow/132474311.cms", source: "Economic Times", publishedAt: "2026-07-18T06:00:00Z", sourceWeight: 6, geo: { label: "India", lat: 20.59, lng: 78.96, region: "asia-pacific", role: "Source country", confidence: "news index", spread: 9 } }
    ]
  }
];

// Country centers keep GDELT's publisher geography useful without claiming city-level precision.
const SOURCE_COUNTRY_GEO = {
  "United States": [39.5, -98.35, "north-america", 12], Canada: [56.13, -106.35, "north-america", 10],
  Mexico: [23.63, -102.55, "latin-america", 8], Argentina: [-38.42, -63.62, "latin-america", 8], Bolivia: [-16.29, -63.59, "latin-america", 5],
  Brazil: [-14.24, -51.93, "latin-america", 10], Chile: [-33.45, -70.67, "latin-america", 5], Colombia: [4.57, -74.3, "latin-america", 5],
  "Costa Rica": [9.75, -83.75, "latin-america", 3], Ecuador: [-1.83, -78.18, "latin-america", 4], Guatemala: [15.78, -90.23, "latin-america", 3],
  Panama: [8.54, -80.78, "latin-america", 3], Peru: [-9.19, -75.02, "latin-america", 6], Uruguay: [-32.52, -55.77, "latin-america", 3],
  Venezuela: [6.42, -66.59, "latin-america", 5],
  "United Kingdom": [54, -2, "europe", 4], Ireland: [53.14, -7.69, "europe", 3], France: [46.23, 2.21, "europe", 5],
  Germany: [51.17, 10.45, "europe", 4], Spain: [40.46, -3.75, "europe", 5], Portugal: [39.4, -8.22, "europe", 3],
  Italy: [41.87, 12.57, "europe", 4], Belgium: [50.5, 4.47, "europe", 2], Netherlands: [52.13, 5.29, "europe", 2],
  Luxembourg: [49.82, 6.13, "europe", 1.2], Switzerland: [46.82, 8.23, "europe", 2], Austria: [47.52, 14.55, "europe", 3],
  Denmark: [56.26, 9.5, "europe", 2], Norway: [60.47, 8.47, "europe", 5], Sweden: [60.13, 18.64, "europe", 5],
  Finland: [61.92, 25.75, "europe", 4], Iceland: [64.96, -19.02, "europe", 3], Estonia: [58.6, 25.01, "europe", 2],
  Latvia: [56.88, 24.6, "europe", 2], Lithuania: [55.17, 23.88, "europe", 2], Poland: [51.92, 19.15, "europe", 4],
  Czechia: [49.82, 15.47, "europe", 2.5], "Czech Republic": [49.82, 15.47, "europe", 2.5], Slovakia: [48.67, 19.7, "europe", 2],
  Hungary: [47.16, 19.5, "europe", 2.5], Slovenia: [46.15, 14.995, "europe", 1.5], Croatia: [45.1, 15.2, "europe", 2.5],
  Serbia: [44.02, 21.01, "europe", 2.5], Romania: [45.94, 24.97, "europe", 3.5], Bulgaria: [42.73, 25.49, "europe", 3],
  Greece: [39.07, 21.82, "europe", 3], Ukraine: [48.38, 31.17, "europe", 6], Moldova: [47.41, 28.37, "europe", 2],
  Turkey: [38.96, 35.24, "middle-east-africa", 6], Russia: [61.52, 60, "europe", 12],
  Australia: [-25.27, 133.78, "asia-pacific", 12], "New Zealand": [-40.9, 174.89, "asia-pacific", 5], China: [35.86, 104.2, "asia-pacific", 10],
  "Hong Kong": [22.32, 114.17, "asia-pacific", 1.5], Taiwan: [23.7, 121, "asia-pacific", 2.5], Japan: [36.2, 138.25, "asia-pacific", 5],
  "South Korea": [35.91, 127.77, "asia-pacific", 3], "Republic of Korea": [35.91, 127.77, "asia-pacific", 3], India: [20.59, 78.96, "asia-pacific", 9],
  Pakistan: [30.38, 69.35, "asia-pacific", 7], Bangladesh: [23.68, 90.36, "asia-pacific", 3], "Sri Lanka": [7.87, 80.77, "asia-pacific", 2.5],
  Nepal: [28.39, 84.12, "asia-pacific", 3], Singapore: [1.35, 103.82, "asia-pacific", 1.2], Malaysia: [4.21, 101.98, "asia-pacific", 4],
  Indonesia: [-0.79, 113.92, "asia-pacific", 9], Philippines: [12.88, 121.77, "asia-pacific", 5], Thailand: [15.87, 100.99, "asia-pacific", 5],
  Vietnam: [14.06, 108.28, "asia-pacific", 5],
  "South Africa": [-30.56, 22.94, "middle-east-africa", 7], Nigeria: [9.08, 8.68, "middle-east-africa", 6], Kenya: [-0.02, 37.91, "middle-east-africa", 5],
  Ghana: [7.95, -1.02, "middle-east-africa", 4], Egypt: [26.82, 30.8, "middle-east-africa", 6], Ethiopia: [9.15, 40.49, "middle-east-africa", 6],
  Morocco: [31.79, -7.09, "middle-east-africa", 5], Algeria: [28.03, 1.66, "middle-east-africa", 7], Tunisia: [33.89, 9.54, "middle-east-africa", 4],
  Rwanda: [-1.94, 29.87, "middle-east-africa", 2], Senegal: [14.5, -14.45, "middle-east-africa", 4], Tanzania: [-6.37, 34.89, "middle-east-africa", 6],
  Uganda: [1.37, 32.29, "middle-east-africa", 4], Zambia: [-13.13, 27.85, "middle-east-africa", 5], Zimbabwe: [-19.02, 29.15, "middle-east-africa", 5],
  Israel: [31.05, 34.85, "middle-east-africa", 3], Jordan: [30.59, 36.24, "middle-east-africa", 4], Lebanon: [33.85, 35.86, "middle-east-africa", 2],
  "Saudi Arabia": [23.89, 45.08, "middle-east-africa", 7], "United Arab Emirates": [23.42, 53.85, "middle-east-africa", 4], Qatar: [25.35, 51.18, "middle-east-africa", 1.5],
  Bahrain: [26.07, 50.56, "middle-east-africa", 1.2], Kuwait: [29.31, 47.48, "middle-east-africa", 2], Oman: [21.47, 55.98, "middle-east-africa", 5]
};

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

const AGENT_PATTERN = /(?:\b(?:ai agents?|agentic|agent platform|agent builder|agent sdk|multi-agent|autonomous agents?|autonomous ai|software agents?|coding agents?|voice agents?|enterprise agents?|agent workflows?|agent runtime|digital workers?|ai copilots?|agentic enterprise|agentic commerce|agentcore|copilot studio|agentforce|agentkit|agentos|ki-agent(?:en)?|agentische ki|agents? ia|ia agentique|ia ag[eê]ntica|agentes? de ia|ia ag[eé]ntica)\b|AIエージェント|自律型AI|AI 에이전트|에이전틱 AI|وكيل الذكاء الاصطناعي)/i;
const MAX_ITEM_AGE_DAYS = 90;
const MAX_DISCOVERY_AGE_DAYS = 14;
const SIGNAL_WINDOW_HOURS = 72;
const MAX_FEED_CHARS = 2_000_000;
const MAX_CURRENT_ITEMS = 360;
const MAX_ARCHIVE_ITEMS = 900;
const MAX_SOURCE_ITEMS = 28;
const MAX_PLATFORM_ITEMS = 20;
const CACHE_VERSION = "20260722-21";
const STORE_KEY = "signal-scout:archive:v1";
const COLLECTOR_FRESH_MS = 2 * 60 * 60 * 1000;
const FOREIGN_SCRIPT_PATTERN = /[\p{Script=Arabic}\p{Script=Armenian}\p{Script=Bengali}\p{Script=Cyrillic}\p{Script=Devanagari}\p{Script=Georgian}\p{Script=Greek}\p{Script=Gujarati}\p{Script=Gurmukhi}\p{Script=Han}\p{Script=Hangul}\p{Script=Hebrew}\p{Script=Hiragana}\p{Script=Kannada}\p{Script=Katakana}\p{Script=Khmer}\p{Script=Lao}\p{Script=Malayalam}\p{Script=Myanmar}\p{Script=Oriya}\p{Script=Sinhala}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Thai}]/u;
const LANGUAGE_ALIASES = {
  english: "en", french: "fr", german: "de", spanish: "es", portuguese: "pt", italian: "it", dutch: "nl",
  danish: "da", norwegian: "no", swedish: "sv", finnish: "fi", estonian: "et", polish: "pl", czech: "cs",
  romanian: "ro", greek: "el", ukrainian: "uk", russian: "ru", turkish: "tr", japanese: "ja", korean: "ko",
  chinese: "zh", indonesian: "id", thai: "th", vietnamese: "vi", arabic: "ar", hebrew: "he", hindi: "hi",
  bengali: "bn", malay: "ms", filipino: "tl"
};
const CORE_FEED_NAMES = new Set([
  "OpenAI",
  "Cloudflare Blog",
  "AWS Machine Learning Blog",
  "Microsoft Cloud Blog",
  "Salesforce News",
  "TechCrunch AI",
  "VentureBeat AI",
  "n8n Blog",
  "Hugging Face Blog"
]);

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

function normalizeLanguage(value = "") {
  const language = cleanText(value).toLowerCase().replace(/_/g, "-").split("-")[0];
  return LANGUAGE_ALIASES[language] || language;
}

function isEnglishLanguage(value = "") {
  return normalizeLanguage(value) === "en";
}

function hasForeignScript(value = "") {
  return FOREIGN_SCRIPT_PATTERN.test(cleanText(value));
}

function englishTranslationUrl(value = "", signalId = "") {
  try {
    const original = new URL(value);
    if (!/^https?:$/.test(original.protocol)) return "";
    const id = cleanText(signalId) || stableId(original.toString());
    return `/api/signal-source?id=${encodeURIComponent(id)}`;
  } catch {
    return "";
  }
}

function isLegacyEnglishTranslationUrl(value = "", originalValue = "") {
  try {
    const translated = new URL(value);
    const original = new URL(originalValue);
    return translated.hostname === "translate.google.com"
      && translated.pathname === "/translate"
      && translated.searchParams.get("tl") === "en"
      && translated.searchParams.get("u") === original.toString();
  } catch {
    return false;
  }
}

function isEnglishPublicationReady(raw = {}) {
  const translation = raw.translation || {};
  const translated = translation.status === "translated" && isEnglishLanguage(translation.targetLanguage);
  const sourceLanguage = normalizeLanguage(translation.sourceLanguage || raw.language);
  const copy = `${raw.title || ""} ${raw.description || raw.summary || ""}`;
  if (translated) return Boolean(raw.originalUrl || translation.originalUrl) && sourceLanguage && !isEnglishLanguage(sourceLanguage) && !hasForeignScript(copy);
  return isEnglishLanguage(sourceLanguage) && !hasForeignScript(copy);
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
  const itemBlocks = (String(xml).slice(0, MAX_FEED_CHARS).match(/<(?:item|entry)(?:\s[^>]*)?>[\s\S]*?<\/(?:item|entry)>/gi) || [])
    .slice(0, Number(feed.maxItems || MAX_SOURCE_ITEMS));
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
      language: normalizeLanguage(feed.language),
      summaryLanguage: normalizeLanguage(feed.language),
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
  const url = String(raw.originalUrl || raw.translation?.originalUrl || raw.url || "");
  return Boolean(raw.release)
    || /\b(?:releases?|commits?)\b/i.test(source)
    || /github\.com\/[^/]+\/[^/]+\/(?:releases|commit|commits)(?:\/|$)/i.test(url)
    || /\/releases\.atom(?:$|\?)/i.test(url)
    || /^(?:v?\d+\.){1,3}\d+(?:\b|[-+])/i.test(title)
    || /^(?:chore|fix|feat|refactor|build|ci|docs|test)(?:\(.+?\))?:/i.test(title);
}

function normalizeItem(raw, now = Date.now(), maxAgeDays = MAX_ITEM_AGE_DAYS) {
  if (isRepositoryChurn(raw)) return null;
  if (!isEnglishPublicationReady(raw)) return null;
  const title = cleanText(raw.title);
  const description = cleanText(raw.description || raw.summary).slice(0, 420);
  const combined = `${title} ${description}`;
  const ownedPlatforms = raw.platforms || [];
  const platforms = [...new Set([...ownedPlatforms, ...matchPlatforms(combined)])];
  if (!AGENT_PATTERN.test(combined) && ownedPlatforms.length === 0) return null;

  const publishedAt = normalizeDate(raw.publishedAt) || new Date(now).toISOString();
  const ageHours = Math.max(0, (now - new Date(publishedAt).getTime()) / 36e5);
  if (ageHours > maxAgeDays * 24) return null;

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
        confidence: cleanText(raw.geo.confidence) || "reported",
        ...(Number.isFinite(Number(raw.geo.spread)) ? { spread: Number(raw.geo.spread) } : {})
      }
    : null;
  const rawTranslation = raw.translation || {};
  const translated = rawTranslation.status === "translated";
  const originalUrl = String(raw.originalUrl || rawTranslation.originalUrl || raw.url || "");
  const id = raw.id || stableId(`${title}|${originalUrl}`);
  const publicUrl = translated ? englishTranslationUrl(originalUrl, id) : String(raw.url || originalUrl);
  if (!publicUrl) return null;
  const sourceLanguage = normalizeLanguage(rawTranslation.sourceLanguage || raw.language || "en");
  const translation = translated
    ? {
        status: "translated",
        provider: cleanText(rawTranslation.provider) || "Cloudflare Workers AI",
        sourceLanguage,
        targetLanguage: "en",
        originalUrl
      }
    : {
        status: "original-english",
        provider: "source",
        sourceLanguage: "en",
        targetLanguage: "en",
        originalUrl
      };
  return {
    id,
    title,
    summary: description || `Signal Scout matched this ${category} item to the tracked agent platform market.`,
    url: publicUrl,
    originalUrl,
    ...(translated ? {
      originalTitle: cleanText(raw.originalTitle || rawTranslation.originalTitle),
      originalSummary: cleanText(raw.originalSummary || rawTranslation.originalSummary).slice(0, 420)
    } : {}),
    language: "en",
    translation,
    source: cleanText(raw.source) || "Market source",
    publishedAt,
    surfacedAt: normalizeDate(raw.surfacedAt) || new Date(now).toISOString(),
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
    const titleKey = item.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const urlKey = canonicalUrl(item.originalUrl || item.translation?.originalUrl || item.url);
    if (seenTitles.has(titleKey) || seenUrls.has(urlKey)) return false;
    seenTitles.add(titleKey);
    seenUrls.add(urlKey);
    return true;
  });
}

function canonicalUrl(value) {
  try {
    const url = new URL(value);
    url.search = "";
    url.hash = "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return String(value || "").split(/[?#]/)[0].replace(/\/$/, "");
  }
}

function preserveSurfacedAt(items, historicalItems) {
  const firstSeen = new Map();
  historicalItems.forEach((item) => {
    const surfacedAt = normalizeDate(item.surfacedAt);
    if (!surfacedAt) return;
    [item.id, canonicalUrl(item.originalUrl || item.translation?.originalUrl || item.url)].filter(Boolean).forEach((key) => {
      const previous = firstSeen.get(key);
      if (!previous || new Date(surfacedAt) < new Date(previous)) firstSeen.set(key, surfacedAt);
    });
  });

  return items.map((item) => {
    const previous = firstSeen.get(item.id) || firstSeen.get(canonicalUrl(item.originalUrl || item.translation?.originalUrl || item.url));
    return previous ? { ...item, surfacedAt: previous } : item;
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

async function readStoredArchive(store) {
  const empty = { items: [], collector: null, updatedAt: null };
  if (!store?.get) return empty;
  try {
    const stored = await store.get(STORE_KEY, { type: "json" });
    if (Array.isArray(stored)) return { ...empty, items: stored };
    return {
      items: Array.isArray(stored?.items) ? stored.items : [],
      collector: stored?.collector || null,
      updatedAt: stored?.updatedAt || null
    };
  } catch {
    return empty;
  }
}

async function writeStoredItems(store, items, now, collector = null) {
  if (!store?.put) return;
  await store.put(STORE_KEY, JSON.stringify({
    updatedAt: new Date(now).toISOString(),
    ...(collector ? { collector } : {}),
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

function sourceCountryGeo(country) {
  const values = SOURCE_COUNTRY_GEO[cleanText(country)];
  if (!values) return null;
  const [lat, lng, region, spread] = values;
  return {
    label: cleanText(country),
    lat,
    lng,
    region,
    role: "Source country",
    confidence: "news index",
    spread
  };
}

const REGIONAL_SEARCH_LOCALES = [
  { country: "Canada", language: "en-CA", edition: "CA:en", query: '("AI agent" OR "agentic AI" OR "agent platform") when:1d' },
  { country: "United Kingdom", language: "en-GB", edition: "GB:en", query: '("AI agent" OR "agentic AI" OR "agent platform") when:1d' },
  { country: "Germany", language: "de", edition: "DE:de", query: '("KI-Agent" OR "KI Agenten" OR "agentische KI" OR "AI agent") when:1d' },
  { country: "France", language: "fr", edition: "FR:fr", query: '("agent IA" OR "IA agentique" OR "AI agent") when:1d' },
  { country: "India", language: "en-IN", edition: "IN:en", query: '("AI agent" OR "agentic AI" OR "agent platform") when:1d' },
  { country: "Singapore", language: "en-SG", edition: "SG:en", query: '("AI agent" OR "agentic AI" OR "agent platform") when:1d' },
  { country: "Japan", language: "ja", edition: "JP:ja", query: '("AIエージェント" OR "自律型AI" OR "AI agent") when:1d' },
  { country: "Australia", language: "en-AU", edition: "AU:en", query: '("AI agent" OR "agentic AI" OR "agent platform") when:1d' },
  { country: "Hong Kong", language: "en-HK", edition: "HK:en", query: '("AI agent" OR "agentic AI" OR "agent platform") when:1d' },
  { country: "Brazil", language: "pt-BR", edition: "BR:pt-419", query: '("agente de IA" OR "agentes de IA" OR "IA agêntica" OR "AI agent") when:1d' },
  { country: "Mexico", language: "es-419", edition: "MX:es-419", query: '("agente de IA" OR "agentes de IA" OR "IA agéntica" OR "AI agent") when:1d' },
  { country: "Nigeria", language: "en-NG", edition: "NG:en", query: '("AI agent" OR "agentic AI" OR "agent platform") when:1d' },
  { country: "South Africa", language: "en-ZA", edition: "ZA:en", query: '("AI agent" OR "agentic AI" OR "agent platform") when:1d' },
  { country: "United Arab Emirates", language: "en-AE", edition: "AE:en", query: '("AI agent" OR "agentic AI" OR "agent platform") when:1d' }
];

function regionalNewsSources() {
  return REGIONAL_SEARCH_LOCALES.map((locale) => {
    const countryCode = locale.edition.split(":")[0];
    const params = new URLSearchParams({
      q: locale.query,
      hl: locale.language,
      gl: countryCode,
      ceid: locale.edition
    });
    const geo = sourceCountryGeo(locale.country);
    return {
      name: `${locale.country} Agent Market Search`,
      url: `https://news.google.com/rss/search?${params}`,
      weight: 7,
      timeoutMs: 6500,
      maxItems: 18,
      language: locale.language,
      geo: geo ? { ...geo, role: "Regional search", confidence: "search locale" } : null
    };
  });
}

function parseGdeltArticles(payload, source = {}) {
  const articles = Array.isArray(payload?.articles) ? payload.articles : [];
  return articles.map((article) => {
    const title = cleanText(article.title);
    const url = cleanText(article.url);
    const country = cleanText(article.sourcecountry);
    if (!title || !url || /\?page=\d+|\/?#/.test(url)) return null;
    const dateMatch = cleanText(article.seendate).match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
    const publishedAt = dateMatch
      ? `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}T${dateMatch[4]}:${dateMatch[5]}:${dateMatch[6]}Z`
      : article.seendate;
    return {
      title,
      description: `Global news coverage matched to AI agents, agent platforms, or agentic systems${country ? ` from ${country}` : ""}.`,
      url,
      source: cleanText(article.domain) || source.name || "GDELT Global News Index",
      publishedAt,
      sourceWeight: source.weight || 7,
      language: normalizeLanguage(article.language || source.language),
      summaryLanguage: "en",
      geo: sourceCountryGeo(country)
    };
  }).filter(Boolean);
}

function globalNewsSources() {
  const params = new URLSearchParams({
    query: '("AI agent" OR agentic OR "agent platform" OR "autonomous agent" OR "digital worker")',
    mode: "ArtList",
    maxrecords: "150",
    format: "json",
    sort: "DateDesc",
    timespan: "72h"
  });
  return [{
    name: "GDELT Global News Index",
    url: `https://api.gdeltproject.org/api/v2/doc/doc?${params}`,
    weight: 7,
    kind: "gdelt",
    timeoutMs: 10000
  }];
}

function activeNewsSources(bucket = 0) {
  const eligibleFeeds = FEEDS.filter((feed) => !feed.release).map((feed) => ({ ...feed, language: feed.language || "en" }));
  const curated = CURATED_REGIONAL_SOURCES.map((source) => ({
    ...source,
    items: (source.items || []).map((item) => ({ ...item, language: item.language || "en" }))
  }));
  return eligibleFeeds.concat(curated);
}

async function collectFeed(feed) {
  const xml = await fetchText(feed.url, { Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" }, feed.timeoutMs || 8500);
  return parseFeed(xml, feed);
}

async function collectGdelt(source) {
  const payload = JSON.parse(await fetchText(source.url, { Accept: "application/json" }, source.timeoutMs || 20000));
  return parseGdeltArticles(payload, source);
}

async function collectX(token) {
  if (!token) return [];
  const query = '("AI agent" OR "agentic AI" OR agentic OR "agent platform" OR "autonomous agent") -is:retweet';
  const params = new URLSearchParams({
    query,
    max_results: "100",
    "tweet.fields": "created_at,public_metrics,author_id,geo,lang",
    expansions: "author_id,geo.place_id",
    "user.fields": "name,username",
    "place.fields": "country,country_code,geo,name,place_type"
  });
  const payload = JSON.parse(await fetchText(`https://api.x.com/2/tweets/search/recent?${params}`, {
    Authorization: `Bearer ${token}`,
    Accept: "application/json"
  }));
  const users = new Map((payload.includes?.users || []).map((user) => [user.id, user]));
  const places = new Map((payload.includes?.places || []).map((place) => [place.id, place]));
  return (payload.data || []).map((post) => {
    const author = users.get(post.author_id);
    const place = places.get(post.geo?.place_id);
    const metrics = post.public_metrics || {};
    return {
      id: `x-${post.id}`,
      title: cleanText(post.text).slice(0, 170),
      description: cleanText(post.text),
      url: `https://x.com/${author?.username || "i"}/status/${post.id}`,
      source: author?.name ? `${author.name} on X` : "X",
      publishedAt: post.created_at,
      language: normalizeLanguage(post.lang),
      sourceWeight: 5,
      geo: sourceCountryGeo(place?.country),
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
  const bypassCache = new URL(request.url).searchParams.has("scheduled");
  const cacheUrl = new URL(request.url);
  cacheUrl.search = `?v=${CACHE_VERSION}&bucket=${bucket}&x=${env.X_BEARER_TOKEN ? 1 : 0}`;
  const cacheKey = new Request(cacheUrl.toString(), { method: "GET" });
  const archiveUrl = new URL(request.url);
  archiveUrl.search = "?archive=signal-scout-v1";
  const archiveKey = new Request(archiveUrl.toString(), { method: "GET" });

  try {
    if (!bypassCache) {
      const cached = await caches.default.match(cacheKey);
      if (cached) return cached;
    }
  } catch {
    // Cache API is unavailable in some local Pages emulators.
  }

  let cachedArchiveItems = [];
  try {
    const cachedArchive = await caches.default.match(archiveKey);
    if (cachedArchive) {
      const archivePayload = await cachedArchive.json();
      cachedArchiveItems = Array.isArray(archivePayload?.items) ? archivePayload.items : [];
    }
  } catch {
    // The live sweep can rebuild the rolling archive when edge cache is unavailable.
  }

  const sources = activeNewsSources(bucket);
  const tasks = sources.map((source) => {
    if (source.kind === "gdelt") return collectGdelt(source);
    if (source.kind === "curated") return Promise.resolve(source.items || []);
    return collectFeed(source);
  });
  tasks.push(collectX(env.X_BEARER_TOKEN));
  const [results, storedArchive] = await Promise.all([
    Promise.allSettled(tasks),
    readStoredArchive(env.SIGNAL_STORE)
  ]);
  const rawItems = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  const normalized = selectDiverseItems(
    dedupe(rawItems.map((item) => normalizeItem(item, now, MAX_DISCOVERY_AGE_DAYS)).filter(Boolean))
      .sort((a, b) => b.score - a.score || new Date(b.publishedAt) - new Date(a.publishedAt)),
    MAX_CURRENT_ITEMS
  );
  const restored = storedArchive.items.concat(cachedArchiveItems).map((item) => normalizeItem(item, now)).filter(Boolean);
  const enriched = await enrichWithAI(preserveSurfacedAt(normalized, restored), env.AI);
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
  const globalIndexHealthy = sourceHealth.some((source) => source.name === "GDELT Global News Index" && source.status === "live");
  const freshItems = merged.filter((item) => now - new Date(item.surfacedAt).getTime() <= SIGNAL_WINDOW_HOURS * 36e5).length;
  const collector = storedArchive.collector;
  const collectorAge = collector?.ranAt ? now - new Date(collector.ranAt).getTime() : Infinity;
  const collectorFresh = collectorAge >= 0 && collectorAge <= COLLECTOR_FRESH_MS;
  const reportedHealth = collectorFresh && Array.isArray(collector.sourceHealth) ? collector.sourceHealth : sourceHealth;
  const reportedFailures = collectorFresh && Array.isArray(collector.sourcesFailed)
    ? collector.sourcesFailed
    : sourceHealth.filter((source) => source.status === "failed").map((source) => source.name);

  const response = jsonResponse({
    agent: {
      name: "Signal Scout",
      status: "live",
      mode: enriched.used ? "ai-assisted" : "rules-assisted",
      refreshedAt: new Date(now).toISOString(),
      refreshMinutes: 5,
      sourcesSucceeded: collectorFresh ? Math.max(feedSuccesses, Number(collector.sourcesSucceeded || 0)) : feedSuccesses,
      sourcesTotal: collectorFresh ? Math.max(sources.length, Number(collector.catalogTotal || 0)) : sources.length,
      sourcesFailed: reportedFailures,
      sourceHealth: reportedHealth,
      itemsCollected: collectorFresh ? Math.max(rawItems.length, Number(collector.itemsCollected || 0)) : rawItems.length,
      itemsPublished: merged.length,
      itemsFresh72h: freshItems,
      persistence: collectorFresh ? "kv+scheduled" : (env.SIGNAL_STORE ? "kv" : "edge-only"),
      collector: collectorFresh ? {
        status: "live",
        ranAt: collector.ranAt,
        ageMinutes: Math.max(0, Math.round(collectorAge / 60000)),
        shardIndex: collector.shardIndex,
        shardCount: collector.shardCount,
        catalogTotal: collector.catalogTotal,
        regionCounts: collector.regionCounts || {}
      } : null,
      xConnected: Boolean(env.X_BEARER_TOKEN && results.at(-1)?.status === "fulfilled")
    },
    items: merged
  });

  try {
    if (freshItems >= 10 || globalIndexHealthy) waitUntil(caches.default.put(cacheKey, response.clone()));
    if (merged.length) {
      const archiveResponse = new Response(JSON.stringify({ items: merged }), {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=86400"
        }
      });
      waitUntil(caches.default.put(archiveKey, archiveResponse));
    }
  } catch {
    // Returning a fresh response is more important than edge cache availability.
  }
  if (env.SIGNAL_STORE && !collectorFresh && !env.SIGNAL_SCOUT_INGEST_TOKEN) {
    try {
      waitUntil(writeStoredItems(env.SIGNAL_STORE, merged, now, collector));
    } catch {
      // Persistence is optional; live collection should still complete without it.
    }
  }
  return response;
}

export { SIGNAL_WINDOW_HOURS, STORE_KEY, activeNewsSources, categorize, dedupe, englishTranslationUrl, globalNewsSources, hasForeignScript, isEnglishLanguage, isEnglishPublicationReady, isLegacyEnglishTranslationUrl, isRepositoryChurn, matchPlatforms, normalizeItem, normalizeLanguage, parseFeed, parseGdeltArticles, preserveSurfacedAt, regionalNewsSources, selectDiverseItems, sourceCountryGeo };
