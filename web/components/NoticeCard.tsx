import { Pin, ExternalLink } from "lucide-react";
import type { Notice } from "@/lib/types";

export default function NoticeCard({ notice }: { notice: Notice }) {
  return (
    <div
      className={`bg-white rounded-xl p-4 shadow-sm border ${
        notice.pinned ? "border-[#74C69D]" : "border-gray-100"
      }`}
    >
      <div className="flex items-start gap-2">
        {notice.pinned && (
          <Pin size={14} className="text-[#2D6A4F] mt-0.5 shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm leading-snug">
            {notice.title}
          </p>
          {notice.body && (
            <p className="text-gray-500 text-xs mt-1 line-clamp-2">
              {notice.body}
            </p>
          )}
          <div className="flex items-center justify-between mt-2">
            {notice.ts && (
              <span className="text-gray-400 text-xs">{notice.ts}</span>
            )}
            {notice.link && (
              <a
                href={notice.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[#2D6A4F] text-xs font-medium"
              >
                자세히 보기
                <ExternalLink size={10} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
