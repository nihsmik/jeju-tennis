import type { TourResult } from "@/lib/types";

const rankColor = (rank: string) => {
  if (rank.includes("우승") || rank === "1") return "text-yellow-600 font-bold";
  if (rank.includes("준우승") || rank === "2") return "text-gray-500 font-bold";
  if (rank.includes("4강") || rank === "3" || rank === "4") return "text-orange-500";
  return "text-gray-600";
};

export default function TournamentResult({
  results,
}: {
  results: TourResult[];
}) {
  if (!results.length) {
    return (
      <div className="text-center py-10 text-gray-400 text-sm">
        결과가 없습니다
      </div>
    );
  }

  // Filter out empty/invalid rows, then group by division
  const byDiv = results
    .filter((r) => r.name && (r.rank || r.division))
    .reduce<Record<string, TourResult[]>>((acc, r) => {
      const key = r.division || "기타";
      if (!acc[key]) acc[key] = [];
      acc[key].push(r);
      return acc;
    }, {});

  return (
    <div className="space-y-4">
      {Object.entries(byDiv).map(([div, rows]) => (
        <div key={div} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">
          <div className="bg-[#1B4332] text-white px-4 py-2 text-sm font-semibold">
            {div}
          </div>
          <div className="divide-y divide-gray-50">
            {rows.map((r, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-3">
                <div>
                  <span className={`text-sm ${rankColor(r.rank)}`}>{r.rank}</span>
                  <span className="ml-2 text-sm text-gray-800 font-medium">{r.name}</span>
                </div>
                <div className="text-right">
                  {(() => {
                    const pts = Number(r.points);
                    if (!r.points || isNaN(pts) || pts === 0) return null;
                    return (
                      <span className="text-[#2D6A4F] font-semibold text-sm">
                        {pts}점
                      </span>
                    );
                  })()}
                  {r.memo && (
                    <p className="text-xs text-gray-400">{r.memo}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
