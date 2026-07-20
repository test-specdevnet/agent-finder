const MARKET_WATCH_URL = "https://agent-finder.pages.dev/api/market-watch";

export default {
  async scheduled(controller, env, context) {
    context.waitUntil((async () => {
      const url = new URL(MARKET_WATCH_URL);
      url.searchParams.set("scheduled", `cloudflare-${controller.scheduledTime || Date.now()}`);
      const response = await fetch(url, {
        headers: { "User-Agent": "AgentFinder-SignalScout-Heartbeat/1.0" }
      });
      if (!response.ok) throw new Error(`Market Watch heartbeat failed with ${response.status}`);
      console.log(JSON.stringify({ event: "signal-scout-heartbeat", status: response.status }));
    })());
  }
};

export { MARKET_WATCH_URL };
