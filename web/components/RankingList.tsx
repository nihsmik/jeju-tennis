import type { RankingEntry } from "@/lib/types";
import { RankBadge } from "@/components/ui/Badge";

export default function RankingList({ entries }: { entries: RankingEntry[] }) {
  if (!entries.length) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-sm">아직 데이터가 없습니다</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <div
          key={entry.mid}
          className={`bg-white rounded-xl p-4 shadow-sm border flex items-center gap-3 ${
            entry.rank <= 3 ? "border-[#74C69D]" : "border-gray-100"
          }`}
        >
          <div className="shrink-0 w-10 flex justify-center">
            <RankBadge rank={entry.rank} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900">{entry.name}</p>
            <p className="text-gray-400 text-xs">
              {entry.count}회 참가 · 최근 {entry.lastDate || "—"}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[#2D6A4F] font-bold text-lg leading-none">
              {entry.points.toLocaleString()}
            </p>
            <p className="text-gray-400 text-xs">포인트</p>
          </div>
        </div>
      ))}
    </div>
  );
}
