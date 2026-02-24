"use client";

import { useState, useCallback, useEffect } from "react";
import useSWR from "swr";
import { Search, User } from "lucide-react";
import type { PlayersSearchData } from "@/lib/types";
import PlayerSheet from "@/components/PlayerSheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";

function useDebouncedValue(value: string, delay: number): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function PlayersPage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<{ mid: string; name: string } | null>(null);

  const debouncedQuery = useDebouncedValue(query, 300);

  const { data, isLoading } = useSWR<PlayersSearchData>(
    debouncedQuery.trim().length >= 1
      ? ["players.search", { q: debouncedQuery.trim() }]
      : null
  );

  const players = data?.players ?? [];

  const handleClose = useCallback(() => setSelected(null), []);

  return (
    <div>
      <header className="bg-[#2D6A4F] text-white px-4 pt-10 pb-4">
        <h1 className="text-xl font-bold">👥 선수 검색</h1>
      </header>

      <div className="px-4 py-4">
        {/* Search input */}
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="이름 또는 회원ID로 검색..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-[#2D6A4F] shadow-sm"
          />
        </div>

        {/* Results */}
        <div className="mt-4 space-y-2">
          {!debouncedQuery.trim() ? (
            <div className="text-center py-12 text-gray-400">
              <User size={40} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">이름으로 선수를 검색하세요</p>
            </div>
          ) : isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-4 shadow-sm space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))
          ) : players.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">
              &quot;{debouncedQuery}&quot; 검색 결과가 없습니다
            </div>
          ) : (
            players.map((player) => (
              <button
                key={player.mid}
                onClick={() =>
                  setSelected({ mid: player.mid, name: player.name })
                }
                className="w-full bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3 text-left hover:border-[#74C69D] transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-[#D8F3DC] flex items-center justify-center shrink-0">
                  <User size={16} className="text-[#2D6A4F]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{player.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    {player.division && (
                      <Badge variant="green">{player.division}</Badge>
                    )}
                    {player.club && (
                      <span className="text-gray-400 text-xs">{player.club}</span>
                    )}
                  </div>
                </div>
                <span className="text-gray-300 text-xs">&gt;</span>
              </button>
            ))
          )}
        </div>
      </div>

      {selected && (
        <PlayerSheet
          mid={selected.mid}
          name={selected.name}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
