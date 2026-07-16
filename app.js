const platformById = new Map(PLATFORM_DATA.map((platformItem) => [platformItem.id, platformItem]));
const featuredPlatformIds = [
  "openai-frontier",
  "gemini-enterprise",
  "microsoft-agent-platform",
  "aws-agentcore",
  "agentforce",
  "servicenow-ai-agents",
  "watsonx-orchestrate",
  "langchain-platform",
  "n8n",
  "uipath-agentic-automation",
  "cloudflare-agents",
  "voiceflow"
];

const state = {
  filters: {
    search: "",
    specialty: "all",
    category: "all",
    builder: "all",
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
  platformSearch: document.querySelector("#platformSearch"),
  specialty: document.querySelector("#specialtySelect"),
  builder: document.querySelector("#builderSelect"),
  deployment: document.querySelector("#deploymentSelect"),
  sort: document.querySelector("#sortSelect"),
  resetFilters: document.querySelector("#resetFilters"),
  categoryTabs: Array.from(document.querySelectorAll(".category-tab")),
  platformGrid: document.querySelector("#platformGrid"),
  resultCount: document.querySelector("#resultCount"),
  trackedCount: document.querySelector("#trackedCount"),
  navPlatformCount: document.querySelector("#navPlatformCount"),
  reviewCount: document.querySelector("#reviewCount"),
  loadMore: document.querySelector("#loadMoreButton"),
  pulseNodes: document.querySelector("#pulseNodes"),
  landscapeCards: document.querySelector("#landscapeCards"),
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
  platformDialog: document.querySelector("#platformDialog"),
  platformDialogContent: document.querySelector("#platformDialogContent"),
  closePlatformDialog: document.querySelector("#closePlatformDialog"),
  themeButtons: Array.from(document.querySelectorAll("[data-theme-toggle]")),
  themeColor: document.querySelector('meta[name="theme-color"]'),
  mobileMenuButton: document.querySelector("#mobileMenuButton"),
  sideRail: document.querySelector("#sideRail"),
  railProgress: document.querySelector("#railProgress"),
  heroPanel: document.querySelector("#heroPanel"),
  cursorLight: document.querySelector("#cursorLight"),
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
  const specialtyMatch = state.filters.specialty === "all" || platformItem.specialties.includes(state.filters.specialty);
  const categoryMatch = state.filters.category === "all" || platformItem.category === state.filters.category;
  const builderMatch = state.filters.builder === "all" || platformItem.builder === state.filters.builder;
  const deploymentMatch = state.filters.deployment === "all" || platformItem.deployment === state.filters.deployment;
  return searchMatch && specialtyMatch && categoryMatch && builderMatch && deploymentMatch;
}

function scorePlatform(platformItem) {
  let score = 61 + Math.min(16, evidenceScore(platformItem));
  const featuredIndex = featuredPlatformIds.indexOf(platformItem.id);
  if (featuredIndex >= 0) score += Math.max(1, 4 - Math.floor(featuredIndex / 3));
  if (state.filters.specialty !== "all") score += 9;
  if (state.filters.category !== "all") score += 6;
  if (state.filters.builder !== "all") score += 6;
  if (state.filters.deployment !== "all") score += 6;
  if (state.filters.search) score += 3;
  if (platformItem.deployment === "hybrid") score += 1;
  return Math.max(0, Math.min(99, Math.round(score)));
}

function stewardScore(platformItem) {
  let score = 0;
  if (!platformItem.docsUrl) score += 34;
  if (!platformItem.pricingUrl) score += 30;
  if (/contact sales|by quote/i.test(platformItem.pricing)) score += 22;
  if (platformItem.priceTier === "enterprise") score += 8;
  if (platformItem.products.length < 4) score += 9;
  if (platformItem.notableAgents.length < 3) score += 12;
  if (new Set(evidenceLinks(platformItem)).size < 3) score += 14;
  return score;
}

function getRankedPlatforms() {
  const enriched = PLATFORM_DATA
    .filter(matchesFilters)
    .map((platformItem) => ({
      ...platformItem,
      match: scorePlatform(platformItem),
      review: stewardScore(platformItem)
    }));

  const sorters = {
    fit: (a, b) => b.match - a.match || evidenceScore(b) - evidenceScore(a) || a.name.localeCompare(b.name),
    evidence: (a, b) => evidenceScore(b) - evidenceScore(a) || a.name.localeCompare(b.name),
    name: (a, b) => a.name.localeCompare(b.name),
    steward: (a, b) => b.review - a.review || a.name.localeCompare(b.name)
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
  const review = PLATFORM_DATA.filter((platformItem) => stewardScore(platformItem) >= 28).length;
  els.trackedCount.textContent = PLATFORM_DATA.length;
  els.navPlatformCount.textContent = PLATFORM_DATA.length;
  els.reviewCount.textContent = review;
}

function renderPlatforms() {
  const ranked = getRankedPlatforms();
  const visible = ranked.slice(0, state.visibleCount);
  els.resultCount.textContent = ranked.length;

  if (!ranked.length) {
    els.platformGrid.innerHTML = `
      <div class="empty-state">
        <h3>No platforms match this brief</h3>
        <p>Broaden a builder or deployment requirement to reopen the field.</p>
        <button class="quiet-command pressable" type="button" data-action="reset">Reset filters</button>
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
        <span class="tag">${labelize(platformItem.category)}</span>
      </div>
      <h3>${escapeHtml(platformItem.name)}</h3>
      <p class="agent-company">${escapeHtml(platformItem.company)} / ${labelize(platformItem.deployment)} / ${labelize(platformItem.builder)}</p>
      <p class="agent-note">${escapeHtml(platformItem.description)}</p>
      <div class="tag-row specialty-row">
        ${platformItem.specialties.slice(0, 3).map((item) => `<span class="tag">${labelize(item)}</span>`).join("")}
      </div>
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
        <div class="match-score" title="Requirement match, not an external benchmark score"><strong>${platformItem.match}</strong><span>% fit</span></div>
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

function hashNumber(value) {
  return Array.from(value).reduce((total, character) => (total * 31 + character.charCodeAt(0)) % 997, 17);
}

function renderPulse() {
  const ranked = getRankedPlatforms().slice(0, 18);
  els.pulseNodes.innerHTML = ranked.map((platformItem, index) => {
    const jitter = hashNumber(platformItem.id);
    const x = bounded(10 + ((platformItem.match - 68) / 31) * 78 + (jitter % 5), 10, 91);
    const y = bounded(84 - evidenceScore(platformItem) * 4.2 + ((jitter % 9) - 4), 14, 84);
    const size = bounded(42 + evidenceLinks(platformItem).length * 6 + platformItem.products.length, 46, 66);
    return `<button
      class="pulse-node"
      type="button"
      data-platform-id="${platformItem.id}"
      aria-label="Open ${escapeHtml(platformItem.name)} profile, ${platformItem.match} percent requirement fit"
      title="${escapeHtml(platformItem.name)} / ${platformItem.match}% fit / ${evidenceLinks(platformItem).length} primary links"
      style="--x:${x}%;--y:${y}%;--size:${size}px;--node-color:${platformItem.accent};--delay:${index * 35}ms">${initials(platformItem.name)}</button>`;
  }).join("");

  const publicPricing = PLATFORM_DATA.filter((platformItem) => !/contact sales|by quote/i.test(platformItem.pricing)).length;
  const selfDeployable = PLATFORM_DATA.filter((platformItem) => ["hybrid", "self-host"].includes(platformItem.deployment)).length;
  const summaries = [
    { type: "Coverage", name: "Platform-first directory", metric: `${PLATFORM_DATA.length} ecosystems`, detail: "Individual agents now live inside their parent platform profile.", color: "#ff5b9d", href: "#compare" },
    { type: "Commercial signal", name: "Pricing visibility", metric: `${publicPricing} readable profiles`, detail: "Public, included, and usage-based pricing is separated from contact-sales offers.", color: "#ffcf4c", href: "#signals" },
    { type: "Deployment signal", name: "Control options", metric: `${selfDeployable} hybrid or self-hosted`, detail: "Deployment fit is tracked separately from builder experience and platform category.", color: "#42e8ce", href: "#compare" }
  ];
  els.landscapeCards.innerHTML = summaries.map((item) => `
    <article class="benchmark-card" style="--source-color:${item.color}">
      <span>${escapeHtml(item.type)}</span>
      <h3>${escapeHtml(item.name)}</h3>
      <strong>${escapeHtml(item.metric)}</strong>
      <p>${escapeHtml(item.detail)}</p>
      <a href="${item.href}" aria-label="Open ${escapeHtml(item.name)}"></a>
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

function priorityFor(platformItem) {
  const score = stewardScore(platformItem);
  if (score >= 38) return ["High", "high"];
  if (score >= 22) return ["Review", "medium"];
  return ["Current", "low"];
}

function renderDataset() {
  const rows = [...PLATFORM_DATA].sort((a, b) => {
    if (state.stewardSorted) return stewardScore(b) - stewardScore(a) || a.name.localeCompare(b.name);
    return a.name.localeCompare(b.name);
  }).slice(0, 14);

  els.datasetRows.innerHTML = rows.map((platformItem) => {
    const [label, className] = priorityFor(platformItem);
    return `<tr>
      <td><strong>${escapeHtml(platformItem.name)}</strong><small>${escapeHtml(platformItem.company)}</small></td>
      <td>${new Set(evidenceLinks(platformItem)).size}/3 primary links</td>
      <td>${labelize(platformItem.priceTier)}</td>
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
    els.stewardOutput.textContent = "Enable Data Steward to prepare a platform-quality review queue.";
  }
}

function stewardReason(platformItem) {
  const reasons = [];
  if (/contact sales|by quote/i.test(platformItem.pricing)) reasons.push("pricing is quote-only");
  if (new Set(evidenceLinks(platformItem)).size < 3) reasons.push("primary links overlap or are missing");
  if (platformItem.products.length < 4) reasons.push("product map is thin");
  if (platformItem.notableAgents.length < 3) reasons.push("agent examples are sparse");
  return reasons.join(", ") || "profile is current";
}

function runStewardReview() {
  if (!state.stewardOnline) return;
  els.runSteward.disabled = true;
  els.stewardOutput.textContent = "Scanning platform records...";

  window.setTimeout(() => {
    const opaque = PLATFORM_DATA.filter((platformItem) => /contact sales|by quote/i.test(platformItem.pricing));
    const publicPricing = PLATFORM_DATA.filter((platformItem) => !/contact sales|by quote/i.test(platformItem.pricing));
    const selfDeployable = PLATFORM_DATA.filter((platformItem) => ["hybrid", "self-host"].includes(platformItem.deployment));
    const topPriority = [...PLATFORM_DATA].sort((a, b) => stewardScore(b) - stewardScore(a)).slice(0, 5);
    els.stewardOutput.textContent = [
      `Review pass complete / ${PLATFORM_DATA.length} platform profiles`,
      "",
      `Pricing readable: ${publicPricing.length}`,
      `Quote-only pricing: ${opaque.length}`,
      `Hybrid or self-hosted: ${selfDeployable.length}`,
      "",
      "Next source pass:",
      ...topPriority.map((platformItem, index) => `${index + 1}. ${platformItem.name}: ${stewardReason(platformItem)}`)
    ].join("\n");
    els.lastRunLabel.textContent = "Run completed just now";
    els.runSteward.disabled = false;
    showToast("Platform review queue refreshed");
  }, 520);
}

function requirementReasons(platformItem) {
  const reasons = [];
  if (state.filters.specialty !== "all") reasons.push(`${labelize(state.filters.specialty)} specialty`);
  if (state.filters.category !== "all") reasons.push(`${labelize(platformItem.category)} platform type`);
  if (state.filters.builder !== "all") reasons.push(`${labelize(platformItem.builder)} builder`);
  if (state.filters.deployment !== "all") reasons.push(`${labelize(platformItem.deployment)} deployment`);
  reasons.push(`${new Set(evidenceLinks(platformItem)).size}/3 primary links`);
  return reasons;
}

function sourceLink(label, href, detail) {
  if (!href) return "";
  return `<div class="profile-source"><span><strong>${escapeHtml(label)}</strong><small>${escapeHtml(detail)}</small></span><a href="${href}" target="_blank" rel="noreferrer">Open</a></div>`;
}

function openPlatformProfile(platformId) {
  const platformItem = platformById.get(platformId);
  if (!platformItem) return;
  const match = scorePlatform(platformItem);
  els.platformDialogContent.innerHTML = `
    <div class="profile-header">
      ${logoMarkup(platformItem, "profile")}
      <div><h2>${escapeHtml(platformItem.name)}</h2><p>${escapeHtml(platformItem.company)} / Checked ${escapeHtml(platformItem.lastChecked)}</p></div>
      <div class="profile-match"><strong>${match}</strong><span>% fit</span></div>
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
    <div class="profile-fit"><span>Why it fits</span><p>${requirementReasons(platformItem).map(escapeHtml).join(" / ")}</p></div>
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

  if (announce) showToast(`${labelize(state.theme)} mode enabled`);
}

function applyFilters(options = {}) {
  state.filters.search = els.platformSearch.value;
  state.filters.specialty = els.specialty.value;
  state.filters.builder = els.builder.value;
  state.filters.deployment = els.deployment.value;
  state.sort = els.sort.value;
  state.visibleCount = 12;
  if (!options.keepStewardSort) state.stewardSorted = false;
  renderPlatforms();
  renderPulse();
  renderDataset();
}

function resetFilters() {
  els.platformSearch.value = "";
  els.globalSearch.value = "";
  els.specialty.value = "all";
  els.builder.value = "all";
  els.deployment.value = "all";
  els.sort.value = "fit";
  state.filters.category = "all";
  els.categoryTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.category === "all"));
  applyFilters();
  showToast("Platform filters reset");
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

function setupScrollUI() {
  const railLinks = Array.from(document.querySelectorAll(".rail-link"));
  const sections = railLinks.map((link) => document.getElementById(link.dataset.section)).filter(Boolean);
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    railLinks.forEach((link) => link.classList.toggle("active", link.dataset.section === visible.target.id));
  }, { threshold: [0.25, 0.55], rootMargin: "-12% 0px -35% 0px" });
  sections.forEach((section) => sectionObserver.observe(section));

  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    els.railProgress.style.width = `${bounded(progress * 100, 0, 100)}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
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

function bindEvents() {
  els.platformSearch.addEventListener("input", () => {
    els.globalSearch.value = els.platformSearch.value;
    applyFilters();
  });
  els.globalSearch.addEventListener("input", () => {
    els.platformSearch.value = els.globalSearch.value;
    applyFilters();
  });
  [els.specialty, els.builder, els.deployment, els.sort].forEach((control) => control.addEventListener("change", applyFilters));
  els.resetFilters.addEventListener("click", resetFilters);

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
      state.stewardSorted = false;
      els.categoryTabs.forEach((item) => item.classList.toggle("active", item === tab));
      renderPlatforms();
      renderPulse();
    });
  });

  els.platformGrid.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]");
    if (!action) return;
    if (action.dataset.action === "profile") openPlatformProfile(action.dataset.platformId);
    if (action.dataset.action === "compare") toggleCompare(action.dataset.platformId);
    if (action.dataset.action === "reset") resetFilters();
  });

  els.loadMore.addEventListener("click", () => {
    state.visibleCount += 12;
    renderPlatforms();
  });

  els.pulseNodes.addEventListener("click", (event) => {
    const button = event.target.closest("[data-platform-id]");
    if (button) openPlatformProfile(button.dataset.platformId);
  });

  els.compareList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-platform-id]");
    if (button) openPlatformProfile(button.dataset.platformId);
  });

  els.closeTray.addEventListener("click", () => {
    state.selected.clear();
    renderPlatforms();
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

  els.stewardToggle.addEventListener("change", () => {
    state.stewardOnline = els.stewardToggle.checked;
    localStorage.setItem("agentfinder-steward", String(state.stewardOnline));
    renderStewardState();
    showToast(state.stewardOnline ? "Data Steward enabled" : "Data Steward disabled");
  });
  els.runSteward.addEventListener("click", runStewardReview);
  els.applyStewardSort.addEventListener("click", () => {
    state.stewardSorted = true;
    state.sort = "steward";
    els.sort.value = "steward";
    renderPlatforms();
    renderDataset();
    showToast("Steward priority applied");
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
}

function init() {
  applyTheme(state.theme);
  renderMetrics();
  renderPlatforms();
  renderPulse();
  renderSourceLedger();
  renderDataset();
  renderStewardState();
  renderCompareTray();
  bindEvents();
  setupRevealObserver();
  setupScrollUI();
  setupPointerEffects();
}

init();
