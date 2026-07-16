const sourceById = new Map(SOURCE_CATALOG.map((source) => [source.id, source]));

const state = {
  filters: {
    search: "",
    useCase: "all",
    category: "all",
    autonomy: "all",
    deployment: "all"
  },
  sort: "fit",
  visibleCount: 12,
  selected: new Set(),
  stewardOnline: localStorage.getItem("agentfinder-steward") === "true",
  stewardSorted: false,
  theme: document.documentElement.dataset.theme === "light" ? "light" : "dark"
};

const els = {
  globalSearch: document.querySelector("#globalSearch"),
  agentSearch: document.querySelector("#agentSearch"),
  useCase: document.querySelector("#useCaseSelect"),
  autonomy: document.querySelector("#autonomySelect"),
  deployment: document.querySelector("#deploymentSelect"),
  sort: document.querySelector("#sortSelect"),
  resetFilters: document.querySelector("#resetFilters"),
  categoryTabs: Array.from(document.querySelectorAll(".category-tab")),
  agentGrid: document.querySelector("#agentGrid"),
  resultCount: document.querySelector("#resultCount"),
  trackedCount: document.querySelector("#trackedCount"),
  navAgentCount: document.querySelector("#navAgentCount"),
  reviewCount: document.querySelector("#reviewCount"),
  loadMore: document.querySelector("#loadMoreButton"),
  pulseNodes: document.querySelector("#pulseNodes"),
  benchmarkCards: document.querySelector("#benchmarkCards"),
  sourceLedger: document.querySelector("#sourceLedger"),
  stewardToggle: document.querySelector("#stewardToggle"),
  stewardModeLabel: document.querySelector("#stewardModeLabel"),
  stewardNavDot: document.querySelector("#stewardNavDot"),
  stewardDot: document.querySelector("#stewardDot"),
  stewardOutput: document.querySelector("#stewardOutput"),
  stewardTitle: document.querySelector("#consoleTitle"),
  lastRunLabel: document.querySelector("#lastRunLabel"),
  runSteward: document.querySelector("#runSteward"),
  applyStewardSort: document.querySelector("#applyStewardSort"),
  datasetRows: document.querySelector("#datasetRows"),
  queueStatus: document.querySelector("#queueStatus"),
  compareTray: document.querySelector("#compareTray"),
  compareCount: document.querySelector("#compareCount"),
  compareList: document.querySelector("#compareList"),
  closeTray: document.querySelector("#closeTray"),
  agentDialog: document.querySelector("#agentDialog"),
  agentDialogContent: document.querySelector("#agentDialogContent"),
  closeAgentDialog: document.querySelector("#closeAgentDialog"),
  themeButtons: Array.from(document.querySelectorAll("[data-theme-toggle]")),
  themeColor: document.querySelector('meta[name="theme-color"]'),
  mobileMenuButton: document.querySelector("#mobileMenuButton"),
  sideRail: document.querySelector("#sideRail"),
  railProgress: document.querySelector("#railProgress"),
  heroPanel: document.querySelector("#heroPanel"),
  toast: document.querySelector("#toast")
};

