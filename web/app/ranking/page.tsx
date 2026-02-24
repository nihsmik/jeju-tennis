"use client";

import { useState } from "react";
import useSWR from "swr";
import type { RankingDivisionsData, RankingTop10Data } from "@/lib/types";
import RankingList from "@/components/RankingList";
import { SkeletonCard } from "@/components/ui/Skeleton";

export default function RankingPage() {
  const { data: divData, isLoading: divLoading } =
    useSWR<RankingDivisionsData>(["ranking.divisions"]);

  const divisions = divData?.divisions ?? [];
  const [selected, setSelected] = useState<string>("");

  const activeDivision = selected || divisions[0] || "";

  const { data: top10Data, isLoading: top10Loading } =
    useSWR<RankingTop10Data>(
      activeDivision ? ["ranking.top10", { division: activeDivision }] : null
    );

  const top10 = top10Data?.top10 ?? [];

  return (
    <div>
      <header className="bg-[#2D6A4F] text-white px-4 pt-10 pb-4">
        <h1 className="text-xl font-bold">🏆 부서별 랭킹</h1>
      </header>

      {/* Division tabs */}
      <div className="overflow-x-auto bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex gap-1 px-3 py-2 min-w-max">
          {divLoading
            ? [...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-8 w-16 bg-gray-200 rounded-full animate-pulse"
                />
              ))
            : divisions.map((div) => {
                const active = div === activeDivision;
                return (
                  <button
                    key={div}
                    onClick={() => setSelected(div)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "bg-[#2D6A4F] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {div}
                  </button>
                );
              })}
        </div>
      </div>

      <div className="px-4 py-4">
        {top10Loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <>
            {activeDivision && (
              <p className="text-gray-500 text-sm mb-3">
                <span className="font-semibold text-[#2D6A4F]">{activeDivision}</span> 부서 TOP 10
              </p>
            )}
            <RankingList entries={top10} />
          </>
        )}
      </div>
    </div>
  );
}
