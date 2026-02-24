"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Trophy, Users, CalendarDays, ClipboardList } from "lucide-react";

const tabs = [
  { href: "/", label: "홈", icon: Home },
  { href: "/ranking", label: "랭킹", icon: Trophy },
  { href: "/players", label: "선수", icon: Users },
  { href: "/tournaments", label: "대회", icon: CalendarDays },
  { href: "/apply", label: "신청", icon: ClipboardList },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-gray-200 safe-bottom z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-[11px] font-medium transition-colors ${
                active
                  ? "text-[#2D6A4F]"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <Icon
                size={22}
                className={active ? "text-[#2D6A4F]" : "text-gray-400"}
                strokeWidth={active ? 2.5 : 1.5}
              />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
