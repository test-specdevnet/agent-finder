import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const appSource = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const indexSource = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("every rendered market bar receives a radar ring", () => {
  assert.match(appSource, /\.ringsData\(marketGlobePoints\)/);
  assert.doesNotMatch(appSource, /\.ringsData\(marketGlobePoints\.slice\(/);
  assert.match(appSource, /index < marketGlobePoints\.length/);
  assert.match(appSource, /dataset\.ringCount = String\(marketGlobePoints\.length\)/);
});

test("radar rings use one throttled overlay canvas", () => {
  assert.match(appSource, /const MARKET_RING_RESOLUTION = 12;/);
  assert.match(appSource, /const MARKET_RADAR_FRAME_MS = 1000 \/ 30;/);
  assert.match(appSource, /const MARKET_RADAR_CYCLE_SECONDS = 2\.5;/);
  assert.match(appSource, /const MARKET_RADAR_OPACITY = 0\.24;/);
  assert.match(appSource, /document\.createElement\("canvas"\)/);
  assert.match(appSource, /dataset\.ringRenderer = "canvas"/);
  assert.match(appSource, /elapsed \/ MARKET_RADAR_CYCLE_SECONDS/);
  assert.match(appSource, /globalAlpha = MARKET_RADAR_OPACITY/);
  assert.match(appSource, /\.ringResolution\(MARKET_RING_RESOLUTION\)/);
});

test("market keyword search filters both globe and list data without changing the camera", () => {
  assert.match(indexSource, /id="marketSignalSearch" type="search"/);
  assert.match(appSource, /function marketItemMatchesFilters\(item\)/);
  assert.match(appSource, /terms\.every\(\(term\) => searchIndex\.includes\(term\)\)/);
  assert.match(appSource, /function renderNewswire\(archive\) \{\s+const filtered = filterMarketItems\(archive\);/);
  assert.match(appSource, /function renderMarketGlobe\(items\) \{\s+const filtered = filterMarketItems\(items\);/);
  assert.match(appSource, /els\.marketSignalSearch\.addEventListener\("input"/);
});

test("translated signals use the stable English reader even when cached with a legacy URL", () => {
  assert.match(appSource, /function englishSignalReaderUrl\(id\)/);
  assert.match(appSource, /url: translated \? englishSignalReaderUrl\(id\) : safeExternalUrl\(item\.url\)/);
  assert.match(appSource, /Read English signal/);
  assert.doesNotMatch(appSource, /translate\.google\.com/);
});
