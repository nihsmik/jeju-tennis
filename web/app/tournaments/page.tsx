"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import type { TourMetaData, TourResultsData } from "@/lib/types";
import TournamentResult from "@/components/TournamentResult";
import { SkeletonCard } from "@/components/ui/Skeleton";

export default function TournamentsPage() {
  const { data: meta, isLoading: metaLoading } =
    useSWR<TourMetaData>(["tour.meta"]);

  const years = meta?.years ?? [];
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedTname, setSelectedTname] = useState("");
  const [selectedDiv, setSelectedDiv] = useState("");

  const activeYear = selectedYear || years[0] || "";
  const tnames = useMemo(
    () => (activeYear ? (meta?.tnamesByYear[activeYear] ?? []) : []),
    [activeYear, meta]
  );
  const activeTname = selectedTname || tnames[0] || "";

  const divKey = activeYear && activeTname ? `${activeYear}||${activeTname}` : "";
  const divs = useMemo(
    () => (divKey ? (meta?.divsByYearTname[divKey] ?? []) : []),
    [divKey, meta]
  );

  const { data: resultsData, isLoading: resultsLoading } =
    useSWR<TourResultsData>(
      activeYear && activeTname
        ? [
            "tour.results",
            {
              year: activeYear,
              tname: activeTname,
              ...(selectedDiv ? { division: selectedDiv } : {}),
            },
          ]
        : null
    );

  const results = resultsData?.results ?? [];

  return (
    <div>
      <header className="bg-[#2D6A4F] text-white px-4 pt-10 pb-4">
        <h1 className="text-xl font-bold">📋 대회 결과</h1>
      </header>

      <div className="px-4 py-4 space-y-4">
        {/* Year & Tname selectors */}
        {metaLoading ? (
          <div className="space-y-2">
            <div className="h-10 bg-gray-200 rounded-xl animate-pulse" />
            <div className="h-10 bg-gray-200 rounded-xl animate-pulse" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 font-medium mb-1 block">연도</label>
              <select
                value={activeYear}
                onChange={(e) => {
                  setSelectedYear(e.target.value);
                  setSelectedTname("");
                  setSelectedDiv("");
                }}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#2D6A4F]"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}년
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium mb-1 block">대회명</label>
              <select
                value={activeTname}
                onChange={(e) => {
                  setSelectedTname(e.target.value);
                  setSelectedDiv("");
                }}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#2D6A4F]"
              >
                {tnames.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Division tabs */}
        {divs.length > 1 && (
          <div className="overflow-x-auto">
            <div className="flex gap-1 min-w-max">
              <button
                onClick={() => setSelectedDiv("")}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                  !selectedDiv
                    ? "bg-[#2D6A4F] text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                전체
              </button>
              {divs.map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDiv(d)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                    selectedDiv === d
                      ? "bg-[#2D6A4F] text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {resultsLoading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <TournamentResult results={results} />
        )}
      </div>
    </div>
  );
}
