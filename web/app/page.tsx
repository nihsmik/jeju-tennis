"use client";

import useSWR from "swr";
import Link from "next/link";
import { Trophy, ChevronRight, Bell } from "lucide-react";
import type { NoticesListData, ApplyCountsData } from "@/lib/types";
import NoticeCard from "@/components/NoticeCard";
import { SkeletonCard } from "@/components/ui/Skeleton";

export default function HomePage() {
  const { data: noticesData, isLoading: noticesLoading } =
    useSWR<NoticesListData>(["notices.list", { limit: "3" }]);

  const { data: countsData, isLoading: countsLoading } =
    useSWR<ApplyCountsData>(["apply.counts"]);

  const notices = noticesData?.notices ?? [];
  const totalApply = countsData?.tourCounts.reduce((s, t) => s + t.count, 0) ?? 0;
  const latestTour = countsData?.tourCounts[0];

  return (
    <div>
      {/* Header */}
      <header className="bg-[#2D6A4F] text-white px-4 pt-10 pb-6">
        <p className="text-[#74C69D] text-sm font-medium">제주 동호인 테니스</p>
        <h1 className="text-2xl font-bold mt-1">제주 테니스 🎾</h1>
      </header>

      <div className="px-4 py-4 space-y-5">
        {/* Apply summary card */}
        {(countsLoading || latestTour) && (
          <section>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-gray-700 text-sm">신청 현황</h2>
              <Link href="/apply" className="text-[#2D6A4F] text-xs flex items-center gap-0.5">
                전체 보기 <ChevronRight size={14} />
              </Link>
            </div>
            {countsLoading ? (
              <SkeletonCard />
            ) : latestTour ? (
              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#D8F3DC] flex items-center justify-center">
                    <Trophy size={18} className="text-[#2D6A4F]" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{latestTour.key}</p>
                    <p className="text-gray-400 text-sm">
                      총 <span className="text-[#2D6A4F] font-bold">{totalApply}</span>팀 신청
                    </p>
                  </div>
                </div>
                {countsData && countsData.divCounts.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {countsData.divCounts.slice(0, 6).map((d) => (
                      <span
                        key={d.key}
                        className="bg-[#D8F3DC] text-[#2D6A4F] text-xs font-medium px-2 py-1 rounded-full"
                      >
                        {d.key} {d.count}팀
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </section>
        )}

        {/* Quick links */}
        <section className="grid grid-cols-2 gap-3">
          <Link
            href="/ranking"
            className="bg-[#2D6A4F] text-white rounded-xl p-4 flex items-center gap-3"
          >
            <Trophy size={20} />
            <span className="font-semibold">랭킹 보기</span>
          </Link>
          <Link
            href="/tournaments"
            className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-3 shadow-sm"
          >
            <span className="text-xl">🏆</span>
            <span className="font-semibold text-gray-700">대회 결과</span>
          </Link>
        </section>

        {/* Notices */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-gray-700 text-sm flex items-center gap-1.5">
              <Bell size={14} className="text-[#2D6A4F]" />
              공지사항
            </h2>
          </div>
          {noticesLoading ? (
            <div className="space-y-2">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : notices.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">공지사항이 없습니다</p>
          ) : (
            <div className="space-y-2">
              {notices.map((notice, i) => (
                <NoticeCard key={i} notice={notice} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
