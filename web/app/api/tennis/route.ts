const GAS_URL =
  "https://script.google.com/macros/s/AKfycbyaONTFvxXxJGICp9Jz4_pFUed3UPoh5QFysX9zqRrWcEFBvJOAw2zKqta2YNK-6qNF/exec";

const REVALIDATE: Record<string, number> = {
  health: 10,
  "ranking.divisions": 600,
  "ranking.top10": 120,
  "players.search": 60,
  "players.detail": 180,
  "notices.list": 60,
  "tour.meta": 1800,
  "tour.results": 300,
  "apply.meta": 120,
  "apply.entries": 60,
  "apply.entry": 60,
  "apply.counts": 120,
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action") ?? "";

  // Forward all params to GAS
  const gasParams = new URLSearchParams(searchParams);

  try {
    const gasRes = await fetch(`${GAS_URL}?${gasParams}`, {
      next: { revalidate: REVALIDATE[action] ?? 60 },
      redirect: "follow",
    });

    const data = await gasRes.json();
    return Response.json(data, {
      headers: {
        "Cache-Control": `s-maxage=${REVALIDATE[action] ?? 60}, stale-while-revalidate`,
      },
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        data: null,
        meta: { ts: new Date().toISOString(), action },
        error: {
          code: "PROXY_ERROR",
          message: err instanceof Error ? err.message : "Proxy error",
        },
      },
      { status: 502 }
    );
  }
}
