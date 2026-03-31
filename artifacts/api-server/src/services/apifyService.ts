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
    // Use waitForFinish=90 so Apify waits synchronously (no polling needed).
    // The actor run starts AND completes before this HTTP call returns.
    const runRes = await fetch(
      `${APIFY_API_BASE}/acts/${INSTAGRAM_ACTOR_ID}/runs?token=${token}&waitForFinish=90`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          directUrls: [reelUrl],
          resultsLimit: 1,
          // Scrape only reels — skip other post types to save time
          onlyPostsNewerThan: "",
        }),
        // 100s Node.js-level timeout (actor has 90s to finish above)
        signal: AbortSignal.timeout(100_000),
      }
    );

    if (!runRes.ok) {
      const text = await runRes.text();
      console.error("[Apify] Actor run failed:", runRes.status, text.slice(0, 200));
      return null;
    }

    const runData = (await runRes.json()) as {
      data?: { id?: string; defaultDatasetId?: string; status?: string };
    };

    const status = runData?.data?.status;
    const datasetId = runData?.data?.defaultDatasetId;

    console.log(`[Apify] Run finished with status=${status} datasetId=${datasetId}`);

    if (status !== "SUCCEEDED" || !datasetId) {
      console.error("[Apify] Run did not succeed:", status);
      return null;
    }

    // Fetch the scraped items from the dataset
    const itemsRes = await fetch(
      `${APIFY_API_BASE}/datasets/${datasetId}/items?token=${token}&limit=1`,
      { signal: AbortSignal.timeout(15_000) }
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

    const item = items[0] as Record<string, unknown>;
    console.log("[Apify] Raw item keys:", Object.keys(item).join(", "));

    // Instagram scraper returns videoViewCount or playCount for reels
    const views = Number(
      item["videoViewCount"] ?? item["playCount"] ?? item["video_view_count"] ?? 0
    );
    const likes = Number(
      item["likesCount"] ?? item["likes"] ?? item["like_count"] ?? 0
    );

    console.log(`[Apify] Extracted views=${views} likes=${likes} from ${reelUrl}`);
    return { views, likes };
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "TimeoutError") {
      console.error("[Apify] Request timed out after 100s for URL:", reelUrl);
    } else {
      console.error("[Apify] Unexpected error:", err);
    }
    return null;
  }
}
