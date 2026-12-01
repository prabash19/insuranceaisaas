import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  iconStyle: string;
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconStyle,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:border-blue-500/30">
      <div className="flex items-center justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconStyle}`}
        >
          <Icon size={22} strokeWidth={1.8} />
        </div>

        <span className="text-xs text-muted-foreground">All time</span>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>

        <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
          {value}
        </p>

        <p className="mt-2 text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
