const agents = [
  {
    id: "codex",
    name: "Codex",
    company: "OpenAI",
    category: "Software delivery",
    useCases: ["coding", "research"],
    autonomy: "approval",
    integrations: ["code", "browser"],
    guardrails: ["human approval", "workspace sandbox", "audit trail"],
    fit: 92,
    reliability: 86,
    coverage: 82,
    freshness: 92,
    cost: "$$",
    risk: 2,
    evidence: "Verified workspace behavior, public docs, user testing",
    lastVerified: "2026-07-12",
    color: "#35e8ff",
    note: "Strong fit when code access, reviewable diffs, and controlled execution matter."
  },
  {
    id: "agentforce",
    name: "Agentforce",
    company: "Salesforce",
    category: "Enterprise orchestration",
    useCases: ["sales", "support", "enterprise"],
    autonomy: "approval",
    integrations: ["crm", "email", "calendar"],
    guardrails: ["enterprise policy", "CRM permissions", "handoff controls"],
    fit: 88,
    reliability: 82,
    coverage: 76,
    freshness: 84,
    cost: "$$$",
    risk: 3,
    evidence: "Vendor docs, public demos, enterprise signals",
    lastVerified: "2026-07-03",
    color: "#b7ff5a",
    note: "Best when Salesforce data is already the operating center."
  },
  {
    id: "zapier",
    name: "Zapier Agents",
    company: "Zapier",
    category: "Workflow automation",
    useCases: ["sales", "support", "enterprise"],
    autonomy: "autonomous",
    integrations: ["email", "crm", "calendar", "browser"],
    guardrails: ["app scopes", "task configuration", "run history"],
    fit: 84,
    reliability: 78,
    coverage: 73,
    freshness: 77,
    cost: "$$",
    risk: 4,
    evidence: "Product docs, marketplace coverage, sandbox tests",
    lastVerified: "2026-06-28",
    color: "#ff4fd8",
    note: "Broad integration reach; review permissions before enabling autonomous runs."
  },
  {
    id: "cursor",
    name: "Cursor Background Agents",
    company: "Anysphere",
    category: "Software delivery",
    useCases: ["coding"],
    autonomy: "approval",
    integrations: ["code"],
    guardrails: ["branch isolation", "review flow"],
    fit: 81,
    reliability: 75,
    coverage: 69,
    freshness: 88,
    cost: "$$",
    risk: 3,
    evidence: "Product docs, user reports, release notes",
    lastVerified: "2026-07-09",
    color: "#8f7cff",
    note: "Useful for parallel coding tasks when review discipline is strong."
  },
  {
    id: "replit",
    name: "Replit Agent",
    company: "Replit",
    category: "App building",
    useCases: ["coding"],
    autonomy: "approval",
    integrations: ["code", "browser"],
    guardrails: ["workspace runtime", "preview loop"],
    fit: 79,
    reliability: 72,
    coverage: 71,
    freshness: 79,
    cost: "$$",
    risk: 3,
    evidence: "Public product behavior, docs, user tests",
    lastVerified: "2026-06-22",
    color: "#ffd166",
    note: "Good for prototype loops and hosted app iteration."
  },
  {
    id: "glean",
    name: "Glean Agents",
    company: "Glean",
    category: "Enterprise knowledge",
    useCases: ["research", "enterprise", "support"],
    autonomy: "draft",
    integrations: ["browser", "crm"],
    guardrails: ["identity-aware retrieval", "admin controls"],
    fit: 77,
    reliability: 80,
    coverage: 68,
    freshness: 75,
    cost: "$$$",
    risk: 2,
    evidence: "Vendor docs, enterprise references",
    lastVerified: "2026-06-19",
    color: "#5df2a7",
    note: "Strong fit for permissioned enterprise search and internal workflows."
  },
  {
    id: "sierra",
    name: "Sierra",
    company: "Sierra",
    category: "Customer experience",
    useCases: ["support", "sales"],
    autonomy: "autonomous",
    integrations: ["email", "crm", "browser"],
    guardrails: ["brand controls", "handoff rules", "conversation monitoring"],
    fit: 76,
    reliability: 79,
    coverage: 61,
    freshness: 69,
    cost: "$$$",
    risk: 4,
    evidence: "Public customer stories, vendor claims",
    lastVerified: "2026-06-11",
    color: "#ff8c42",
    note: "Promising for high-volume customer journeys; needs private evals."
  },
  {
    id: "lindy",
    name: "Lindy",
    company: "Lindy",
    category: "Personal operations",
    useCases: ["sales", "research", "enterprise"],
    autonomy: "autonomous",
    integrations: ["email", "calendar", "browser"],
    guardrails: ["task approvals", "connected app scopes"],
    fit: 74,
    reliability: 71,
    coverage: 65,
    freshness: 74,
    cost: "$$",
    risk: 4,
    evidence: "Product docs, user reports",
    lastVerified: "2026-06-25",
    color: "#35e8ff",
    note: "Flexible assistant workflows; scope controls determine safety."
  },
  {
    id: "harvey",
    name: "Harvey",
    company: "Harvey",
    category: "Legal work",
    useCases: ["research", "enterprise"],
    autonomy: "draft",
    integrations: ["browser"],
    guardrails: ["professional review", "enterprise controls"],
    fit: 72,
    reliability: 78,
    coverage: 58,
    freshness: 62,
    cost: "$$$",
    risk: 3,
    evidence: "Public customer references, vendor claims",
    lastVerified: "2026-05-29",
    color: "#ff4fd8",
    note: "Specialized legal drafting and research; verify scope in private pilots."
  },
  {
    id: "crewai",
    name: "CrewAI",
    company: "Open source",
    category: "Agent framework",
    useCases: ["coding", "research", "enterprise"],
    autonomy: "autonomous",
    integrations: ["browser", "code"],
    guardrails: ["developer-defined", "runtime controls"],
    fit: 69,
    reliability: 63,
    coverage: 74,
    freshness: 81,
    cost: "$",
    risk: 5,
    evidence: "Open-source project, community examples",
    lastVerified: "2026-07-05",
    color: "#b7ff5a",
    note: "Flexible framework; production safety depends on implementation."
  },
  {
    id: "copilotstudio",
    name: "Copilot Studio",
    company: "Microsoft",
    category: "Enterprise orchestration",
    useCases: ["support", "enterprise", "sales"],
    autonomy: "approval",
    integrations: ["email", "calendar", "crm"],
    guardrails: ["tenant controls", "connector governance", "admin review"],
    fit: 83,
    reliability: 81,
    coverage: 72,
    freshness: 78,
    cost: "$$$",
    risk: 3,
    evidence: "Vendor docs, enterprise deployment signals",
    lastVerified: "2026-06-30",
    color: "#8f7cff",
    note: "Strong option for Microsoft-centered organizations."
  },
  {
    id: "manus",
    name: "Manus",
    company: "Monica",
    category: "General agent",
    useCases: ["research", "sales", "coding"],
    autonomy: "autonomous",
    integrations: ["browser", "code"],
    guardrails: ["task environment", "user review"],
    fit: 70,
    reliability: 66,
    coverage: 55,
    freshness: 73,
    cost: "$$",
    risk: 5,
    evidence: "Public demos, user reports",
    lastVerified: "2026-06-14",
    color: "#ffd166",
    note: "Generalist agent profile; requires strong evidence checks before sensitive use."
  }
];

