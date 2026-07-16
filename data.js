const SOURCE_CATALOG = [
  {
    id: "mit",
    short: "MIT",
    name: "MIT AI Agent Index 2025",
    type: "Product index",
    metric: "30 agents / 45 fields",
    detail: "Structured product, autonomy, safety, ecosystem, and accountability annotations.",
    href: "https://aiagentindex.mit.edu/2025/",
    checked: "2026-07-16",
    color: "#ff5b9d"
  },
  {
    id: "agents-list",
    short: "LIST",
    name: "AI Agents List",
    type: "Discovery directory",
    metric: "608 listed agents",
    detail: "Broad category discovery across coding, automation, research, media, and operations.",
    href: "https://aiagentslist.com/agents",
    checked: "2026-07-16",
    color: "#3ce6d0"
  },
  {
    id: "cookie",
    short: "COOKIE",
    name: "cookie.fun Agents Index",
    type: "Crypto market lens",
    metric: "1,755 tracked agents",
    detail: "Market cap, mindshare, engagement, and chain activity for tokenized agent projects.",
    href: "https://agents.cookie.fun/",
    checked: "2026-07-16",
    color: "#ffcf4c"
  },
  {
    id: "aa-agentic",
    short: "AA-A",
    name: "Artificial Analysis Agentic Index",
    type: "Model benchmark",
    metric: "28 of 149 models",
    detail: "Agentic workflow evaluation focused on tool use, planning, autonomy, and complex problem solving.",
    href: "https://artificialanalysis.ai/models/capabilities/agentic",
    checked: "2026-07-16",
    color: "#8b83ff"
  },
  {
    id: "aa-coding",
    short: "AA-C",
    name: "Artificial Analysis Coding Agents",
    type: "Coding benchmark",
    metric: "14 of 43 models / 3 benchmarks",
    detail: "Composite coding-agent index spanning DeepSWE, Terminal-Bench v2, and SWE-Atlas-QnA.",
    href: "https://artificialanalysis.ai/agents/coding-agents",
    checked: "2026-07-16",
    color: "#ff7a45"
  }
];

function agent(id, name, company, category, useCases, autonomy, deployment, integrations, sources, note, accent) {
  return {
    id,
    name,
    company,
    category,
    useCases,
    autonomy,
    deployment,
    integrations,
    sources,
    note,
    accent,
    lastChecked: "2026-07-16"
  };
}

