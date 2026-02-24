type BadgeVariant = "gold" | "silver" | "bronze" | "green" | "gray" | "lime";

const styles: Record<BadgeVariant, string> = {
  gold: "bg-yellow-100 text-yellow-700 border-yellow-300",
  silver: "bg-gray-100 text-gray-600 border-gray-300",
  bronze: "bg-orange-100 text-orange-700 border-orange-300",
  green: "bg-[#D8F3DC] text-[#2D6A4F] border-[#74C69D]",
  lime: "bg-[#74C69D]/20 text-[#1B4332] border-[#74C69D]",
  gray: "bg-gray-100 text-gray-500 border-gray-200",
};

export function Badge({
  children,
  variant = "gray",
  className = "",
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Badge variant="gold">🥇 1위</Badge>;
  if (rank === 2) return <Badge variant="silver">🥈 2위</Badge>;
  if (rank === 3) return <Badge variant="bronze">🥉 3위</Badge>;
  return (
    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 text-gray-600 text-sm font-bold">
      {rank}
    </span>
  );
}