let toastTimer;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function labelize(value) {
  return String(value)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function autonomyRank(value) {
  return { assist: 1, approval: 2, autonomous: 3 }[value] || 99;
}

function sourceStrength(agent) {
  const weight = { mit: 4, "aa-coding": 4, "agents-list": 2 };
  return agent.sources.reduce((total, sourceId) => total + (weight[sourceId] || 1), 0);
}

function matchesFilters(agent) {
  const query = state.filters.search.trim().toLowerCase();
  const haystack = [agent.name, agent.company, agent.category, agent.note, ...agent.useCases, ...agent.integrations]
    .join(" ")
    .toLowerCase();
  const searchMatch = !query || haystack.includes(query);
  const useCaseMatch = state.filters.useCase === "all" || agent.useCases.includes(state.filters.useCase);
  const categoryMatch = state.filters.category === "all" || agent.category === state.filters.category;
  const autonomyMatch = state.filters.autonomy === "all" || autonomyRank(agent.autonomy) <= autonomyRank(state.filters.autonomy);
  const deploymentMatch = state.filters.deployment === "all" || agent.deployment === state.filters.deployment;
  return searchMatch && useCaseMatch && categoryMatch && autonomyMatch && deploymentMatch;
}

function scoreAgent(agent) {
  let score = 58;
  score += state.filters.useCase === "all" ? 8 : 22;
  score += state.filters.category === "all" ? 4 : 10;
  score += state.filters.autonomy === "all" ? 4 : 8;
  score += state.filters.deployment === "all" ? 4 : 9;
  score += Math.min(10, sourceStrength(agent));
  if (agent.autonomy === "autonomous") score -= 3;
  return Math.max(0, Math.min(99, Math.round(score)));
}

function stewardScore(agent) {
  let score = 0;
  if (agent.sources.length === 1) score += 25;
  if (agent.sources.every((source) => source === "agents-list")) score += 22;
  if (!agent.sources.includes("mit") && !agent.sources.includes("aa-coding")) score += 12;
  if (agent.autonomy === "autonomous") score += 18;
  if (agent.category === "framework") score += 8;
  return score;
}

function getRankedAgents() {
  const enriched = AGENT_DATA
    .filter(matchesFilters)
    .map((agent) => ({ ...agent, match: scoreAgent(agent), review: stewardScore(agent) }));

  const sorters = {
    fit: (a, b) => b.match - a.match || b.sources.length - a.sources.length || a.name.localeCompare(b.name),
    evidence: (a, b) => sourceStrength(b) - sourceStrength(a) || a.name.localeCompare(b.name),
    name: (a, b) => a.name.localeCompare(b.name),
    steward: (a, b) => b.review - a.review || a.name.localeCompare(b.name)
  };

  return enriched.sort(sorters[state.sort] || sorters.fit);
}

function sourcePills(agent) {
  return agent.sources.map((sourceId) => {
    const source = sourceById.get(sourceId);
    return `<span class="source-pill" style="--source-color:${source.color}" title="${escapeHtml(source.name)}">${escapeHtml(source.short)}</span>`;
  }).join("");
}

function renderMetrics() {
  const review = AGENT_DATA.filter((agent) => stewardScore(agent) >= 45).length;
  els.trackedCount.textContent = AGENT_DATA.length;
  els.navAgentCount.textContent = AGENT_DATA.length;
  els.reviewCount.textContent = review;
}

function renderAgents() {
  const ranked = getRankedAgents();
  const visible = ranked.slice(0, state.visibleCount);
  els.resultCount.textContent = ranked.length;
  els.agentGrid.innerHTML = "";

  if (!ranked.length) {
    els.agentGrid.innerHTML = `
      <div class="empty-state">
        <h3>No agents match this brief</h3>
        <p>Reset a control or broaden the deployment model.</p>
        <button class="quiet-command pressable" type="button" data-action="reset">Reset filters</button>
      </div>`;
    els.loadMore.hidden = true;
    return;
  }

  els.agentGrid.innerHTML = visible.map((agent, index) => `
    <article class="agent-card" data-agent-id="${agent.id}" style="--agent-color:${agent.accent}">
      <div class="agent-topline">
        <div class="agent-identity">
          <span class="agent-avatar" aria-hidden="true">${initials(agent.name)}</span>
          <span class="agent-rank">${String(index + 1).padStart(2, "0")}</span>
        </div>
        <span class="tag">${labelize(agent.category)}</span>
      </div>
      <h3>${escapeHtml(agent.name)}</h3>
      <p class="agent-company">${escapeHtml(agent.company)} / ${labelize(agent.deployment)}</p>
      <p class="agent-note">${escapeHtml(agent.note)}</p>
      <div class="tag-row">
        ${agent.useCases.slice(0, 3).map((item) => `<span class="tag">${labelize(item)}</span>`).join("")}
        <span class="tag">${labelize(agent.autonomy)}</span>
      </div>
      <div class="source-row">${sourcePills(agent)}</div>
      <div class="agent-footer">
        <div class="match-score" title="Scenario match, not an external benchmark score"><strong>${agent.match}</strong><span>% match</span></div>
        <div class="card-actions">
          <button class="card-action" type="button" data-action="profile" data-agent-id="${agent.id}">Profile</button>
          <button class="card-action ${state.selected.has(agent.id) ? "selected" : ""}" type="button" data-action="compare" data-agent-id="${agent.id}">${state.selected.has(agent.id) ? "Queued" : "Compare"}</button>
        </div>
      </div>
    </article>`).join("");

  els.loadMore.hidden = visible.length >= ranked.length;
  attachCardMotion();
}

function bounded(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function hashNumber(value) {
  return Array.from(value).reduce((total, character) => (total * 31 + character.charCodeAt(0)) % 997, 17);
}

function renderPulse() {
  const ranked = getRankedAgents().slice(0, 16);
  els.pulseNodes.innerHTML = ranked.map((agent, index) => {
    const jitter = hashNumber(agent.id);
    const x = bounded(12 + ((agent.match - 70) / 29) * 75 + (jitter % 7), 10, 90);
    const y = bounded(82 - sourceStrength(agent) * 7 + ((jitter % 9) - 4), 14, 84);
    const size = bounded(42 + agent.sources.length * 8 + Math.round((agent.match - 75) / 4), 42, 66);
    return `<button
      class="pulse-node"
      type="button"
      data-agent-id="${agent.id}"
      aria-label="Open ${escapeHtml(agent.name)} profile, ${agent.match} percent scenario match"
      title="${escapeHtml(agent.name)} / ${agent.match}% match / ${agent.sources.length} source${agent.sources.length === 1 ? "" : "s"}"
      style="--x:${x}%;--y:${y}%;--size:${size}px;--node-color:${agent.accent};--delay:${index * 35}ms">${initials(agent.name)}</button>`;
  }).join("");

  const benchmarkSources = SOURCE_CATALOG.filter((source) => ["aa-agentic", "aa-coding"].includes(source.id));
  els.benchmarkCards.innerHTML = benchmarkSources.map((source) => `
    <article class="benchmark-card" style="--source-color:${source.color}">
      <span>${escapeHtml(source.type)}</span>
      <h3>${escapeHtml(source.name)}</h3>
      <strong>${escapeHtml(source.metric)}</strong>
      <p>${escapeHtml(source.detail)}</p>
      <a href="${source.href}" target="_blank" rel="noreferrer" aria-label="Open ${escapeHtml(source.name)}"></a>
    </article>`).join("");
}

function renderSourceLedger() {
  els.sourceLedger.innerHTML = SOURCE_CATALOG.map((source) => `
    <article class="ledger-row reveal" style="--source-color:${source.color}">
      <span class="ledger-badge" aria-hidden="true">${escapeHtml(source.short)}</span>
      <div><h3>${escapeHtml(source.name)}</h3><small>${escapeHtml(source.type)}</small></div>
      <div><span class="ledger-type">Coverage</span><p class="ledger-metric">${escapeHtml(source.metric)}</p></div>
      <p>${escapeHtml(source.detail)}</p>
      <a href="${source.href}" target="_blank" rel="noreferrer">Open source</a>
    </article>`).join("");
}

function priorityFor(agent) {
  const score = stewardScore(agent);
  if (score >= 55) return ["High", "high"];
  if (score >= 35) return ["Review", "medium"];
  return ["Current", "low"];
}

function renderDataset() {
  const rows = [...AGENT_DATA].sort((a, b) => {
    if (state.stewardSorted) return stewardScore(b) - stewardScore(a) || a.name.localeCompare(b.name);
    return a.name.localeCompare(b.name);
  }).slice(0, 14);

  els.datasetRows.innerHTML = rows.map((agent) => {
    const [label, className] = priorityFor(agent);
    const sourceNames = agent.sources.map((sourceId) => sourceById.get(sourceId).short).join(" + ");
    return `<tr>
      <td><strong>${escapeHtml(agent.name)}</strong><small>${escapeHtml(agent.company)}</small></td>
      <td>${agent.sources.length} / ${escapeHtml(sourceNames)}</td>
      <td>${labelize(agent.autonomy)}</td>
      <td><span class="priority-pill ${className}">${label}</span></td>
    </tr>`;
  }).join("");

  els.queueStatus.textContent = state.stewardSorted ? "Steward priority" : "Manual order";
}

function renderStewardState() {
  els.stewardToggle.checked = state.stewardOnline;
  els.stewardModeLabel.textContent = state.stewardOnline ? "On" : "Off";
  els.stewardTitle.textContent = state.stewardOnline ? "Steward online" : "Steward offline";
  els.stewardDot.classList.toggle("online", state.stewardOnline);
  els.stewardNavDot.classList.toggle("online", state.stewardOnline);
  els.runSteward.disabled = !state.stewardOnline;
  els.applyStewardSort.disabled = !state.stewardOnline;

  if (!state.stewardOnline) {
    els.stewardOutput.textContent = "Enable Data Steward to prepare a source-quality review queue.";
    els.lastRunLabel.textContent = "No run this session";
  }
}

function stewardReason(agent) {
  const reasons = [];
  if (agent.sources.length === 1) reasons.push("add a second source");
  if (agent.sources.every((source) => source === "agents-list")) reasons.push("verify directory listing");
  if (agent.autonomy === "autonomous") reasons.push("review control claims");
  if (agent.category === "framework") reasons.push("separate framework from product");
  return reasons.join(", ") || "record is current";
}

function runStewardPass() {
  const originalText = els.runSteward.textContent;
  els.runSteward.disabled = true;
  els.runSteward.textContent = "Reviewing...";

  window.setTimeout(() => {
    const thin = AGENT_DATA.filter((agent) => agent.sources.length === 1);
    const multi = AGENT_DATA.filter((agent) => agent.sources.length > 1);
    const autonomous = AGENT_DATA.filter((agent) => agent.autonomy === "autonomous");
    const directoryOnly = AGENT_DATA.filter((agent) => agent.sources.every((source) => source === "agents-list"));
    const priority = [...AGENT_DATA].sort((a, b) => stewardScore(b) - stewardScore(a)).slice(0, 5);

    els.stewardOutput.textContent = [
      "SOURCE REVIEW COMPLETE",
      "",
      `${thin.length} records currently rely on one research surface.`,
      `${multi.length} records have multi-source coverage.`,
      `${autonomous.length} records need explicit control-model review.`,
      `${directoryOnly.length} directory-only records need primary verification.`,
      "",
      "NEXT RESEARCH PASS",
      ...priority.map((agent, index) => `${index + 1}. ${agent.name}: ${stewardReason(agent)}`)
    ].join("\n");
    els.lastRunLabel.textContent = "Ran just now";
    els.runSteward.textContent = originalText;
    els.runSteward.disabled = false;
    showToast("Steward review complete");
  }, 620);
}

function fitRationale(agent) {
  const reasons = [];
  if (state.filters.useCase !== "all") reasons.push(`${labelize(state.filters.useCase)} workflow match`);
  if (state.filters.category !== "all") reasons.push(`${labelize(agent.category)} category`);
  if (state.filters.autonomy !== "all") reasons.push(`${labelize(agent.autonomy)} control model`);
  if (state.filters.deployment !== "all") reasons.push(`${labelize(agent.deployment)} deployment`);
  reasons.push(`${agent.sources.length} linked research source${agent.sources.length === 1 ? "" : "s"}`);
  return reasons.join(" / ");
}

function openAgentProfile(agentId) {
  const agent = AGENT_DATA.find((item) => item.id === agentId);
  if (!agent) return;
  const match = scoreAgent(agent);
  els.agentDialogContent.innerHTML = `
    <div class="profile-header" style="--agent-color:${agent.accent}">
      <span class="agent-avatar" aria-hidden="true">${initials(agent.name)}</span>
      <div><h2>${escapeHtml(agent.name)}</h2><p>${escapeHtml(agent.company)} / ${labelize(agent.category)}</p></div>
      <div class="profile-match"><strong>${match}</strong><span>% scenario match</span></div>
    </div>
    <p class="profile-summary">${escapeHtml(agent.note)}</p>
    <div class="profile-grid">
      <div><span>Control model</span><strong>${labelize(agent.autonomy)}</strong></div>
      <div><span>Deployment</span><strong>${labelize(agent.deployment)}</strong></div>
      <div><span>Research depth</span><strong>${agent.sources.length} linked source${agent.sources.length === 1 ? "" : "s"}</strong></div>
      <div><span>Use cases</span><strong>${agent.useCases.map(labelize).join(", ")}</strong></div>
      <div><span>Interfaces</span><strong>${agent.integrations.map(labelize).join(", ")}</strong></div>
      <div><span>Match rationale</span><strong>${escapeHtml(fitRationale(agent))}</strong></div>
    </div>
    <div class="profile-sources">
      <h3>Linked evidence</h3>
      ${agent.sources.map((sourceId) => {
        const source = sourceById.get(sourceId);
        return `<div class="profile-source"><span>${escapeHtml(source.name)} / checked Jul 16, 2026</span><a href="${source.href}" target="_blank" rel="noreferrer">Open</a></div>`;
      }).join("")}
    </div>
    <div class="console-actions" style="margin-top:22px">
      <button class="primary-action pressable" type="button" data-action="dialog-compare" data-agent-id="${agent.id}">${state.selected.has(agent.id) ? "Remove from compare" : "Add to compare"}</button>
    </div>`;
  els.agentDialog.showModal();
}

function renderCompareTray() {
  const selectedAgents = AGENT_DATA.filter((agent) => state.selected.has(agent.id));
  els.compareTray.classList.toggle("open", selectedAgents.length > 0);
  els.compareTray.setAttribute("aria-hidden", selectedAgents.length ? "false" : "true");
  els.compareCount.textContent = `${selectedAgents.length} of 4 selected`;
  els.compareList.innerHTML = selectedAgents.map((agent) => `
    <button class="compare-item" type="button" data-agent-id="${agent.id}">
      <span><strong>${escapeHtml(agent.name)}</strong><small>${labelize(agent.autonomy)} / ${agent.sources.length} source${agent.sources.length === 1 ? "" : "s"}</small></span>
      <span class="compare-score">${scoreAgent(agent)}</span>
    </button>`).join("");
}

function toggleCompare(agentId) {
  if (state.selected.has(agentId)) {
    state.selected.delete(agentId);
  } else if (state.selected.size >= 4) {
    showToast("Compare up to four agents at a time");
    return;
  } else {
    state.selected.add(agentId);
  }
  renderAgents();
  renderCompareTray();
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add("show");
  toastTimer = window.setTimeout(() => els.toast.classList.remove("show"), 2200);
}

function applyTheme(theme, announce = false) {
  state.theme = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = state.theme;
  localStorage.setItem("agentfinder-theme", state.theme);
  els.themeColor.setAttribute("content", state.theme === "light" ? "#f4f7fc" : "#070810");

  els.themeButtons.forEach((button) => {
    const lightIsActive = state.theme === "light";
    const nextTheme = lightIsActive ? "dark" : "light";
    const compact = button.classList.contains("compact-theme");
    button.setAttribute("aria-pressed", String(lightIsActive));
    button.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
    button.querySelector(".theme-toggle-text").textContent = compact ? labelize(nextTheme) : `${labelize(nextTheme)} mode`;
  });

  if (announce) showToast(`${labelize(state.theme)} mode enabled`);
}

function syncFilters(options = {}) {
  state.filters.search = els.agentSearch.value;
  state.filters.useCase = els.useCase.value;
  state.filters.autonomy = els.autonomy.value;
  state.filters.deployment = els.deployment.value;
  state.sort = els.sort.value;
  state.visibleCount = 12;
  if (!options.keepStewardSort) state.stewardSorted = false;
  renderAgents();
  renderPulse();
  renderCompareTray();
}

function resetFilters() {
  els.globalSearch.value = "";
  els.agentSearch.value = "";
  els.useCase.value = "all";
  els.autonomy.value = "all";
  els.deployment.value = "all";
  els.sort.value = "fit";
  state.filters.category = "all";
  els.categoryTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.category === "all"));
  syncFilters();
}

