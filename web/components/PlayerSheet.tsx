"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import useSWR from "swr";
import type { PlayerDetailData } from "@/lib/types";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";

interface Props {
  mid: string;
  name: string;
  onClose: () => void;
}

export default function PlayerSheet({ mid, name, onClose }: Props) {
  const { data, isLoading } = useSWR<PlayerDetailData>([
    "players.detail",
    { id: mid },
  ]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const player = data?.player;
  const tours = data?.tours ?? [];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-2xl z-50 max-h-[85vh] flex flex-col">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pb-3 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 text-lg">{name}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-4 space-y-4">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : (
            <>
              {/* Player Info */}
              {player && (
                <div className="bg-[#D8F3DC] rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {player.division && (
                      <Badge variant="green">{player.division}</Badge>
                    )}
                    {player.grade && (
                      <Badge variant="lime">{player.grade}</Badge>
                    )}
                    {player.status && (
                      <Badge variant="gray">{player.status}</Badge>
                    )}
                  </div>
                  {player.club && (
                    <p className="text-sm text-gray-600">
                      소속: {player.club}
                    </p>
                  )}
                  <p className="text-xs text-gray-400">ID: {player.mid}</p>
                </div>
              )}

              {/* Tour History */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2 text-sm">
                  대회 이력 ({tours.length}회)
                </h3>
                {tours.length === 0 ? (
                  <p className="text-gray-400 text-sm">대회 이력이 없습니다</p>
                ) : (
                  <div className="space-y-2">
                    {tours.map((tour, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {tour.tournament}
                          </p>
                          <p className="text-xs text-gray-400">
                            {tour.ym} · {tour.division}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-[#2D6A4F]">
                            {tour.result}
                          </p>
                          <p className="text-xs text-gray-400">
                            {tour.points}점
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
