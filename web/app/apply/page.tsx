"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import { Search } from "lucide-react";
import type { ApplyCountsData, ApplyMetaData, ApplyEntriesData } from "@/lib/types";
import ApplyMatrix from "@/components/ApplyMatrix";
import ApplyEntrySheet from "@/components/ApplyEntrySheet";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";

export default function ApplyPage() {
  const [activeTab, setActiveTab] = useState<"overview" | "list">("overview");
  const [selectedTour, setSelectedTour] = useState("");
  const [selectedDiv, setSelectedDiv] = useState("");
  const [query, setQuery] = useState("");
  const [selectedEntryId, setSelectedEntryId] = useState<number | null>(null);

  const { data: countsData, isLoading: countsLoading } =
    useSWR<ApplyCountsData>(["apply.counts"]);

  const { data: metaData } = useSWR<ApplyMetaData>(["apply.meta"]);

  const tours = metaData?.tours ?? [];
  const divs = metaData?.divs ?? [];

  const { data: entriesData, isLoading: entriesLoading } =
    useSWR<ApplyEntriesData>(
      activeTab === "list"
        ? [
            "apply.entries",
            {
              ...(selectedTour ? { tour: selectedTour } : {}),
              ...(selectedDiv ? { division: selectedDiv } : {}),
              ...(query ? { q: query } : {}),
            },
          ]
        : null
    );

  const entries = entriesData?.items ?? [];
  const handleCloseSheet = useCallback(() => setSelectedEntryId(null), []);

  return (
    <div>
      <header className="bg-[#2D6A4F] text-white px-4 pt-10 pb-4">
        <h1 className="text-xl font-bold">📝 참가 신청</h1>
      </header>

      {/* Tab switcher */}
      <div className="bg-white border-b border-gray-100 px-4 py-2 flex gap-2">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-1.5 rounded-full text-sm font-medium ${
            activeTab === "overview"
              ? "bg-[#2D6A4F] text-white"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          신청 현황
        </button>
        <button
          onClick={() => setActiveTab("list")}
          className={`px-4 py-1.5 rounded-full text-sm font-medium ${
            activeTab === "list"
              ? "bg-[#2D6A4F] text-white"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          신청 목록
        </button>
      </div>

      <div className="px-4 py-4">
        {activeTab === "overview" ? (
          countsLoading ? (
            <div className="space-y-3">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : countsData ? (
            <ApplyMatrix data={countsData} />
          ) : null
        ) : (
          <div className="space-y-4">
            {/* Filters */}
            <div className="grid grid-cols-2 gap-2">
              <select
                value={selectedTour}
                onChange={(e) => setSelectedTour(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#2D6A4F]"
              >
                <option value="">전체 대회</option>
                {tours.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <select
                value={selectedDiv}
                onChange={(e) => setSelectedDiv(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#2D6A4F]"
              >
                <option value="">전체 부서</option>
                {divs.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="이름 검색..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl pl-8 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#2D6A4F]"
              />
            </div>

            {/* Entries */}
            {entriesLoading ? (
              <div className="space-y-2">
                {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : entries.length === 0 ? (
              <div className="text-center py-10 text-gray-400 text-sm">
                신청 내역이 없습니다
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-gray-400">총 {entriesData?.total ?? 0}팀</p>
                {entries.map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => setSelectedEntryId(entry.id)}
                    className="w-full bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-left hover:border-[#74C69D] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">
                          {entry.name}
                          {entry.partnerName && ` / ${entry.partnerName}`}
                        </p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {entry.div && <Badge variant="green">{entry.div}</Badge>}
                          {entry.myGrade && (
                            <span className="text-xs text-gray-400">
                              {entry.myGrade}
                              {entry.partnerGrade && ` / ${entry.partnerGrade}`}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-gray-300 text-xs">&gt;</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {selectedEntryId !== null && (
        <ApplyEntrySheet
          entryId={selectedEntryId}
          onClose={handleCloseSheet}
        />
      )}
    </div>
  );
}
