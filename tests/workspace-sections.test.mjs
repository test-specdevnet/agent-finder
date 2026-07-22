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
