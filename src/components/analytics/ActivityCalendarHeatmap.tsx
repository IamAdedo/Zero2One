import { useState, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  Flame,
  Trophy,
  Zap,
  BookOpen,
  Info,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { generateHeatmapData, type HeatmapRange, type ActivityDay } from "@/lib/analytics/activity";
import { type ProfileState } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ActivityCalendarHeatmapProps {
  profile: ProfileState;
  className?: string;
  defaultRange?: HeatmapRange;
  showMetricsHeader?: boolean;
}

const LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-muted/40 border-border/40 hover:border-muted-foreground/50",
  1: "bg-emerald-950/70 border-emerald-800/80 hover:border-emerald-600 hover:bg-emerald-900",
  2: "bg-emerald-700/80 border-emerald-600/90 hover:border-emerald-400 hover:bg-emerald-600",
  3: "bg-emerald-500 border-emerald-400 hover:border-emerald-300 hover:bg-emerald-400",
  4: "bg-emerald-400 border-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.35)] hover:border-white hover:bg-emerald-300",
};

const DAY_LABELS = [
  { dayIndex: 1, label: "Mon" },
  { dayIndex: 3, label: "Wed" },
  { dayIndex: 5, label: "Fri" },
];

export function ActivityCalendarHeatmap({
  profile,
  className,
  defaultRange = "6m",
  showMetricsHeader = true,
}: ActivityCalendarHeatmapProps) {
  const [range, setRange] = useState<HeatmapRange>(defaultRange);
  const [hoveredDay, setHoveredDay] = useState<ActivityDay | null>(null);

  const heatmap = useMemo(() => {
    return generateHeatmapData(profile, range);
  }, [profile, range]);

  return (
    <div
      className={cn(
        "surface-panel rounded-2xl border border-border bg-card p-6 shadow-sm",
        className,
      )}
    >
      {/* HEADER WITH TITLE & RANGE SELECTOR */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-semibold text-foreground flex items-center gap-2">
              <CalendarIcon className="size-5 text-primary" />
              Daily Learning Consistency
            </h2>
            <Badge variant="outline" className="font-mono text-xs">
              {heatmap.summary.totalActiveDays} Active Days
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Visual tracking of daily lesson completions, drills, and streak milestones over time.
          </p>
        </div>

        {/* RANGE TOGGLES */}
        <div className="inline-flex rounded-lg border border-border bg-background/60 p-1 self-start sm:self-auto">
          {(
            [
              { key: "3m", label: "3 Months" },
              { key: "6m", label: "6 Months" },
              { key: "1y", label: "1 Year" },
            ] as Array<{ key: HeatmapRange; label: string }>
          ).map((item) => (
            <button
              key={item.key}
              onClick={() => setRange(item.key)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-mono font-medium transition-all",
                range === item.key
                  ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* METRICS ROW */}
      {showMetricsHeader && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 my-5">
          <div className="rounded-xl border border-border/70 bg-background/50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Total Active Days</span>
              <CalendarIcon className="size-3.5 text-primary" />
            </div>
            <p className="mt-1.5 font-display text-xl font-bold tracking-tight text-foreground">
              {heatmap.summary.totalActiveDays}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground font-mono">
              {heatmap.summary.consistencyRate}% consistency rate
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-background/50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Current Streak</span>
              <Flame className="size-3.5 text-accent fill-accent/20" />
            </div>
            <p className="mt-1.5 font-display text-xl font-bold tracking-tight text-foreground">
              {heatmap.summary.currentStreak} days
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground font-mono">
              Best streak: {heatmap.summary.maxStreak}d
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-background/50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Completions</span>
              <BookOpen className="size-3.5 text-emerald-400" />
            </div>
            <p className="mt-1.5 font-display text-xl font-bold tracking-tight text-foreground">
              {heatmap.summary.totalCompletions}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground font-mono">
              Avg {heatmap.summary.averagePerActiveDay}/active day
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-background/50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Period XP</span>
              <Zap className="size-3.5 text-amber-400 fill-amber-400/20" />
            </div>
            <p className="mt-1.5 font-display text-xl font-bold tracking-tight text-foreground">
              +{heatmap.summary.totalXp} XP
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground font-mono">
              from consistent learning
            </p>
          </div>
        </div>
      )}

      {/* HEATMAP GRID CONTAINER WITH HORIZONTAL SCROLL FOR SMALL SCREENS */}
      <div className="overflow-x-auto pb-2 pt-1">
        <TooltipProvider delayDuration={0}>
          <div className="min-w-fit flex flex-col gap-1.5">
            {/* MONTH LABELS ROW */}
            <div className="flex pl-8 text-[10px] font-mono text-muted-foreground h-4 relative">
              {heatmap.monthHeaders.map((m, idx) => (
                <div
                  key={`${m.label}-${idx}`}
                  style={{
                    position: "absolute",
                    left: `${m.weekIndex * 15 + 32}px`,
                  }}
                  className="whitespace-nowrap font-medium"
                >
                  {m.label}
                </div>
              ))}
            </div>

            {/* MAIN GRID: DAY LABELS (LEFT) + WEEKS COLUMNS */}
            <div className="flex gap-1.5 items-start">
              {/* DAY OF WEEK AXIS */}
              <div className="flex flex-col gap-1 pr-1.5 text-[9px] font-mono text-muted-foreground pt-0.5 w-7 text-right select-none">
                <span className="h-3 leading-3 opacity-0">Sun</span>
                <span className="h-3 leading-3">Mon</span>
                <span className="h-3 leading-3 opacity-0">Tue</span>
                <span className="h-3 leading-3">Wed</span>
                <span className="h-3 leading-3 opacity-0">Thu</span>
                <span className="h-3 leading-3">Fri</span>
                <span className="h-3 leading-3 opacity-0">Sat</span>
              </div>

              {/* WEEKS COLUMNS */}
              <div className="flex gap-1">
                {heatmap.weeks.map((week) => (
                  <div key={week.weekIndex} className="flex flex-col gap-1">
                    {week.days.map((day) => {
                      return (
                        <Tooltip key={day.date}>
                          <TooltipTrigger asChild>
                            <div
                              onMouseEnter={() => setHoveredDay(day)}
                              className={cn(
                                "size-3 rounded-[3px] border transition-all cursor-pointer",
                                LEVEL_COLORS[day.level],
                                day.isToday &&
                                  "ring-2 ring-primary ring-offset-1 ring-offset-background",
                                day.isFuture && "opacity-20 cursor-not-allowed",
                              )}
                              role="gridcell"
                              aria-label={`${day.formattedDate}: ${day.count} activities`}
                            />
                          </TooltipTrigger>
                          <TooltipContent
                            side="top"
                            sideOffset={6}
                            className="z-50 border border-border/80 bg-popover/95 backdrop-blur-md p-2.5 text-popover-foreground shadow-xl rounded-xl"
                          >
                            <div className="space-y-1">
                              <p className="font-semibold text-xs text-foreground">
                                {day.formattedDate}
                              </p>
                              <div className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    "inline-block size-2 rounded-full",
                                    day.count > 0 ? "bg-emerald-400" : "bg-muted-foreground/50",
                                  )}
                                />
                                <span className="text-xs font-mono">
                                  {day.count === 0
                                    ? "No activity recorded"
                                    : `${day.count} lesson${day.count === 1 ? "" : "s"} & drill${day.count === 1 ? "" : "s"} completed`}
                                </span>
                              </div>
                              {day.count > 0 && (
                                <p className="text-[10px] font-mono text-primary flex items-center gap-1">
                                  <Zap className="size-3 fill-primary/30" />+{day.xpEstimate} XP
                                  earned
                                </p>
                              )}
                              {day.isToday && (
                                <p className="text-[10px] font-mono text-accent font-semibold">
                                  ★ Today
                                </p>
                              )}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TooltipProvider>
      </div>

      {/* FOOTER: LEGEND & HELPER */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-border/60 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Sparkles className="size-3.5 text-primary" />
          <span className="text-[11px]">
            {hoveredDay
              ? `${hoveredDay.formattedDate}: ${hoveredDay.count} completions (${hoveredDay.xpEstimate} XP)`
              : "Hover over any cell to inspect exact daily activity and XP."}
          </span>
        </div>

        {/* INTENSITY SCALE LEGEND */}
        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <span>Less</span>
          <div className="flex items-center gap-1">
            <span
              className={cn("size-2.5 rounded-[2px] border", LEVEL_COLORS[0])}
              title="0 completions"
            />
            <span
              className={cn("size-2.5 rounded-[2px] border", LEVEL_COLORS[1])}
              title="1-2 completions"
            />
            <span
              className={cn("size-2.5 rounded-[2px] border", LEVEL_COLORS[2])}
              title="3-4 completions"
            />
            <span
              className={cn("size-2.5 rounded-[2px] border", LEVEL_COLORS[3])}
              title="5-6 completions"
            />
            <span
              className={cn("size-2.5 rounded-[2px] border", LEVEL_COLORS[4])}
              title="7+ completions"
            />
          </div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
