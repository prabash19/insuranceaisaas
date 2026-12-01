"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  LayoutDashboard,
  UploadCloud,
  ChevronsUpDown,
} from "lucide-react";

const navigation = [
  {
    name: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Upload Documents",
    href: "/upload",
    icon: UploadCloud,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-border bg-sidebar">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-7">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-blue-600/20">
          <ShieldCheck size={23} />
        </div>

        <div>
          <h1 className="text-lg font-bold tracking-tight text-foreground">
            RenewalFlow
          </h1>

          <p className="text-xs text-muted-foreground">Broker workspace</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 pt-6">
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            const active =
              pathname === item.href ||
              (item.href === "/dashboard" &&
                pathname.startsWith("/documents/"));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                  active
                    ? "bg-sidebar-active text-sidebar-active-foreground"
                    : "text-sidebar-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-blue-500" />
                )}

                <Icon size={19} strokeWidth={1.8} />

                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Workspace information */}
      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3 rounded-xl p-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-sm font-semibold text-blue-600 dark:text-blue-400">
            BR
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">Broker Workspace</p>

            <p className="text-xs text-muted-foreground">
              Development environment
            </p>
          </div>

          <ChevronsUpDown size={16} className="text-muted-foreground" />
        </div>
      </div>
    </aside>
  );
}
