import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  Flame,
  Shield,
  Zap,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { useProfile, getNextLessonForTrack } from "@/lib/progress";
import { tracks } from "@/data/curriculum";
import { streakMultiplier } from "@/lib/gamification/streak-calculator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface HeaderStreakCounterProps {
  className?: string;
}

export function HeaderStreakCounter({ className = "" }: HeaderStreakCounterProps) {
  const { profile } = useProfile();

  const today = new Date().toISOString().slice(0, 10);
  const isActiveToday = profile.lastActiveDay === today;
  const currentStreak = profile.currentStreak || 0;
  const maxStreak = profile.maxStreak || currentStreak;
  const freezeTokens = profile.freezeTokens || 0;
  const multiplier = streakMultiplier(currentStreak);

  // Active track next lesson resolution for direct resume
  const nextLessonId = useMemo(() => {
    const activeTrack = tracks.find((t) => t.id === profile.activeTrackId) || tracks[0];
    if (activeTrack) {
      const next = getNextLessonForTrack(activeTrack.id, profile);
      return next.lesson?.id || "pt-m1-l1";
    }
    return "pt-m1-l1";
  }, [profile]);

  // Rolling 7-day calendar dots (Mon-Sun)
  const weekDays = useMemo(() => {
    const days = [];
    const now = new Date();
    const dayOfWeek = (now.getDay() + 6) % 7; // Monday = 0
    const monday = new Date(now);
    monday.setDate(now.getDate() - dayOfWeek);

    const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const isPast = i < dayOfWeek;
      const isCurrent = i === dayOfWeek;
      const isFuture = i > dayOfWeek;

      const isCompleted =
        (isCurrent && isActiveToday) ||
        (isPast && (dayOfWeek - i < currentStreak || isActiveToday));

      days.push({
        label: dayLabels[i],
        dateStr: d.toISOString().slice(0, 10),
        isCurrent,
        isPast,
        isFuture,
        isCompleted,
      });
    }
    return days;
  }, [currentStreak, isActiveToday]);

  return (
    <div
      id="dashboard-header-streak-counter"
      className={`relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm ${className}`}
    >
      {/* Background ambient gradient */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative z-10">
        {/* Left: Flame Icon + Main Consecutive Days Counter */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div
            className={`relative flex size-16 sm:size-20 shrink-0 items-center justify-center rounded-2xl border transition-all ${
              currentStreak > 0
                ? "border-amber-500/40 bg-gradient-to-br from-amber-500/20 via-orange-500/15 to-primary/20 text-amber-500 shadow-lg shadow-amber-500/10"
                : "border-border bg-muted/40 text-muted-foreground"
            }`}
          >
            <Flame
              className={`size-9 sm:size-11 transition-transform ${
                currentStreak > 0 ? "animate-pulse text-amber-500" : "text-muted-foreground"
              }`}
            />
            {currentStreak > 0 && (
              <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-amber-500 text-[11px] font-bold text-black shadow-md font-mono">
                {currentStreak}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                {currentStreak}{" "}
                <span className="text-base sm:text-lg font-normal text-muted-foreground">
                  {currentStreak === 1 ? "day streak" : "consecutive days"}
                </span>
              </span>

              {multiplier > 1.0 && (
                <Badge
                  variant="outline"
                  className="border-amber-500/40 bg-amber-500/15 text-amber-500 font-mono text-xs font-semibold"
                >
                  <Sparkles className="mr-1 size-3 text-amber-400" />
                  {multiplier}x XP Multiplier
                </Badge>
              )}

              {freezeTokens > 0 && (
                <Badge
                  variant="outline"
                  className="border-cyan-500/40 bg-cyan-500/15 text-cyan-500 font-mono text-xs"
                  title="Streak Freeze Shields protect your streak if you miss a day"
                >
                  <Shield className="mr-1 size-3 text-cyan-400" />
                  {freezeTokens} Freeze {freezeTokens === 1 ? "Shield" : "Shields"}
                </Badge>
              )}
            </div>

            <p className="text-xs sm:text-sm text-muted-foreground">
              {isActiveToday ? (
                <span className="inline-flex items-center text-emerald-500 font-medium">
                  <CheckCircle2 className="mr-1.5 size-4 shrink-0" />
                  Daily drill completed today! Your streak is safely secured.
                </span>
              ) : (
                <span className="inline-flex items-center text-amber-600 dark:text-amber-400 font-medium">
                  <Clock className="mr-1.5 size-4 shrink-0" />
                  Complete at least 1 coding drill today to keep your streak alive.
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Center/Right: 7-Day Visual Mini-Calendar + Quick Action */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 lg:gap-6">
          {/* 7-day rolling dots */}
          <div className="flex items-center gap-1.5 p-2 rounded-xl bg-muted/40 border border-border/60">
            {weekDays.map((day, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center gap-1"
                title={`${day.dateStr}: ${
                  day.isCompleted ? "Drill Completed" : day.isCurrent ? "Today" : "Pending"
                }`}
              >
                <span
                  className={`text-[10px] font-mono font-medium ${
                    day.isCurrent ? "text-foreground font-bold" : "text-muted-foreground"
                  }`}
                >
                  {day.label}
                </span>
                <div
                  className={`flex size-6 sm:size-7 items-center justify-center rounded-lg text-[10px] font-mono transition-all ${
                    day.isCompleted
                      ? "bg-amber-500 text-black font-bold shadow-xs"
                      : day.isCurrent
                        ? "border-2 border-dashed border-amber-500/70 text-amber-500 bg-amber-500/10 font-bold"
                        : "bg-muted/60 text-muted-foreground/50"
                  }`}
                >
                  {day.isCompleted ? (
                    <Flame className="size-3.5 fill-current" />
                  ) : day.isCurrent ? (
                    <span className="text-[10px]">●</span>
                  ) : (
                    <span className="text-[9px] opacity-40">·</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Action CTA */}
          <Button
            asChild
            size="sm"
            className={`cursor-pointer whitespace-nowrap font-mono text-xs ${
              isActiveToday
                ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                : "bg-amber-500 hover:bg-amber-600 text-black font-bold shadow-md shadow-amber-500/20"
            }`}
          >
            <Link
              to="/workspace/$lessonId"
              params={{ lessonId: nextLessonId }}
              search={{ phase: "drill" }}
            >
              {isActiveToday ? "Practice Next Drill" : "Conquer Daily Drill"}
              <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
