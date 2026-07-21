(() => {
  const MISSIONS = {
    support: {
      label: "Customer support",
      specialties: ["customer-experience", "voice"],
      categories: ["cx", "enterprise"],
      keywords: ["support", "service", "contact center", "ticket", "conversation"]
    },
    sales: {
      label: "Sales + marketing",
      specialties: ["sales-marketing", "automation", "customer-experience"],
      categories: ["enterprise", "automation"],
      keywords: ["sales", "marketing", "crm", "prospect", "campaign", "lead"]
    },
    operations: {
      label: "Internal operations",
      specialties: ["automation", "enterprise", "governance"],
      categories: ["automation", "enterprise"],
      keywords: ["workflow", "process", "orchestration", "business", "operations"]
    },
    developer: {
      label: "Developer + coding",
      specialties: ["developer", "governance"],
      categories: ["developer", "cloud"],
      keywords: ["sdk", "code", "runtime", "framework", "api", "tools"]
    },
    knowledge: {
      label: "Research + knowledge",
      specialties: ["data", "enterprise"],
      categories: ["enterprise", "cloud"],
      keywords: ["knowledge", "research", "retrieval", "rag", "search", "data"]
    },
    voice: {
      label: "Voice agent",
      specialties: ["voice", "customer-experience"],
      categories: ["cx"],
      keywords: ["voice", "call", "speech", "telephony", "conversation"]
    },
    onchain: {
      label: "On-chain agent",
      specialties: ["on-chain", "developer"],
      categories: ["onchain"],
      keywords: ["blockchain", "token", "wallet", "crypto", "on-chain"]
    }
  };

  const WORKFLOWS = {
    orchestration: {
      label: "Tool orchestration",
      specialties: ["automation", "developer"],
      categories: ["automation", "developer", "cloud"],
      keywords: ["orchestration", "workflow", "tools", "integration", "multi-step"]
    },
    knowledge: {
      label: "Company knowledge",
      specialties: ["data", "enterprise"],
      categories: ["enterprise", "cloud"],
      keywords: ["knowledge", "rag", "search", "retrieval", "memory", "data"]
    },
    customer: {
      label: "Customer-facing",
      specialties: ["customer-experience", "sales-marketing", "voice"],
      categories: ["cx", "enterprise"],
      keywords: ["customer", "service", "crm", "conversation", "contact center"]
    },
    approvals: {
      label: "Human approvals",
      specialties: ["governance", "enterprise"],
      categories: ["enterprise"],
      keywords: ["approval", "human", "control", "supervision", "guardrail"]
    },
    multiagent: {
      label: "Multi-agent work",
      specialties: ["developer", "automation"],
      categories: ["developer", "cloud", "automation"],
      keywords: ["multi-agent", "orchestration", "swarm", "collaboration", "agents"]
    },
    governance: {
      label: "Governance + monitoring",
      specialties: ["governance", "enterprise"],
      categories: ["enterprise", "cloud"],
      keywords: ["governance", "observability", "security", "evaluation", "identity", "compliance"]
    }
  };

  const LABELS = {
    builder: {
      "no-code": "No-code team",
      mixed: "Mixed technical team",
      "pro-code": "Engineering team"
    },
    deployment: {
      cloud: "Managed cloud",
      hybrid: "Hybrid or private cloud",
      "self-host": "Self-hosted",
      flexible: "Flexible deployment"
    },
    budget: {
      lean: "Minimize spend",
      usage: "Usage-based",
      subscription: "Predictable subscription",
      enterprise: "Enterprise flexibility"
    },
    scale: {
      prototype: "Prototype",
      team: "Team production",
      enterprise: "Enterprise rollout"
    }
  };

  const DEFAULT_BRIEF = Object.freeze({
    mission: "operations",
    workflows: ["orchestration", "knowledge"],
    builder: "mixed",
    deployment: "cloud",
    budget: "usage",
    scale: "team",
    custom: ""
  });

  const BUILDER_FIT = {
    "no-code": { "no-code": 1, "low-code": 0.88, mixed: 0.72, "pro-code": 0.22 },
    mixed: { mixed: 1, "low-code": 0.9, "no-code": 0.78, "pro-code": 0.8 },
    "pro-code": { "pro-code": 1, mixed: 0.94, "low-code": 0.58, "no-code": 0.3 }
  };

  const DEPLOYMENT_FIT = {
    cloud: { cloud: 1, hybrid: 0.92, "self-host": 0.55 },
    hybrid: { hybrid: 1, "self-host": 0.82, cloud: 0.32 },
    "self-host": { "self-host": 1, hybrid: 0.74, cloud: 0.1 },
    flexible: { cloud: 1, hybrid: 1, "self-host": 1 }
  };

  const BUDGET_FIT = {
    lean: { free: 1, included: 0.96, usage: 0.7, subscription: 0.52, enterprise: 0.12 },
    usage: { usage: 1, free: 0.88, included: 0.86, subscription: 0.62, enterprise: 0.35 },
    subscription: { subscription: 1, included: 0.8, usage: 0.7, free: 0.65, enterprise: 0.52 },
    enterprise: { enterprise: 1, subscription: 0.9, usage: 0.84, included: 0.78, free: 0.58 }
  };

  const STOP_WORDS = new Set([
    "agent", "agents", "platform", "with", "that", "this", "from", "into", "using", "must",
    "need", "needs", "want", "should", "have", "will", "and", "the", "for", "our", "your"
  ]);

  function cloneDefaultBrief() {
    return { ...DEFAULT_BRIEF, workflows: [...DEFAULT_BRIEF.workflows] };
  }

  function normalizeBrief(value = {}) {
    const fallback = cloneDefaultBrief();
    const mission = MISSIONS[value.mission] ? value.mission : fallback.mission;
    const hasWorkflowInput = Array.isArray(value.workflows);
    const workflows = Array.from(new Set(hasWorkflowInput ? value.workflows : fallback.workflows))
      .filter((item) => WORKFLOWS[item]);
    return {
      mission,
      workflows: hasWorkflowInput ? workflows : [...fallback.workflows],
      builder: LABELS.builder[value.builder] ? value.builder : fallback.builder,
      deployment: LABELS.deployment[value.deployment] ? value.deployment : fallback.deployment,
      budget: LABELS.budget[value.budget] ? value.budget : fallback.budget,
      scale: LABELS.scale[value.scale] ? value.scale : fallback.scale,
      custom: String(value.custom || "").trim().slice(0, 280)
    };
  }

  function platformText(platformItem) {
    return [
      platformItem.name,
      platformItem.company,
      platformItem.description,
      platformItem.category,
      platformItem.builder,
      platformItem.deployment,
      platformItem.pricing,
      ...(platformItem.specialties || []),
      ...(platformItem.products || []),
      ...(platformItem.notableAgents || [])
    ].join(" ").toLowerCase();
  }

  function profileAffinity(platformItem, profile, text) {
    const specialties = platformItem.specialties || [];
    const specialtyHits = profile.specialties.filter((item) => specialties.includes(item)).length;
    const categoryHit = profile.categories.includes(platformItem.category);
    const keywordHits = profile.keywords.filter((item) => text.includes(item)).length;
    if (specialtyHits) return Math.min(1, 0.76 + specialtyHits * 0.12 + keywordHits * 0.03);
    if (categoryHit) return Math.min(0.88, 0.68 + keywordHits * 0.05);
    if (keywordHits) return Math.min(0.72, 0.46 + keywordHits * 0.08);
    return 0.12;
  }

  function scaleAffinity(platformItem, scale) {
    if (scale === "enterprise") {
      if (platformItem.specialties.includes("enterprise") || platformItem.specialties.includes("governance")) return 1;
      if (["enterprise", "cloud"].includes(platformItem.category)) return 0.78;
      return platformItem.deployment === "hybrid" ? 0.68 : 0.34;
    }
    if (scale === "prototype") {
      if (["free", "included", "usage"].includes(platformItem.priceTier) && ["no-code", "low-code", "mixed"].includes(platformItem.builder)) return 1;
      if (["developer", "automation"].includes(platformItem.category)) return 0.78;
      return platformItem.priceTier === "enterprise" ? 0.28 : 0.58;
    }
    if (["usage", "subscription", "included"].includes(platformItem.priceTier)) return 1;
    if (platformItem.builder === "mixed" || platformItem.deployment === "hybrid") return 0.88;
    return 0.66;
  }

  function customTokens(value) {
    return Array.from(new Set(String(value || "").toLowerCase().match(/[a-z0-9][a-z0-9+.-]{2,}/g) || []))
      .filter((token) => !STOP_WORDS.has(token))
      .slice(0, 12);
  }

  function customAffinity(text, tokens) {
    if (!tokens.length) return 0.5;
    return tokens.filter((token) => text.includes(token)).length / tokens.length;
  }

  function evidenceAffinity(platformItem) {
    return new Set([platformItem.officialUrl, platformItem.docsUrl, platformItem.pricingUrl].filter(Boolean)).size / 3;
  }

  function scorePlatform(platformItem, inputBrief) {
    const brief = normalizeBrief(inputBrief);
    const text = platformText(platformItem);
    const missionFit = profileAffinity(platformItem, MISSIONS[brief.mission], text);
    const workflowMatches = brief.workflows.map((key) => ({
      key,
      fit: profileAffinity(platformItem, WORKFLOWS[key], text)
    }));
    const workflowFit = workflowMatches.length
      ? workflowMatches.reduce((total, item) => total + item.fit, 0) / workflowMatches.length
      : 0.5;
    const builderFit = BUILDER_FIT[brief.builder][platformItem.builder] || 0.1;
    const deploymentFit = DEPLOYMENT_FIT[brief.deployment][platformItem.deployment] || 0.1;
    const budgetFit = BUDGET_FIT[brief.budget][platformItem.priceTier] || 0.2;
    const scaleFit = scaleAffinity(platformItem, brief.scale);
    const tokens = customTokens(brief.custom);
    const customFit = customAffinity(text, tokens);
    const evidenceFit = evidenceAffinity(platformItem);
    const score = Math.max(1, Math.min(98, Math.round(
      missionFit * 24
      + workflowFit * 18
      + builderFit * 14
      + deploymentFit * 14
      + budgetFit * 12
      + scaleFit * 8
      + customFit * 6
      + evidenceFit * 4
    )));

    const reasons = [];
    const cautions = [];
    if (missionFit >= 0.66) reasons.push(`${MISSIONS[brief.mission].label} specialization`);
    else cautions.push(`${MISSIONS[brief.mission].label} is not a primary focus`);

    workflowMatches
      .filter((item) => item.fit >= 0.66)
      .sort((a, b) => b.fit - a.fit)
      .slice(0, 2)
      .forEach((item) => reasons.push(`${WORKFLOWS[item.key].label} support`));

    if (builderFit >= 0.76) reasons.push(`${LABELS.builder[brief.builder]} fit`);
    else if (builderFit < 0.5) cautions.push(`Builder leans ${platformItem.builder.replace("-", " ")}`);

    if (deploymentFit >= 0.76) reasons.push(`${LABELS.deployment[brief.deployment]} compatible`);
    else if (deploymentFit < 0.5) cautions.push(`${platformItem.deployment.replace("-", " ")} deployment conflicts with your control preference`);

    if (budgetFit >= 0.76) reasons.push(`${platformItem.priceTier.replace("-", " ")} pricing aligns with your budget`);
    else if (budgetFit < 0.5) cautions.push(`${platformItem.priceTier.replace("-", " ")} pricing may not suit your budget`);

    if (scaleFit >= 0.78) reasons.push(`${LABELS.scale[brief.scale]} readiness`);
    if (tokens.length && customFit >= 0.45) reasons.push(`Matches ${tokens.filter((token) => text.includes(token)).slice(0, 3).join(", ")}`);
    if (tokens.length && customFit < 0.34) cautions.push("Specific requirement is not clearly documented");
    if (/contact sales|by quote/i.test(platformItem.pricing) && brief.budget === "lean") cautions.push("Pricing requires a sales conversation");
    if (evidenceFit === 1) reasons.push("Official product, docs, and pricing evidence");

    const fallbackReasons = [
      `${platformItem.specialties.slice(0, 2).map((item) => item.replace(/-/g, " ")).join(" + ")} coverage`,
      `${platformItem.builder.replace("-", " ")} builder`,
      `${platformItem.deployment.replace("-", " ")} deployment`
    ];
    fallbackReasons.forEach((reason) => {
      if (reasons.length < 3 && !reasons.includes(reason)) reasons.push(reason);
    });

    const confidence = evidenceFit >= 1 && missionFit >= 0.66 ? "high" : evidenceFit >= 0.66 ? "medium" : "emerging";
    return {
      score,
      reasons: reasons.slice(0, 5),
      cautions: cautions.slice(0, 3),
      confidence,
      budgetAlignment: Math.round(budgetFit * 100),
      breakdown: {
        mission: Math.round(missionFit * 100),
        workflows: Math.round(workflowFit * 100),
        builder: Math.round(builderFit * 100),
        deployment: Math.round(deploymentFit * 100),
        budget: Math.round(budgetFit * 100),
        scale: Math.round(scaleFit * 100),
        custom: Math.round(customFit * 100),
        evidence: Math.round(evidenceFit * 100)
      }
    };
  }

  function briefLabels(inputBrief) {
    const brief = normalizeBrief(inputBrief);
    return {
      mission: MISSIONS[brief.mission].label,
      workflows: brief.workflows.map((item) => WORKFLOWS[item].label),
      builder: LABELS.builder[brief.builder],
      deployment: LABELS.deployment[brief.deployment],
      budget: LABELS.budget[brief.budget],
      scale: LABELS.scale[brief.scale]
    };
  }

  globalThis.AgentFinderFitEngine = Object.freeze({
    MISSIONS,
    WORKFLOWS,
    LABELS,
    cloneDefaultBrief,
    normalizeBrief,
    scorePlatform,
    briefLabels
  });
})();
