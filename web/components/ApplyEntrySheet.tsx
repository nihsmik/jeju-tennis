"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import useSWR from "swr";
import type { ApplyEntryData } from "@/lib/types";
import { Skeleton } from "@/components/ui/Skeleton";

interface Props {
  entryId: number;
  onClose: () => void;
}

export default function ApplyEntrySheet({ entryId, onClose }: Props) {
  const { data, isLoading } = useSWR<ApplyEntryData>([
    "apply.entry",
    { id: String(entryId) },
  ]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-2xl z-50 max-h-[75vh] flex flex-col">
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>
        <div className="flex items-center justify-between px-4 pb-3 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">신청 상세</h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500">
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-4">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {(data?.items ?? []).map((item, i) => (
                <div key={i} className="bg-gray-50 rounded-lg px-3 py-2">
                  <p className="text-xs text-gray-400">{item.q}</p>
                  <p className="text-sm text-gray-800 font-medium mt-0.5">{item.a || "—"}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