const AGENT_DATA = [
  agent("action-agent", "Action Agent", "Writer", "enterprise", ["automation", "enterprise", "content"], "approval", "cloud", ["api", "enterprise"], ["mit"], "Enterprise action layer for coordinated business workflows.", "#ff5b9d"),
  agent("agent-builder", "Agent Builder", "OpenAI", "enterprise", ["automation", "enterprise", "support"], "approval", "cloud", ["api", "enterprise"], ["mit"], "Builder surface for configuring task-specific agents and governed actions.", "#6fe7ff"),
  agent("agentforce", "Agentforce", "Salesforce", "enterprise", ["sales", "support", "enterprise"], "approval", "cloud", ["crm", "api", "enterprise"], ["mit"], "Salesforce-centered agents for customer and operational workflows.", "#42a5ff"),
  agent("servicenow-agents", "AI Agents", "ServiceNow", "enterprise", ["support", "automation", "enterprise"], "approval", "cloud", ["enterprise", "api"], ["mit"], "Workflow agents built around ServiceNow operating data and approvals.", "#81d742"),
  agent("autoglm", "AutoGLM", "Z.ai", "chat", ["research", "personal", "browser"], "approval", "cloud", ["browser", "web"], ["mit"], "General assistant indexed for conversational and action-oriented work.", "#f0cc5d"),
  agent("breeze-agents", "Breeze Agents", "HubSpot", "enterprise", ["sales", "support", "marketing"], "approval", "cloud", ["crm", "email", "enterprise"], ["mit"], "CRM-native agents for marketing, sales, and service operations.", "#ff7a59"),
  agent("browser-use", "Browser Use", "Browser Use", "browser", ["browser", "research", "automation"], "autonomous", "hybrid", ["browser", "web", "api"], ["mit"], "Browser automation platform for agents that navigate and act on websites.", "#64f0c8"),
  agent("chatgpt", "ChatGPT", "OpenAI", "chat", ["research", "content", "data"], "assist", "cloud", ["web", "api"], ["mit"], "General conversational workspace with tools and multimodal task support.", "#7fe0c3"),
  agent("chatgpt-agent", "ChatGPT Agent", "OpenAI", "chat", ["research", "browser", "automation"], "approval", "cloud", ["browser", "web", "api"], ["mit"], "Agentic ChatGPT mode for multi-step research and computer-based tasks.", "#9af0d6"),
  agent("chatgpt-atlas", "ChatGPT Atlas", "OpenAI", "browser", ["browser", "research", "automation"], "approval", "cloud", ["browser", "web"], ["mit"], "Browser-oriented OpenAI agent indexed for web task execution.", "#77c9ff"),
  agent("claude", "Claude", "Anthropic", "chat", ["research", "content", "coding"], "assist", "cloud", ["web", "api", "code"], ["mit"], "General assistant for analysis, writing, coding, and tool-supported work.", "#e6a76f"),
  agent("claude-code", "Claude Code", "Anthropic", "coding", ["coding", "research", "automation"], "approval", "hybrid", ["code", "terminal", "api"], ["mit", "aa-coding"], "Coding agent with repository and terminal workflows; also represented in coding-agent benchmark analysis.", "#f0a56b"),
  agent("codex", "Codex", "OpenAI", "coding", ["coding", "research", "automation"], "approval", "hybrid", ["code", "terminal", "api"], ["mit"], "Software-delivery agent for repository work, reviewable changes, and execution.", "#48e7be"),
  agent("comet", "Comet", "Perplexity", "browser", ["browser", "research", "personal"], "approval", "cloud", ["browser", "web"], ["mit"], "Browser agent centered on web research and assisted navigation.", "#57b7ff"),
  agent("copilot-agents", "Copilot Agents", "Microsoft", "enterprise", ["enterprise", "support", "automation"], "approval", "cloud", ["enterprise", "email", "api"], ["mit"], "Microsoft ecosystem agents for knowledge and business-process workflows.", "#7aa7ff"),
  agent("gemini", "Gemini", "Google", "chat", ["research", "content", "data"], "assist", "cloud", ["web", "api"], ["mit"], "General Google assistant for research, content, and multimodal tasks.", "#84a7ff"),
  agent("gemini-cli", "Gemini CLI", "Google", "coding", ["coding", "research", "automation"], "approval", "hybrid", ["code", "terminal", "api"], ["mit"], "Terminal-oriented coding agent for software and technical workflows.", "#669df6"),
  agent("gemini-enterprise", "Gemini Enterprise", "Google", "enterprise", ["enterprise", "research", "automation"], "approval", "cloud", ["enterprise", "api", "web"], ["mit"], "Enterprise agent environment connected to organizational knowledge and workflows.", "#98b9ff"),
  agent("glean-agents", "Glean Agents", "Glean", "enterprise", ["enterprise", "research", "support"], "approval", "cloud", ["enterprise", "web", "api"], ["mit"], "Permission-aware enterprise knowledge and workflow agents.", "#d1ff71"),
  agent("joule-agents", "Joule Agents", "SAP", "enterprise", ["enterprise", "automation", "data"], "approval", "cloud", ["enterprise", "api"], ["mit"], "SAP business agents designed around enterprise process context.", "#f6c64b"),
  agent("kimi-ok-computer", "Kimi OK Computer", "Moonshot AI", "chat", ["research", "browser", "personal"], "approval", "cloud", ["browser", "web"], ["mit"], "General task agent indexed for conversational and computer-assisted work.", "#a894ff"),
  agent("manus", "Manus", "Butterfly Effect", "chat", ["research", "browser", "automation"], "autonomous", "cloud", ["browser", "web"], ["mit"], "General-purpose agent for extended multi-step digital tasks.", "#ff7676"),
  agent("minimax-agent", "MiniMax Agent", "MiniMax", "chat", ["research", "content", "automation"], "approval", "cloud", ["web", "api"], ["mit"], "General agent indexed for multi-step conversational and production work.", "#ff945e"),
  agent("mobile-agent", "Mobile-Agent", "Alibaba", "browser", ["browser", "personal", "automation"], "autonomous", "hybrid", ["browser", "api"], ["mit"], "Computer-use agent focused on mobile interface interaction.", "#ffbf45"),
  agent("n8n-agent-builder", "n8n AI agent builder", "n8n", "enterprise", ["automation", "enterprise", "data"], "approval", "hybrid", ["api", "enterprise", "email"], ["mit"], "Workflow builder for connecting agents to business systems and automations.", "#ff6c57"),
  agent("opera-neon", "Opera Neon", "Opera", "browser", ["browser", "research", "personal"], "approval", "cloud", ["browser", "web"], ["mit"], "Browser-native agent experience for research and web actions.", "#c084ff"),
  agent("perplexity", "Perplexity", "Perplexity", "chat", ["research", "browser", "content"], "assist", "cloud", ["web", "api"], ["mit"], "Answer and research product centered on source-linked web retrieval.", "#44d3d7"),
  agent("ui-tars", "UI-TARS-desktop", "ByteDance", "browser", ["browser", "automation", "research"], "autonomous", "self-host", ["browser", "code"], ["mit"], "Desktop computer-use agent indexed for visual interface interaction.", "#ff776f"),
  agent("watsonx-orchestrate", "watsonx Orchestrate", "IBM", "enterprise", ["enterprise", "automation", "support"], "approval", "cloud", ["enterprise", "api"], ["mit"], "IBM orchestration environment for governed enterprise agents and tools.", "#6da8ff"),
  agent("zapier-agents", "Zapier Agents", "Zapier", "enterprise", ["automation", "sales", "support"], "approval", "cloud", ["email", "crm", "calendar", "api"], ["mit"], "Workflow agents connected to Zapier's application automation ecosystem.", "#ff8b5f"),
  agent("aider", "Aider", "Open source", "coding", ["coding", "automation"], "approval", "self-host", ["code", "terminal"], ["agents-list"], "Terminal coding partner listed in the AI Agents List directory.", "#50d6b2"),
  agent("agent-zero", "Agent Zero", "Open source", "framework", ["automation", "research", "coding"], "autonomous", "self-host", ["code", "terminal", "browser"], ["agents-list"], "Self-contained general agent framework listed in the discovery directory.", "#ffd35d"),
  agent("openhands", "OpenHands", "All Hands AI", "coding", ["coding", "automation"], "approval", "self-host", ["code", "terminal", "browser"], ["agents-list"], "Open software-development agent for repository and terminal tasks.", "#67d5ff"),
  agent("continue", "Continue", "Continue", "coding", ["coding", "automation"], "approval", "hybrid", ["code", "api"], ["agents-list"], "Open-source coding assistant and agent workflow toolkit.", "#8fd58b"),
  agent("crewai", "CrewAI", "CrewAI", "framework", ["automation", "enterprise", "research"], "autonomous", "hybrid", ["api", "code", "enterprise"], ["agents-list"], "Multi-agent orchestration framework for role-based task workflows.", "#ff4e8f"),
  agent("cursor", "Cursor", "Anysphere", "coding", ["coding", "automation", "research"], "approval", "cloud", ["code", "terminal", "api"], ["agents-list", "aa-coding"], "AI code editor family represented in discovery and coding-agent harness analysis.", "#b995ff"),
  agent("opencode", "OpenCode", "Open source", "coding", ["coding", "automation"], "approval", "self-host", ["code", "terminal", "api"], ["aa-coding"], "Open coding-agent harness included in Artificial Analysis harness comparisons.", "#ff8f68"),
  agent("self-operating-computer", "Self-Operating Computer", "Open source", "browser", ["browser", "automation", "personal"], "autonomous", "self-host", ["browser", "code"], ["agents-list"], "Computer-control agent listed in the broad agent discovery directory.", "#6ee7d8")
];