const signals = [
  {
    title: "Agent runtime added approval checkpoints",
    type: "Guardrail",
    date: "Today",
    impact: "High trust impact",
    color: "#5df2a7",
    body: "Approval gates and auditable action logs increase enterprise deployment confidence."
  },
  {
    title: "New CRM connector support",
    type: "Availability",
    date: "2 days ago",
    impact: "Medium fit impact",
    color: "#35e8ff",
    body: "Agent coverage improves for sales and support workflows that depend on account context."
  },
  {
    title: "User reports inconsistent browser task completion",
    type: "Risk",
    date: "5 days ago",
    impact: "Review required",
    color: "#ff6b7a",
    body: "Browser-heavy autonomous tasks should be retested before production enablement."
  },
  {
    title: "Framework release improves multi-agent tracing",
    type: "Benchmark",
    date: "1 week ago",
    impact: "Medium trust impact",
    color: "#b7ff5a",
    body: "Trace visibility makes failures easier to inspect and rollback in custom deployments."
  },
  {
    title: "Enterprise pricing page changed",
    type: "Pricing",
    date: "9 days ago",
    impact: "Procurement impact",
    color: "#ffd166",
    body: "Total cost score should be refreshed before shortlisting at volume."
  },
  {
    title: "New customer support case study",
    type: "Adoption",
    date: "12 days ago",
    impact: "Evidence impact",
    color: "#ff4fd8",
    body: "Adds market proof, but should be separated from verified benchmark behavior."
  }
];

