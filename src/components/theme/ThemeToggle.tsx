import { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export type ThemeMode = "dark" | "light";

const THEME_STORAGE_KEY = "zero2one-theme";

export function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  try {
    const stored = window.localStorage?.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Ignore SecurityError when third-party storage is blocked (e.g. Brave Shields)
  }
  return "dark";
}

export function applyTheme(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (theme === "light") {
    root.classList.add("light");
    root.classList.remove("dark");
    root.setAttribute("data-theme", "light");
    root.style.colorScheme = "light";
  } else {
    root.classList.add("dark");
    root.classList.remove("light");
    root.setAttribute("data-theme", "dark");
    root.style.colorScheme = "dark";
  }
  try {
    window.localStorage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore SecurityError when third-party storage is blocked (e.g. Brave Shields)
  }
}

interface ThemeToggleProps {
  variant?: "ghost" | "outline" | "default";
  size?: "default" | "sm" | "icon";
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({
  variant = "ghost",
  size = "icon",
  className = "",
  showLabel = false,
}: ThemeToggleProps) {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const initial = getInitialTheme();
    setTheme(initial);
    applyTheme(initial);
  }, []);

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    applyTheme(nextTheme);
  };

  if (!mounted) {
    return (
      <Button
        variant={variant}
        size={size}
        className={`h-9 w-9 text-muted-foreground ${className}`}
        aria-label="Toggle light/dark theme"
      >
        <Moon className="size-4" />
      </Button>
    );
  }

  const isLight = theme === "light";

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={variant}
            size={size}
            onClick={toggleTheme}
            className={`relative flex items-center justify-center transition-colors cursor-pointer ${
              isLight
                ? "border-amber-500/40 bg-amber-500/10 text-amber-600 hover:bg-amber-500/20"
                : "text-muted-foreground hover:text-foreground hover:bg-white/5"
            } ${className}`}
            aria-label={`Switch to ${isLight ? "dark" : "high-contrast light"} mode`}
            title={`Switch to ${isLight ? "dark" : "high-contrast light"} mode`}
          >
            {isLight ? (
              <Sun className="size-4 text-amber-500 transition-transform hover:rotate-45" />
            ) : (
              <Moon className="size-4 text-primary transition-transform hover:-rotate-12" />
            )}
            {showLabel && (
              <span className="ml-2 text-xs font-mono">{isLight ? "Light Mode" : "Dark Mode"}</span>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs font-mono">
          Switch to {isLight ? "Dark Terminal" : "High-Contrast Light"} mode
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
