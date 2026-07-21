import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const indexSource = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const appSource = readFileSync(new URL("../app.js", import.meta.url), "utf8");

test("retired landscape and source ledger workspaces stay removed", () => {
  assert.doesNotMatch(indexSource, /id="pulse"|id="signals"/);
  assert.doesNotMatch(indexSource, /href="#pulse"|href="#signals"/);
  assert.doesNotMatch(appSource, /renderPulse|renderSourceLedger|sourceLedger|pulseNodes/);
});

test("remaining workspace navigation follows the visible section order", () => {
  assert.match(indexSource, /data-section="dashboard"[\s\S]*data-section="market-watch"[\s\S]*data-section="compare"[\s\S]*data-section="steward"/);
  assert.match(indexSource, /<span class="rail-index">04<\/span><span><strong>Data Steward<\/strong>/);
});
