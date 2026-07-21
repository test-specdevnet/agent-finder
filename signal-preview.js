(() => {
  const SOURCE_LIMIT = 2;
  const COMMON_HEADLINE_WORDS = new Set([
    "about", "after", "agent", "agentic", "agents", "artificial", "from", "into",
    "launches", "market", "more", "new", "platform", "that", "their", "this", "using",
    "with", "will"
  ]);

  function timestamp(value) {
    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  function sourceKey(item) {
    return String(item.source || "Market source").trim().toLowerCase();
  }

  function titleTerms(item) {
    return new Set(String(item.title || "")
      .toLowerCase()
      .replace(/[^a-z0-9 ]+/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 3 && !COMMON_HEADLINE_WORDS.has(word)));
  }

  function topicOverlap(left, right) {
    const leftTerms = titleTerms(left);
    const rightTerms = titleTerms(right);
    if (!leftTerms.size || !rightTerms.size) return 0;
    const shared = [...leftTerms].filter((word) => rightTerms.has(word)).length;
    return shared / Math.min(leftTerms.size, rightTerms.size);
  }

  function previewScore(item, now = Date.now()) {
    const surfacedAgeHours = Math.max(0, (now - timestamp(item.surfacedAt || item.publishedAt)) / 36e5);
    const publishedAgeHours = Math.max(0, (now - timestamp(item.publishedAt || item.surfacedAt)) / 36e5);
    const surfacedRecency = Math.max(0, 1 - surfacedAgeHours / 72);
    const publicationRecency = Math.max(0, 1 - publishedAgeHours / (14 * 24));
    const platformRelevance = Math.min(9, (Array.isArray(item.platforms) ? item.platforms.length : 0) * 3);

    return Number(item.score || 0) * 1.35
      + surfacedRecency * 42
      + publicationRecency * 18
      + platformRelevance;
  }

  function select(items, options = {}) {
    const limit = Math.max(0, Number(options.limit || 8));
    const now = Number(options.now || Date.now());
    if (!limit || !Array.isArray(items) || !items.length) return [];

    const newest = [...items].sort((a, b) => {
      return timestamp(b.surfacedAt || b.publishedAt) - timestamp(a.surfacedAt || a.publishedAt)
        || previewScore(b, now) - previewScore(a, now);
    });
    const ranked = [...items].sort((a, b) => {
      return previewScore(b, now) - previewScore(a, now)
        || timestamp(b.surfacedAt || b.publishedAt) - timestamp(a.surfacedAt || a.publishedAt);
    });
    const selected = [];
    const selectedIds = new Set();
    const sourceCounts = new Map();
    const categoryCounts = new Map();

    function add(item, reason) {
      const key = String(item.id || item.url || item.title);
      if (selectedIds.has(key) || selected.length >= limit) return false;
      selectedIds.add(key);
      sourceCounts.set(sourceKey(item), (sourceCounts.get(sourceKey(item)) || 0) + 1);
      categoryCounts.set(item.category, (categoryCounts.get(item.category) || 0) + 1);
      selected.push({ ...item, previewReason: reason, previewScore: previewScore(item, now) });
      return true;
    }

    const latestReserve = Math.max(1, Math.ceil(limit / 4));
    for (const item of newest) {
      if (selected.length >= latestReserve) break;
      if ((sourceCounts.get(sourceKey(item)) || 0) >= SOURCE_LIMIT) continue;
      if (selected.some((current) => topicOverlap(current, item) >= 0.72)) continue;
      add(item, "latest");
    }

    const passes = [
      { sourceLimit: 1, categoryLimit: Math.max(2, Math.ceil(limit / 3)), topicLimit: 0.58 },
      { sourceLimit: SOURCE_LIMIT, categoryLimit: Math.max(2, Math.ceil(limit / 2)), topicLimit: 0.72 },
      { sourceLimit: Infinity, categoryLimit: Infinity, topicLimit: 1.01 }
    ];

    for (const pass of passes) {
      for (const item of ranked) {
        if (selected.length >= limit) break;
        const key = String(item.id || item.url || item.title);
        if (selectedIds.has(key)) continue;
        if ((sourceCounts.get(sourceKey(item)) || 0) >= pass.sourceLimit) continue;
        if ((categoryCounts.get(item.category) || 0) >= pass.categoryLimit) continue;
        if (selected.some((current) => topicOverlap(current, item) >= pass.topicLimit)) continue;
        add(item, "significant");
      }
      if (selected.length >= limit) break;
    }

    return selected;
  }

  globalThis.AgentFinderSignalPreview = Object.freeze({ previewScore, select, topicOverlap });
})();
