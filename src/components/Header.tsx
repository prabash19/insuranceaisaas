"use client";

import { usePathname } from "next/navigation";
import { ChevronRight, ShieldCheck } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const pathname = usePathname();

  const pageName = pathname.startsWith("/documents/")
    ? "Document Details"
    : pathname === "/upload"
      ? "Upload Documents"
      : "Overview";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 px-8 backdrop-blur-xl">
      <div className="flex items-center gap-3 text-sm">
        <span className="text-muted-foreground">Workspace</span>

        <ChevronRight size={14} className="text-muted-foreground" />

        <span className="font-medium text-foreground">{pageName}</span>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
          <ShieldCheck size={16} className="text-blue-500" />
          Renewal workspace
        </div>

        <ThemeToggle />
      </div>
    </header>
  );
}
