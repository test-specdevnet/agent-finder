import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const appSource = readFileSync(new URL("../app.js", import.meta.url), "utf8");

test("every rendered market bar receives a radar ring", () => {
  assert.match(appSource, /\.ringsData\(marketGlobePoints\)/);
  assert.doesNotMatch(appSource, /\.ringsData\(marketGlobePoints\.slice\(/);
  assert.match(appSource, /dataset\.ringCount = String\(marketGlobePoints\.length\)/);
});

test("radar rings use a lightweight mesh resolution", () => {
  assert.match(appSource, /const MARKET_RING_RESOLUTION = 12;/);
  assert.match(appSource, /\.ringResolution\(MARKET_RING_RESOLUTION\)/);
});