function attachCardMotion() {
  if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".agent-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const px = x / rect.width;
      const py = y / rect.height;
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
      card.style.setProperty("--ry", `${(px - 0.5) * 4}deg`);
      card.style.setProperty("--rx", `${-(py - 0.5) * 4}deg`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    });
  });
}

function observeReveals() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

function observeSections() {
  const links = Array.from(document.querySelectorAll(".rail-link"));
  const sections = links.map((link) => document.getElementById(link.dataset.section)).filter(Boolean);
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    links.forEach((link) => link.classList.toggle("active", link.dataset.section === visible.target.id));
  }, { rootMargin: "-30% 0px -58% 0px", threshold: [0, 0.1, 0.4] });
  sections.forEach((section) => observer.observe(section));
}

function updateScrollProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  els.railProgress.style.transform = `scaleX(${bounded(progress, 0, 1)})`;
}

function bindEvents() {
  [els.agentSearch, els.useCase, els.autonomy, els.deployment, els.sort].forEach((control) => {
    control.addEventListener("input", () => syncFilters());
    control.addEventListener("change", () => syncFilters());
  });

  els.globalSearch.addEventListener("input", () => {
    els.agentSearch.value = els.globalSearch.value;
    syncFilters();
  });

  els.globalSearch.addEventListener("keydown", (event) => {
    if (event.key === "Enter") document.querySelector("#compare").scrollIntoView({ behavior: "smooth" });
  });

  els.categoryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.filters.category = tab.dataset.category;
      els.categoryTabs.forEach((item) => item.classList.toggle("active", item === tab));
      state.visibleCount = 12;
      renderAgents();
      renderPulse();
    });
  });

  els.resetFilters.addEventListener("click", resetFilters);
  els.loadMore.addEventListener("click", () => {
    state.visibleCount += 6;
    renderAgents();
  });

  els.agentGrid.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]");
    if (!action) return;
    if (action.dataset.action === "reset") resetFilters();
    if (action.dataset.action === "profile") openAgentProfile(action.dataset.agentId);
    if (action.dataset.action === "compare") toggleCompare(action.dataset.agentId);
  });

  els.pulseNodes.addEventListener("click", (event) => {
    const node = event.target.closest("[data-agent-id]");
    if (node) openAgentProfile(node.dataset.agentId);
  });

  els.compareList.addEventListener("click", (event) => {
    const item = event.target.closest("[data-agent-id]");
    if (item) openAgentProfile(item.dataset.agentId);
  });

  els.closeTray.addEventListener("click", () => {
    state.selected.clear();
    renderAgents();
    renderCompareTray();
  });

  els.closeAgentDialog.addEventListener("click", () => els.agentDialog.close());
  els.agentDialog.addEventListener("click", (event) => {
    if (event.target === els.agentDialog) els.agentDialog.close();
    const button = event.target.closest("[data-action='dialog-compare']");
    if (!button) return;
    toggleCompare(button.dataset.agentId);
    button.textContent = state.selected.has(button.dataset.agentId) ? "Remove from compare" : "Add to compare";
  });

  els.stewardToggle.addEventListener("change", () => {
    state.stewardOnline = els.stewardToggle.checked;
    localStorage.setItem("agentfinder-steward", String(state.stewardOnline));
    renderStewardState();
    showToast(state.stewardOnline ? "Data Steward enabled" : "Data Steward disabled");
  });

  els.runSteward.addEventListener("click", runStewardPass);
  els.applyStewardSort.addEventListener("click", () => {
    state.stewardSorted = true;
    state.sort = "steward";
    els.sort.value = "steward";
    renderDataset();
    renderAgents();
    renderPulse();
    showToast("Steward priority applied");
  });

  els.themeButtons.forEach((button) => {
    button.addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark", true));
  });

  els.mobileMenuButton.addEventListener("click", () => {
    const isOpen = els.sideRail.classList.toggle("open");
    els.mobileMenuButton.setAttribute("aria-expanded", String(isOpen));
    els.mobileMenuButton.textContent = isOpen ? "Close" : "Menu";
  });

  document.querySelectorAll(".rail-link").forEach((link) => {
    link.addEventListener("click", () => {
      els.sideRail.classList.remove("open");
      els.mobileMenuButton.setAttribute("aria-expanded", "false");
      els.mobileMenuButton.textContent = "Menu";
    });
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;
    if (event.key === "/" && !isTyping) {
      event.preventDefault();
      els.globalSearch.focus();
    }
    if (event.key === "Escape") {
      els.sideRail.classList.remove("open");
      els.mobileMenuButton.setAttribute("aria-expanded", "false");
      els.mobileMenuButton.textContent = "Menu";
    }
  });

  if (!window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) {
    document.addEventListener("pointermove", (event) => {
      document.documentElement.style.setProperty("--cursor-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${event.clientY}px`);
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

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
}

function init() {
  applyTheme(state.theme);
  bindEvents();
  renderMetrics();
  renderAgents();
  renderPulse();
  renderSourceLedger();
  renderDataset();
  renderStewardState();
  renderCompareTray();
  observeReveals();
  observeSections();
  updateScrollProgress();
}

init();
