import type { ApplyCountsData } from "@/lib/types";

export default function ApplyMatrix({ data }: { data: ApplyCountsData }) {
  const { tourCounts, divCounts, matrix } = data;

  if (!tourCounts.length) {
    return (
      <div className="text-center py-8 text-gray-400 text-sm">
        신청 데이터가 없습니다
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#D8F3DC] rounded-xl p-3">
          <p className="text-xs text-[#2D6A4F] font-medium mb-1">총 신청 팀</p>
          <p className="text-2xl font-bold text-[#1B4332]">
            {tourCounts.reduce((s, t) => s + t.count, 0)}
          </p>
        </div>
        <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-medium mb-1">부서 수</p>
          <p className="text-2xl font-bold text-gray-700">
            {divCounts.length}
          </p>
        </div>
      </div>

      {/* Matrix */}
      {tourCounts.length > 0 && (
        <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#1B4332] text-white">
                  <th className="px-3 py-2 text-left font-medium">대회 \ 부서</th>
                  {divCounts.map((d) => (
                    <th key={d.key} className="px-2 py-2 text-center font-medium whitespace-nowrap">
                      {d.key}
                    </th>
                  ))}
                  <th className="px-2 py-2 text-center font-medium">합계</th>
                </tr>
              </thead>
              <tbody>
                {tourCounts.map((tour, i) => (
                  <tr
                    key={tour.key}
                    className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="px-3 py-2 font-medium text-gray-700 whitespace-nowrap">
                      {tour.key}
                    </td>
                    {divCounts.map((div) => {
                      const count = matrix[tour.key]?.[div.key] ?? 0;
                      return (
                        <td key={div.key} className="px-2 py-2 text-center">
                          {count > 0 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#D8F3DC] text-[#2D6A4F] font-bold">
                              {count}
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-2 py-2 text-center font-bold text-[#2D6A4F]">
                      {tour.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
