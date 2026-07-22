import { STORE_KEY } from "./market-watch.js";

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanDisplayText(value = "") {
  const named = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: "\""
  };
  return String(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (match, code) => String.fromCodePoint(Math.min(0x10ffff, Number.parseInt(code, 16))))
    .replace(/&#(\d+);/g, (match, code) => String.fromCodePoint(Math.min(0x10ffff, Number.parseInt(code, 10))))
    .replace(/&(amp|apos|gt|lt|nbsp|quot);/gi, (match, name) => named[name.toLowerCase()])
    .replace(/\s+/g, " ")
    .trim();
}

function safePublisherUrl(value = "") {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
}

function formatDate(value = "") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not reported";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(date) + " UTC";
}

function languageName(value = "") {
  const code = String(value).toLowerCase().split("-")[0];
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) || code.toUpperCase();
  } catch {
    return code ? code.toUpperCase() : "Source language";
  }
}

function pageShell(content, title, status = 200) {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>${escapeHtml(title)} - AgentFinder</title>
    <style>
      :root { color-scheme: dark; --bg:#070812; --panel:#0d0f1c; --text:#f8f8ff; --muted:#a5abc0; --line:#2a3044; --pink:#ff2f87; --cyan:#38e8df; --violet:#9a84ff; --yellow:#ffd34f; }
      * { box-sizing:border-box; letter-spacing:0; }
      html { min-height:100%; background:var(--bg); }
      body { min-height:100vh; margin:0; color:var(--text); background:var(--bg); font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
      a { color:inherit; }
      header { display:flex; align-items:center; justify-content:space-between; gap:20px; width:min(1120px,calc(100% - 36px)); margin:0 auto; padding:22px 0; border-bottom:1px solid var(--line); }
      .brand { display:inline-flex; align-items:center; gap:11px; text-decoration:none; }
      .brand img { width:38px; height:38px; border:1px solid rgba(255,47,135,.5); border-radius:8px; object-fit:cover; }
      .brand strong { display:block; font-size:.94rem; }
      .brand small { display:block; margin-top:2px; color:var(--muted); font-size:.62rem; font-weight:700; text-transform:uppercase; }
      .back { color:var(--muted); font-size:.76rem; font-weight:750; text-decoration:none; }
      .back:hover { color:var(--cyan); }
      main { width:min(860px,calc(100% - 36px)); margin:0 auto; padding:72px 0 96px; }
      .signal-label { display:flex; align-items:center; gap:9px; margin:0 0 22px; color:var(--cyan); font-size:.68rem; font-weight:900; text-transform:uppercase; }
      .signal-label::before { width:8px; height:8px; border-radius:50%; background:var(--cyan); box-shadow:0 0 18px rgba(56,232,223,.72); content:""; }
      h1 { max-width:820px; margin:0; font-size:clamp(2.15rem,6vw,4.6rem); line-height:.98; }
      .summary { max-width:760px; margin:28px 0 0; color:#d4d7e4; font-size:clamp(1rem,2vw,1.2rem); line-height:1.7; }
      .source-panel { margin-top:42px; border:1px solid var(--line); border-radius:8px; background:var(--panel); overflow:hidden; }
      .source-meta { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); border-bottom:1px solid var(--line); }
      .source-meta div { min-width:0; padding:18px; border-right:1px solid var(--line); }
      .source-meta div:last-child { border-right:0; }
      dt { margin-bottom:7px; color:#737b94; font-size:.58rem; font-weight:850; text-transform:uppercase; }
      dd { margin:0; overflow-wrap:anywhere; font-size:.75rem; font-weight:750; line-height:1.4; }
      .source-actions { display:flex; align-items:center; justify-content:space-between; gap:22px; padding:22px; }
      .source-actions p { max-width:520px; margin:0; color:var(--muted); font-size:.72rem; line-height:1.55; }
      .publisher-link { flex:0 0 auto; display:inline-flex; align-items:center; min-height:44px; padding:0 18px; border:1px solid var(--pink); border-radius:6px; color:#070812; background:var(--pink); font-size:.75rem; font-weight:900; text-decoration:none; transition:transform 180ms ease,box-shadow 180ms ease; }
      .publisher-link:hover { transform:translateY(-2px); box-shadow:0 12px 30px rgba(255,47,135,.22); }
      details { margin-top:18px; padding:17px 20px; border:1px solid var(--line); border-radius:8px; color:var(--muted); background:rgba(13,15,28,.58); }
      summary { cursor:pointer; color:var(--violet); font-size:.7rem; font-weight:850; text-transform:uppercase; }
      details p { margin:14px 0 0; font-size:.8rem; line-height:1.55; }
      .notice { margin-top:26px; padding-left:14px; border-left:2px solid var(--yellow); color:var(--muted); font-size:.7rem; line-height:1.6; }
      .empty { padding:48px 0; }
      .empty p { color:var(--muted); line-height:1.65; }
      @media (max-width:760px) {
        main { padding-top:48px; }
        .source-meta { grid-template-columns:repeat(2,minmax(0,1fr)); }
        .source-meta div:nth-child(2) { border-right:0; }
        .source-meta div:nth-child(-n+2) { border-bottom:1px solid var(--line); }
        .source-actions { align-items:flex-start; flex-direction:column; }
      }
      @media (max-width:460px) {
        header { align-items:flex-start; }
        .brand small { display:none; }
        .source-meta { grid-template-columns:1fr; }
        .source-meta div { border-right:0; border-bottom:1px solid var(--line); }
        .source-meta div:nth-child(2) { border-right:0; }
        .source-meta div:last-child { border-bottom:0; }
        .publisher-link { width:100%; justify-content:center; }
      }
    </style>
  </head>
  <body>
    <header>
      <a class="brand" href="/#dashboard"><img src="/assets/agent-finder-logo.png" alt=""><span><strong>AgentFinder</strong><small>Platform intelligence</small></span></a>
      <a class="back" href="/#market-watch">Return to 3D Market View</a>
    </header>
    ${content}
  </body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": status === 200 ? "public, max-age=300, s-maxage=900" : "no-store",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY"
    }
  });
}

function notFoundPage() {
  return pageShell(`<main class="empty"><p class="signal-label">Signal Scout</p><h1>This translated signal is no longer available.</h1><p>Return to Market Watch for the current rolling signal window.</p></main>`, "Signal unavailable", 404);
}

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get("id")?.trim();
  if (!id || id.length > 160 || !env.SIGNAL_STORE?.get) return notFoundPage();

  let stored;
  try {
    stored = await env.SIGNAL_STORE.get(STORE_KEY, { type: "json" });
  } catch {
    return notFoundPage();
  }
  const items = Array.isArray(stored) ? stored : stored?.items;
  const item = Array.isArray(items) ? items.find((candidate) => candidate?.id === id) : null;
  if (!item || item.translation?.status !== "translated" || item.translation?.targetLanguage !== "en") return notFoundPage();

  const originalUrl = safePublisherUrl(item.originalUrl || item.translation.originalUrl);
  if (!originalUrl) return notFoundPage();
  const sourceLanguage = languageName(item.translation.sourceLanguage);
  const title = cleanDisplayText(item.title);
  const summary = cleanDisplayText(item.summary);
  const source = cleanDisplayText(item.source) || "Market source";
  const location = cleanDisplayText(item.geo?.label) || "Market location not reported";
  const translationProvider = cleanDisplayText(item.translation.provider) || "Signal Scout";
  const originalTitle = item.originalTitle
    ? `<details><summary>Original ${escapeHtml(sourceLanguage)} headline</summary><p lang="${escapeHtml(item.translation.sourceLanguage)}">${escapeHtml(cleanDisplayText(item.originalTitle))}</p></details>`
    : "";
  const content = `<main>
      <p class="signal-label">Signal Scout / Verified English translation</p>
      <h1>${escapeHtml(title)}</h1>
      <p class="summary">${escapeHtml(summary)}</p>
      <section class="source-panel" aria-label="Source details">
        <dl class="source-meta">
          <div><dt>Publisher</dt><dd>${escapeHtml(source)}</dd></div>
          <div><dt>Source language</dt><dd>${escapeHtml(sourceLanguage)}</dd></div>
          <div><dt>Reported market</dt><dd>${escapeHtml(location)}</dd></div>
          <div><dt>Published</dt><dd>${escapeHtml(formatDate(item.publishedAt))}</dd></div>
        </dl>
        <div class="source-actions">
          <p>This English headline and excerpt were translated by ${escapeHtml(translationProvider)}. The original publisher remains the authoritative source.</p>
          <a class="publisher-link" href="${escapeHtml(originalUrl)}" target="_blank" rel="noreferrer">Open original publisher</a>
        </div>
      </section>
      ${originalTitle}
      <p class="notice">AgentFinder provides a translated signal preview so the market event remains readable when third-party page translation is unavailable. Article access and full text depend on the publisher.</p>
    </main>`;
  return pageShell(content, title);
}

export { cleanDisplayText, escapeHtml, languageName, safePublisherUrl };
