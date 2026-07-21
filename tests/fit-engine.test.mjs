import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const context = vm.createContext({});
const dataSource = readFileSync(new URL("../data.js", import.meta.url), "utf8");
const engineSource = readFileSync(new URL("../fit-engine.js", import.meta.url), "utf8");
vm.runInContext(`${dataSource}\nglobalThis.TEST_PLATFORMS = PLATFORM_DATA;`, context);
vm.runInContext(engineSource, context);

const engine = context.AgentFinderFitEngine;
const platforms = new Map(context.TEST_PLATFORMS.map((platformItem) => [platformItem.id, platformItem]));

test("customer support brief favors a customer-experience platform", () => {
  const brief = {
    mission: "support",
    workflows: ["customer", "knowledge"],
    builder: "no-code",
    deployment: "cloud",
    budget: "usage",
    scale: "team"
  };
  const voiceflow = engine.scorePlatform(platforms.get("voiceflow"), brief);
  const autogen = engine.scorePlatform(platforms.get("autogen"), brief);
  assert.ok(voiceflow.score > autogen.score);
  assert.ok(voiceflow.reasons.some((reason) => reason.includes("Customer support")));
});

test("self-hosted developer brief favors an open developer framework", () => {
  const brief = {
    mission: "developer",
    workflows: ["orchestration", "multiagent"],
    builder: "pro-code",
    deployment: "self-host",
    budget: "lean",
    scale: "prototype",
    custom: "open source multi-agent code execution"
  };
  const autogen = engine.scorePlatform(platforms.get("autogen"), brief);
  const agentforce = engine.scorePlatform(platforms.get("agentforce"), brief);
  assert.ok(autogen.score > agentforce.score);
  assert.ok(autogen.breakdown.deployment > agentforce.breakdown.deployment);
  assert.ok(autogen.breakdown.builder > agentforce.breakdown.builder);
});

test("fit results are bounded and explain their recommendation", () => {
  const result = engine.scorePlatform(platforms.get("langchain-platform"), engine.cloneDefaultBrief());
  assert.ok(result.score >= 1 && result.score <= 98);
  assert.ok(result.reasons.length >= 3);
  assert.ok(["high", "medium", "emerging"].includes(result.confidence));
  assert.equal(typeof result.breakdown.budget, "number");
});
