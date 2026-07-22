import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const indexSource = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const appSource = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const stylesSource = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

test("retired landscape, source ledger, and Data Steward workspaces stay removed", () => {
  assert.doesNotMatch(indexSource, /id="pulse"|id="signals"|id="steward"/);
  assert.doesNotMatch(indexSource, /href="#pulse"|href="#signals"|href="#steward"/);
  assert.doesNotMatch(appSource, /renderPulse|renderSourceLedger|sourceLedger|pulseNodes|steward/i);
});

test("remaining workspace navigation follows the visible section order", () => {
  assert.match(indexSource, /data-section="dashboard"[\s\S]*data-section="market-watch"[\s\S]*data-section="compare"/);
  assert.match(indexSource, /<span class="rail-index">03<\/span><span><strong>Platform Finder<\/strong>/);
});

test("Platform Finder exposes a complete configurable agent brief", () => {
  assert.match(indexSource, /id="agentBriefForm"/);
  assert.match(indexSource, /name="mission"/);
  assert.match(indexSource, /name="workflows"/);
  assert.match(indexSource, /name="builder"/);
  assert.match(indexSource, /name="deployment"/);
  assert.match(indexSource, /name="budget"/);
  assert.match(indexSource, /name="scale"/);
  assert.match(indexSource, /name="custom"/);
  assert.match(indexSource, /id="recommendationSpotlight"/);
});

test("the landing hero uses the supplied seamless background video", () => {
  assert.match(indexSource, /<video class="hero-video" id="heroVideo" autoplay muted loop playsinline/);
  assert.match(indexSource, /<source src="assets\/agent-finder-hero-loop\.mp4" type="video\/mp4">/);
  assert.match(indexSource, /poster="assets\/agent-finder-hero-poster\.png"/);
  assert.match(appSource, /heroVideo\.classList\.add\("is-ready"\)/);
  assert.match(stylesSource, /\.hero-video\.is-ready\s*{\s*opacity:\s*1;/);
});

test("the landing dashboard expands beyond the standard workspace width", () => {
  assert.match(stylesSource, /\.dashboard-section\s*{\s*width:\s*min\(1720px, 100%\);/);
});

test("the landing page routes through two image-led workspace cards", () => {
  assert.equal(Array.from(indexSource.matchAll(/data-destination-card/g)).length, 2);
  assert.match(indexSource, /assets\/market-watch-preview\.png/);
  assert.match(indexSource, /assets\/platform-finder-preview\.png/);
  assert.match(indexSource, /data-workspace="market-watch"[\s\S]*hidden/);
  assert.match(indexSource, /data-workspace="compare"[\s\S]*hidden/);
  assert.match(appSource, /function setupWorkspaceUI\(\)/);
  assert.match(appSource, /window\.addEventListener\("hashchange"/);
  assert.match(appSource, /function setupDestinationCardMotion\(\)/);
});

test("recommendation summaries explain the winner against the complete agent brief", () => {
  assert.match(appSource, /function recommendationExplanation\(winner, labels, caution\)/);
  assert.match(appSource, /Why this is your best fit/);
  assert.match(appSource, /const mission = \/\\bagent\\b\/i\.test\(labels\.mission\)/);
  assert.doesNotMatch(appSource, /labels\.mission\.toLowerCase\(\)} agent because/);
  assert.doesNotMatch(appSource, /labels\.builder\.toLowerCase\(\)} team/);
  assert.match(appSource, /breakdown\.mission/);
  assert.match(appSource, /breakdown\.workflows/);
  assert.match(appSource, /breakdown\.builder/);
  assert.match(appSource, /breakdown\.deployment/);
  assert.match(appSource, /breakdown\.budget/);
  assert.match(appSource, /breakdown\.scale/);
  assert.match(appSource, /state\.brief\.custom/);
});