const state = {
  selected: new Set(),
  filters: {
    useCase: "all",
    autonomy: "all",
    risk: 3,
    integrations: []
  },
  sort: "fit",
  stewardOnline: localStorage.getItem("agentfinder-steward") === "true",
  stewardSorted: false,
  signalOffset: 0
};

const els = {
  grid: document.querySelector("#agentGrid"),
  useCase: document.querySelector("#useCaseSelect"),
  autonomy: document.querySelector("#autonomySelect"),
  risk: document.querySelector("#riskRange"),
  integrations: Array.from(document.querySelectorAll(".integration-filter")),
  sort: document.querySelector("#sortSelect"),
  reset: document.querySelector("#resetFilters"),
  drawer: document.querySelector("#compareDrawer"),
  compareList: document.querySelector("#compareList"),
  closeDrawer: document.querySelector("#closeDrawer"),
  briefButton: document.querySelector("#briefButton"),
  briefDialog: document.querySelector("#briefDialog"),
  briefContent: document.querySelector("#briefContent"),
  trackedCount: document.querySelector("#trackedCount"),
  verifiedCount: document.querySelector("#verifiedCount"),
  needsReviewCount: document.querySelector("#needsReviewCount"),
  coverageScore: document.querySelector("#coverageScore"),
  pulseMap: document.querySelector("#pulseMap"),
  miniBars: document.querySelector("#miniBars"),
  signalLanes: document.querySelector("#signalLanes"),
  shuffleSignals: document.querySelector("#shuffleSignals"),
  stewardToggle: document.querySelector("#stewardToggle"),
  stewardDot: document.querySelector("#stewardDot"),
  stewardState: document.querySelector("#stewardState"),
  stewardOutput: document.querySelector("#stewardOutput"),
  runSteward: document.querySelector("#runSteward"),
  applyStewardSort: document.querySelector("#applyStewardSort"),
  datasetRows: document.querySelector("#datasetRows"),
  queueStatus: document.querySelector("#queueStatus"),
  themeButton: document.querySelector("#themeButton"),
  heroSignal: document.querySelector("#heroSignal")
};

function daysSince(dateString) {
  const now = new Date("2026-07-15T12:00:00-04:00");
  const then = new Date(`${dateString}T12:00:00-04:00`);
  return Math.max(0, Math.round((now - then) / 86400000));
}

function autonomyRank(value) {
  return { assist: 1, draft: 2, approval: 3, autonomous: 4 }[value] || 0;
}

function matchesFilters(agent) {
  const useCaseMatch = state.filters.useCase === "all" || agent.useCases.includes(state.filters.useCase);
  const autonomyMatch = state.filters.autonomy === "all" || autonomyRank(agent.autonomy) <= autonomyRank(state.filters.autonomy);
  const riskMatch = agent.risk <= Number(state.filters.risk);
  const integrationMatch = state.filters.integrations.every((item) => agent.integrations.includes(item));
  return useCaseMatch && autonomyMatch && riskMatch && integrationMatch;
}

function scoreAgent(agent) {
  const useCaseBoost = state.filters.useCase !== "all" && agent.useCases.includes(state.filters.useCase) ? 8 : 0;
  const integrationBoost = state.filters.integrations.filter((item) => agent.integrations.includes(item)).length * 3;
  const riskPenalty = Math.max(0, agent.risk - Number(state.filters.risk)) * 12;
  const freshnessPenalty = Math.min(12, daysSince(agent.lastVerified) / 5);
  return Math.round(Math.max(0, Math.min(99, agent.fit + useCaseBoost + integrationBoost - riskPenalty - freshnessPenalty)));
}

function getFilteredAgents() {
  const enriched = agents
    .filter(matchesFilters)
    .map((agent) => ({ ...agent, computedFit: scoreAgent(agent), reviewScore: getReviewScore(agent) }));

  const sorters = {
    fit: (a, b) => b.computedFit - a.computedFit,
    risk: (a, b) => a.risk - b.risk || b.computedFit - a.computedFit,
    coverage: (a, b) => b.coverage - a.coverage,
    freshness: (a, b) => b.freshness - a.freshness,
    steward: (a, b) => b.reviewScore - a.reviewScore
  };

  return enriched.sort(sorters[state.sort] || sorters.fit);
}

