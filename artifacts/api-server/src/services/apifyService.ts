const APIFY_API_BASE = "https://api.apify.com/v2";
const INSTAGRAM_ACTOR_ID = "apify~instagram-scraper";

interface ApifyResult {
  views: number;
  likes: number;
}

export async function getInstagramViews(reelUrl: string): Promise<ApifyResult | null> {
  const token = process.env.APIFY_API_TOKEN;
  if (!token) {
    console.warn("[Apify] APIFY_API_TOKEN is not set — skipping view fetch");
    return null;
  }

  try {
    // 1. Start the actor run
    const runRes = await fetch(
      `${APIFY_API_BASE}/acts/${INSTAGRAM_ACTOR_ID}/runs?token=${token}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          directUrls: [reelUrl],
          resultsLimit: 1,
        }),
      }
    );

    if (!runRes.ok) {
      const text = await runRes.text();
      console.error("[Apify] Failed to start actor run:", runRes.status, text);
      return null;
    }

    const runData = (await runRes.json()) as { data?: { id?: string; defaultDatasetId?: string } };
    const runId = runData?.data?.id;
    const datasetId = runData?.data?.defaultDatasetId;

    if (!runId || !datasetId) {
      console.error("[Apify] No run ID or dataset ID in response");
      return null;
    }

    // 2. Wait for the run to finish (poll, up to ~30s)
    const maxAttempts = 10;
    const pollIntervalMs = 3000;
    let finished = false;

    for (let i = 0; i < maxAttempts; i++) {
      await sleep(pollIntervalMs);

      const statusRes = await fetch(
        `${APIFY_API_BASE}/actor-runs/${runId}?token=${token}`
      );
      if (!statusRes.ok) continue;

      const statusData = (await statusRes.json()) as { data?: { status?: string } };
      const status = statusData?.data?.status;

      if (status === "SUCCEEDED") {
        finished = true;
        break;
      }
      if (status === "FAILED" || status === "ABORTED" || status === "TIMED-OUT") {
        console.error("[Apify] Actor run ended with status:", status);
        return null;
      }
    }

    if (!finished) {
      console.warn("[Apify] Actor run did not finish within timeout");
      return null;
    }

    // 3. Fetch dataset results
    const itemsRes = await fetch(
      `${APIFY_API_BASE}/datasets/${datasetId}/items?token=${token}&limit=1`
    );
    if (!itemsRes.ok) {
      console.error("[Apify] Failed to fetch dataset items:", itemsRes.status);
      return null;
    }

    const items = (await itemsRes.json()) as Record<string, unknown>[];
    if (!items || items.length === 0) {
      console.warn("[Apify] Dataset returned no items for URL:", reelUrl);
      return null;
    }

    const item = items[0];

    // Instagram scraper returns videoViewCount or playCount for reels
    const views =
      Number((item as any).videoViewCount ?? (item as any).playCount ?? 0);
    const likes = Number((item as any).likesCount ?? (item as any).likes ?? 0);

    return { views, likes };
  } catch (err) {
    console.error("[Apify] Unexpected error fetching Instagram views:", err);
    return null;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
