"use client";

import { useTheme } from "next-themes";
import { Moon, Sun, Monitor } from "lucide-react";

export default function ThemeToggle() {
  const { setTheme } = useTheme();

  return (
    <div className="flex items-center gap-1 rounded-lg border border-border bg-muted p-1">
      <button
        title="Light mode"
        aria-label="Light mode"
        onClick={() => setTheme("light")}
        className="rounded-md p-2 text-muted-foreground hover:bg-card hover:text-foreground"
      >
        <Sun size={16} />
      </button>

      <button
        title="Dark mode"
        aria-label="Dark mode"
        onClick={() => setTheme("dark")}
        className="rounded-md p-2 text-muted-foreground hover:bg-card hover:text-foreground"
      >
        <Moon size={16} />
      </button>

      <button
        title="System theme"
        aria-label="System theme"
        onClick={() => setTheme("system")}
        className="rounded-md p-2 text-muted-foreground hover:bg-card hover:text-foreground"
      >
        <Monitor size={16} />
      </button>
    </div>
  );
}