function getReviewScore(agent) {
  const stale = daysSince(agent.lastVerified) > 30 ? 25 : 0;
  const weakEvidence = agent.coverage < 65 ? 25 : 0;
  const highRisk = agent.risk >= 4 ? 22 : 0;
  const autonomous = agent.autonomy === "autonomous" ? 10 : 0;
  return stale + weakEvidence + highRisk + autonomous;
}

function riskLabel(risk) {
  if (risk <= 2) return "Low risk";
  if (risk === 3) return "Managed risk";
  return "High oversight";
}

function renderAgents() {
  const list = getFilteredAgents();
  els.grid.innerHTML = "";

  if (!list.length) {
    els.grid.innerHTML = `<div class="glass-surface steward-console"><h3>No agents match this brief</h3><p class="agent-meta">Loosen risk tolerance or remove a required integration.</p></div>`;
    return;
  }

  list.forEach((agent) => {
    const card = document.createElement("article");
    card.className = "agent-card magnetic";
    card.style.setProperty("--agent-color", agent.color);
    card.style.setProperty("--score", agent.computedFit);
    card.dataset.agentId = agent.id;
    card.innerHTML = `
      <div class="card-topline">
        <div class="agent-logo" aria-hidden="true">${initials(agent.name)}</div>
        <div class="fit-score" aria-label="${agent.computedFit} fit score">${agent.computedFit}</div>
      </div>
      <h3>${agent.name}</h3>
      <div class="agent-meta">${agent.company} - ${agent.category}</div>
      <div class="tag-row">
        ${agent.useCases.slice(0, 3).map((tag) => `<span class="tag">${labelize(tag)}</span>`).join("")}
        <span class="tag">${labelize(agent.autonomy)}</span>
      </div>
      <div class="score-line"><span>Reliability</span><progress max="100" value="${agent.reliability}"></progress><strong>${agent.reliability}</strong></div>
      <div class="score-line"><span>Evidence</span><progress max="100" value="${agent.coverage}"></progress><strong>${agent.coverage}</strong></div>
      <p class="agent-meta">${agent.note}</p>
      <div class="card-footer">
        <span class="risk-pill">${riskLabel(agent.risk)}</span>
        <button class="secondary-button compact magnetic compare-button" type="button" data-agent-id="${agent.id}">${state.selected.has(agent.id) ? "Queued" : "Compare"}</button>
      </div>
    `;
    els.grid.appendChild(card);
  });

  attachMotionTargets();
}

function renderMetrics() {
  const verified = agents.filter((agent) => agent.coverage >= 70).length;
  const review = agents.filter((agent) => getReviewScore(agent) >= 35).length;
  const coverage = Math.round(agents.reduce((sum, agent) => sum + agent.coverage, 0) / agents.length);
  els.trackedCount.textContent = agents.length;
  els.verifiedCount.textContent = verified;
  els.needsReviewCount.textContent = review;
  els.coverageScore.textContent = `${coverage}%`;
}

function renderPulse() {
  els.pulseMap.innerHTML = "";
  getFilteredAgents().slice(0, 9).forEach((agent, index) => {
    const node = document.createElement("button");
    node.type = "button";
    node.className = "pulse-node";
    const x = 15 + ((agent.reliability + index * 13) % 72);
    const y = 14 + ((agent.coverage + index * 17) % 70);
    const size = 44 + Math.round(agent.computedFit / 2.8);
    node.style.setProperty("--x", `${x}%`);
    node.style.setProperty("--y", `${y}%`);
    node.style.setProperty("--size", `${size}px`);
    node.style.setProperty("--color", agent.color);
    node.textContent = initials(agent.name);
    node.title = `${agent.name}: ${agent.computedFit} fit`;
    node.addEventListener("click", () => {
      state.selected.add(agent.id);
      renderCompareDrawer();
    });
    els.pulseMap.appendChild(node);
  });

  const dimensions = [
    ["Task fit", average("fit"), "#35e8ff"],
    ["Reliability", average("reliability"), "#b7ff5a"],
    ["Evidence", average("coverage"), "#ff4fd8"],
    ["Freshness", average("freshness"), "#ffd166"]
  ];

  els.miniBars.innerHTML = dimensions.map(([label, value, color]) => `
    <div class="mini-bar" style="--value:${value}%;--color:${color}">
      <span>${label}</span><span></span><strong>${value}</strong>
    </div>
  `).join("");
}

function renderSignals() {
  const rotated = [...signals.slice(state.signalOffset), ...signals.slice(0, state.signalOffset)];
  els.signalLanes.innerHTML = rotated.slice(0, 3).map((signal) => `
    <article class="signal-card glass-surface agent-card magnetic" style="--agent-color:${signal.color}">
      <span class="signal-impact" style="--impact-color:${signal.color}">${signal.type}</span>
      <h3>${signal.title}</h3>
      <time>${signal.date}</time>
      <p>${signal.body}</p>
      <span class="risk-pill">${signal.impact}</span>
    </article>
  `).join("");
  attachMotionTargets();
}

function renderDataset() {
  const rows = [...agents].sort((a, b) => {
    if (state.stewardSorted) return getReviewScore(b) - getReviewScore(a);
    return a.name.localeCompare(b.name);
  });

  els.datasetRows.innerHTML = rows.map((agent) => {
    const score = getReviewScore(agent);
    const review = score >= 55 ? "Priority" : score >= 30 ? "Review" : "Current";
    return `
      <tr>
        <td><strong>${agent.name}</strong><br><span class="agent-meta">${agent.company}</span></td>
        <td>${agent.category}</td>
        <td>${agent.coverage}%</td>
        <td>${riskLabel(agent.risk)}</td>
        <td><span class="risk-pill">${review}</span></td>
      </tr>
    `;
  }).join("");

  els.queueStatus.textContent = state.stewardSorted ? "Steward priority order" : "Manual order";
}

function renderStewardState() {
  els.stewardToggle.checked = state.stewardOnline;
  els.runSteward.disabled = !state.stewardOnline;
  els.applyStewardSort.disabled = !state.stewardOnline;
  els.stewardDot.classList.toggle("online", state.stewardOnline);
  els.stewardState.textContent = state.stewardOnline ? "Online" : "Offline";

  if (!state.stewardOnline) {
    els.stewardOutput.textContent = "Enable Steward mode to inspect the dataset and prepare a review queue.";
  }
}

function runStewardPass() {
  const stale = agents.filter((agent) => daysSince(agent.lastVerified) > 30);
  const weak = agents.filter((agent) => agent.coverage < 65);
  const risky = agents.filter((agent) => agent.risk >= 4);
  const priority = [...agents].sort((a, b) => getReviewScore(b) - getReviewScore(a)).slice(0, 4);

  els.stewardOutput.textContent = [
    "Steward pass complete.",
    "",
    `${stale.length} records have verification older than 30 days.`,
    `${weak.length} records need stronger evidence coverage.`,
    `${risky.length} records need explicit approval and rollback notes before sensitive deployment.`,
    "",
    "Priority queue:",
    ...priority.map((agent, index) => `${index + 1}. ${agent.name}: ${stewardReason(agent)}`)
  ].join("\n");
}

function stewardReason(agent) {
  const reasons = [];
  if (daysSince(agent.lastVerified) > 30) reasons.push("refresh verification date");
  if (agent.coverage < 65) reasons.push("add stronger evidence");
  if (agent.risk >= 4) reasons.push("review autonomy risk");
  if (agent.autonomy === "autonomous") reasons.push("confirm action approvals");
  return reasons.join(", ") || "record is current";
}

function renderCompareDrawer() {
  const selected = agents.filter((agent) => state.selected.has(agent.id));
  els.drawer.classList.toggle("open", selected.length > 0);
  els.drawer.setAttribute("aria-hidden", selected.length ? "false" : "true");
  els.compareList.innerHTML = selected.map((agent) => `
    <div class="compare-item">
      <strong>${agent.name}</strong>
      <small>${agent.category} - ${riskLabel(agent.risk)} - evidence ${agent.coverage}%</small>
      <p class="agent-meta">${agent.note}</p>
    </div>
  `).join("");
  renderAgents();
}

function openBrief() {
  const list = getFilteredAgents().slice(0, 3);
  els.briefContent.innerHTML = `
    <p><strong>Brief:</strong> ${labelize(state.filters.useCase)} workflow, ${labelize(state.filters.autonomy)} autonomy ceiling, risk tolerance ${state.filters.risk}/5.</p>
    <p><strong>Top pick:</strong> ${list[0]?.name || "No matching agent"}${list[0] ? `, with ${list[0].computedFit} fit and ${riskLabel(list[0].risk).toLowerCase()}.` : "."}</p>
    <p><strong>Why:</strong> ${list[0]?.note || "Adjust filters to generate a ranked recommendation."}</p>
    <p><strong>Review next:</strong> ${list.find((agent) => getReviewScore(agent) >= 35)?.name || "No urgent record"} should receive the next evidence check.</p>
  `;
  els.briefDialog.showModal();
}

function attachMotionTargets() {
  document.querySelectorAll(".magnetic, .agent-card").forEach((target) => {
    target.onpointermove = (event) => {
      const rect = target.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const px = x / rect.width;
      const py = y / rect.height;
      target.style.setProperty("--mx", `${px * 100}%`);
      target.style.setProperty("--my", `${py * 100}%`);
      if (target.classList.contains("agent-card")) {
        target.style.setProperty("--ry", `${(px - .5) * 5}deg`);
        target.style.setProperty("--rx", `${-(py - .5) * 5}deg`);
      }
    };
    target.onpointerleave = () => {
      target.style.removeProperty("--rx");
      target.style.removeProperty("--ry");
    };
  });
}

function average(key) {
  return Math.round(agents.reduce((sum, agent) => sum + agent[key], 0) / agents.length);
}

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function labelize(value) {
  if (value === "all") return "any";
  return String(value).replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function syncFilters() {
  state.filters.useCase = els.useCase.value;
  state.filters.autonomy = els.autonomy.value;
  state.filters.risk = Number(els.risk.value);
  state.filters.integrations = els.integrations.filter((box) => box.checked).map((box) => box.value);
  state.sort = els.sort.value;
  state.stewardSorted = false;
  renderAgents();
  renderPulse();
  renderDataset();
  const top = getFilteredAgents()[0];
  els.heroSignal.textContent = top ? top.computedFit : "--";
}

function bindEvents() {
  [els.useCase, els.autonomy, els.risk, els.sort, ...els.integrations].forEach((control) => {
    control.addEventListener("input", syncFilters);
    control.addEventListener("change", syncFilters);
  });

  els.reset.addEventListener("click", () => {
    els.useCase.value = "all";
    els.autonomy.value = "all";
    els.risk.value = 3;
    els.sort.value = "fit";
    els.integrations.forEach((box) => { box.checked = false; });
    syncFilters();
  });

  els.grid.addEventListener("click", (event) => {
    const button = event.target.closest(".compare-button");
    if (!button) return;
    const id = button.dataset.agentId;
    if (state.selected.has(id)) state.selected.delete(id);
    else state.selected.add(id);
    renderCompareDrawer();
  });

  document.querySelectorAll("[data-focus-agent]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selected.add(button.dataset.focusAgent);
      renderCompareDrawer();
    });
  });

  els.closeDrawer.addEventListener("click", () => {
    state.selected.clear();
    renderCompareDrawer();
  });

  els.briefButton.addEventListener("click", openBrief);

  els.shuffleSignals.addEventListener("click", () => {
    state.signalOffset = (state.signalOffset + 1) % signals.length;
    renderSignals();
  });

  els.stewardToggle.addEventListener("change", () => {
    state.stewardOnline = els.stewardToggle.checked;
    localStorage.setItem("agentfinder-steward", String(state.stewardOnline));
    renderStewardState();
  });

  els.runSteward.addEventListener("click", runStewardPass);

  els.applyStewardSort.addEventListener("click", () => {
    state.stewardSorted = true;
    state.sort = "steward";
    els.sort.value = "steward";
    renderDataset();
    renderAgents();
    els.queueStatus.textContent = "Steward priority order";
  });

  els.themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dimmed");
    els.themeButton.textContent = document.body.classList.contains("dimmed") ? "Full glow" : "Dim glow";
  });
}

function observeReveals() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
}

function updateActiveNav() {
  const sections = ["compare", "pulse", "signals", "steward"].map((id) => document.getElementById(id));
  const links = Array.from(document.querySelectorAll(".nav-link"));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach((section) => observer.observe(section));
}

function init() {
  bindEvents();
  renderMetrics();
  renderAgents();
  renderPulse();
  renderSignals();
  renderDataset();
  renderStewardState();
  observeReveals();
  updateActiveNav();
}

init();
