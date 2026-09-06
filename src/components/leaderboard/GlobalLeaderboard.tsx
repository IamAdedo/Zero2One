import { useState, useMemo, useRef } from "react";
import {
  Trophy,
  Medal,
  Flame,
  Zap,
  BookOpen,
  Search,
  Filter,
  ArrowUp,
  UserCheck,
  Sparkles,
  Award,
  Layers,
  ChevronRight,
} from "lucide-react";
import {
  buildLeaderboard,
  type LeaderboardMetric,
  type LeaderboardTimeframe,
  type LeaderboardEntry,
} from "@/lib/leaderboard";
import { tracks } from "@/data/curriculum";
import { type ProfileState } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface GlobalLeaderboardProps {
  profile: ProfileState;
  className?: string;
  defaultMetric?: LeaderboardMetric;
  defaultTimeframe?: LeaderboardTimeframe;
}

export function GlobalLeaderboard({
  profile,
  className,
  defaultMetric = "xp",
  defaultTimeframe = "all_time",
}: GlobalLeaderboardProps) {
  const [metric, setMetric] = useState<LeaderboardMetric>(defaultMetric);
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>(defaultTimeframe);
  const [selectedTrackId, setSelectedTrackId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const userRowRef = useRef<HTMLDivElement | null>(null);

  const {
    entries,
    currentUserEntry,
    totalCompetitors,
    userPercentile,
    aheadOfUser,
    pointsToNextRank,
  } = useMemo(() => {
    return buildLeaderboard(profile, {
      metric,
      timeframe,
      trackId: selectedTrackId,
      searchQuery,
    });
  }, [profile, metric, timeframe, selectedTrackId, searchQuery]);

  const topThree = useMemo(() => {
    return {
      first: entries[0] || null,
      second: entries[1] || null,
      third: entries[2] || null,
    };
  }, [entries]);

  function scrollToMyRank() {
    if (userRowRef.current) {
      userRowRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <div
      className={cn(
        "surface-panel rounded-2xl border border-border bg-card p-6 shadow-sm",
        className,
      )}
    >
      {/* HEADER WITH TITLE & METRIC TOGGLES */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-border/80 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-bold text-foreground flex items-center gap-2.5">
              <Trophy className="size-6 text-amber-400" />
              Global Engineering Leaderboard
            </h2>
            <Badge variant="outline" className="font-mono text-xs">
              {totalCompetitors} Competitors
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Compete with developers across all tracks. Earn XP through drills, tests, and course
            mastery.
          </p>
        </div>

        {/* METRIC & TIMEFRAME SELECTORS */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* XP vs MODULES TOGGLE */}
          <div className="inline-flex rounded-lg border border-border bg-background/60 p-1">
            <button
              onClick={() => setMetric("xp")}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-mono font-medium transition-all",
                metric === "xp"
                  ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Zap className="size-3.5" />
              Rank by XP
            </button>
            <button
              onClick={() => setMetric("modules")}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-mono font-medium transition-all",
                metric === "modules"
                  ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <BookOpen className="size-3.5" />
              Rank by Modules
            </button>
          </div>

          {/* TIMEFRAME TOGGLE */}
          <div className="inline-flex rounded-lg border border-border bg-background/60 p-1">
            {(
              [
                { key: "all_time", label: "All Time" },
                { key: "month", label: "This Month" },
                { key: "week", label: "This Week" },
              ] as Array<{ key: LeaderboardTimeframe; label: string }>
            ).map((t) => (
              <button
                key={t.key}
                onClick={() => setTimeframe(t.key)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-mono transition-all",
                  timeframe === t.key
                    ? "bg-secondary text-secondary-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH ROW */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 my-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search learners by username, name, or track..."
            className="pl-9 text-xs h-9"
          />
        </div>

        {/* TRACK FILTER CHIPS / SELECT */}
        <select
          value={selectedTrackId}
          onChange={(e) => setSelectedTrackId(e.target.value)}
          className="h-9 rounded-md border border-border bg-background px-3 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Career Tracks</option>
          {tracks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {/* TOP 3 PODIUM DISPLAY */}
      {topThree.first && (
        <div className="mb-8 mt-2 rounded-2xl border border-border/80 bg-background/40 p-6">
          <div className="text-center mb-6">
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">
              Top Ranked Engineers
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end max-w-3xl mx-auto">
            {/* 2ND PLACE PODIUM */}
            {topThree.second ? (
              <div className="flex flex-col items-center order-2 md:order-1">
                <div className="relative">
                  <div className="grid size-16 place-items-center rounded-full border-2 border-slate-300 bg-slate-800 text-slate-100 font-mono font-bold text-lg shadow-md">
                    {topThree.second.avatarInitials}
                  </div>
                  <div className="absolute -bottom-2 -right-1 grid size-6 place-items-center rounded-full bg-slate-300 text-slate-900 font-bold text-xs shadow-sm">
                    2
                  </div>
                </div>
                <p className="mt-3 font-semibold text-sm text-foreground text-center truncate max-w-[180px]">
                  {topThree.second.displayName}
                </p>
                <p className="text-xs text-muted-foreground font-mono">
                  @{topThree.second.username}
                </p>
                <Badge variant="outline" className="mt-1 text-[10px] font-mono border-slate-400/40">
                  {topThree.second.activeTrackTitle.split(" ")[0]}
                </Badge>

                {/* PODIUM STAND */}
                <div className="mt-3 w-full h-24 rounded-t-xl bg-gradient-to-t from-slate-900/60 to-slate-800/40 border-t-2 border-slate-400/60 flex flex-col items-center justify-center p-2">
                  <span className="font-mono text-sm font-bold text-slate-200">
                    {metric === "xp"
                      ? `${timeframe === "week" ? topThree.second.xpThisWeek : timeframe === "month" ? topThree.second.xpThisMonth : topThree.second.xp} XP`
                      : `${topThree.second.completedModulesCount} Modules`}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    🔥 {topThree.second.currentStreak}d streak
                  </span>
                </div>
              </div>
            ) : (
              <div className="order-2 md:order-1" />
            )}

            {/* 1ST PLACE PODIUM (CHAMPION) */}
            <div className="flex flex-col items-center order-1 md:order-2">
              <div className="relative">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-amber-400 animate-bounce">
                  <Trophy className="size-6 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                </div>
                <div className="grid size-20 place-items-center rounded-full border-3 border-amber-400 bg-amber-950/60 text-amber-200 font-mono font-bold text-xl shadow-[0_0_20px_rgba(251,191,36,0.3)]">
                  {topThree.first.avatarInitials}
                </div>
                <div className="absolute -bottom-2 -right-1 grid size-7 place-items-center rounded-full bg-amber-400 text-amber-950 font-bold text-xs shadow-md">
                  1
                </div>
              </div>
              <p className="mt-3 font-semibold text-base text-foreground text-center truncate max-w-[200px]">
                {topThree.first.displayName}
              </p>
              <p className="text-xs text-muted-foreground font-mono">@{topThree.first.username}</p>
              <Badge
                variant="outline"
                className="mt-1 text-[10px] font-mono border-amber-400/50 text-amber-300"
              >
                {topThree.first.activeTrackTitle.split(" ")[0]}
              </Badge>

              {/* PODIUM STAND */}
              <div className="mt-3 w-full h-32 rounded-t-xl bg-gradient-to-t from-amber-950/40 to-amber-900/30 border-t-2 border-amber-400 flex flex-col items-center justify-center p-2 shadow-lg">
                <span className="font-mono text-base font-bold text-amber-300">
                  {metric === "xp"
                    ? `${timeframe === "week" ? topThree.first.xpThisWeek : timeframe === "month" ? topThree.first.xpThisMonth : topThree.first.xp} XP`
                    : `${topThree.first.completedModulesCount} Modules`}
                </span>
                <span className="text-[11px] text-amber-200/80 font-mono">
                  🔥 {topThree.first.currentStreak}d streak • {topThree.first.badgesCount} badges
                </span>
              </div>
            </div>

            {/* 3RD PLACE PODIUM */}
            {topThree.third ? (
              <div className="flex flex-col items-center order-3">
                <div className="relative">
                  <div className="grid size-16 place-items-center rounded-full border-2 border-amber-700 bg-amber-950/40 text-amber-300 font-mono font-bold text-lg shadow-md">
                    {topThree.third.avatarInitials}
                  </div>
                  <div className="absolute -bottom-2 -right-1 grid size-6 place-items-center rounded-full bg-amber-700 text-amber-100 font-bold text-xs shadow-sm">
                    3
                  </div>
                </div>
                <p className="mt-3 font-semibold text-sm text-foreground text-center truncate max-w-[180px]">
                  {topThree.third.displayName}
                </p>
                <p className="text-xs text-muted-foreground font-mono">
                  @{topThree.third.username}
                </p>
                <Badge variant="outline" className="mt-1 text-[10px] font-mono border-amber-700/40">
                  {topThree.third.activeTrackTitle.split(" ")[0]}
                </Badge>

                {/* PODIUM STAND */}
                <div className="mt-3 w-full h-20 rounded-t-xl bg-gradient-to-t from-amber-950/30 to-amber-900/20 border-t-2 border-amber-700/60 flex flex-col items-center justify-center p-2">
                  <span className="font-mono text-sm font-bold text-amber-300">
                    {metric === "xp"
                      ? `${timeframe === "week" ? topThree.third.xpThisWeek : timeframe === "month" ? topThree.third.xpThisMonth : topThree.third.xp} XP`
                      : `${topThree.third.completedModulesCount} Modules`}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    🔥 {topThree.third.currentStreak}d streak
                  </span>
                </div>
              </div>
            ) : (
              <div className="order-3" />
            )}
          </div>
        </div>
      )}

      {/* CURRENT USER RANKING STATS BANNER */}
      <div className="mb-6 rounded-xl border border-primary/40 bg-primary/10 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="grid size-10 place-items-center rounded-full bg-primary font-mono text-sm font-bold text-primary-foreground">
            #{currentUserEntry.rank}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-foreground">Your Global Standing</span>
              <Badge variant="secondary" className="font-mono text-[10px]">
                Top {userPercentile}%
              </Badge>
              <Badge variant="outline" className="font-mono text-[10px]">
                {currentUserEntry.tier} Tier
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {aheadOfUser ? (
                <span>
                  Only{" "}
                  <strong className="text-primary font-mono">
                    {pointsToNextRank} {metric === "xp" ? "XP" : "module"}
                  </strong>{" "}
                  needed to overtake #{aheadOfUser.rank} (@{aheadOfUser.username})!
                </span>
              ) : (
                <span className="text-emerald-400 font-semibold">
                  ★ You are currently leading the leaderboard!
                </span>
              )}
            </p>
          </div>
        </div>

        <Button
          onClick={scrollToMyRank}
          variant="outline"
          size="sm"
          className="text-xs font-mono shrink-0 hover:border-primary"
        >
          <UserCheck className="size-3.5 mr-1.5" />
          Jump to My Position
        </Button>
      </div>

      {/* LEADERBOARD TABLE / LIST */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="grid grid-cols-12 gap-2 bg-muted/40 px-4 py-3 text-[11px] font-mono font-medium text-muted-foreground border-b border-border">
          <div className="col-span-2 sm:col-span-1 text-center">Rank</div>
          <div className="col-span-6 sm:col-span-5">Engineer</div>
          <div className="hidden sm:block sm:col-span-3">Focus Track</div>
          <div className="hidden sm:block sm:col-span-1 text-center">Streak</div>
          <div className="col-span-4 sm:col-span-2 text-right">
            {metric === "xp" ? "XP Score" : "Modules Done"}
          </div>
        </div>

        <div className="divide-y divide-border/60">
          {entries.map((entry) => {
            const isTopThree = entry.rank <= 3;
            const rankIcon =
              entry.rank === 1 ? (
                <Trophy className="size-4 text-amber-400" />
              ) : entry.rank === 2 ? (
                <Medal className="size-4 text-slate-300" />
              ) : entry.rank === 3 ? (
                <Medal className="size-4 text-amber-700" />
              ) : null;

            const scoreValue =
              metric === "xp"
                ? timeframe === "week"
                  ? entry.xpThisWeek
                  : timeframe === "month"
                    ? entry.xpThisMonth
                    : entry.xp
                : entry.completedModulesCount;

            return (
              <div
                key={entry.id}
                ref={entry.isCurrentUser ? userRowRef : undefined}
                className={cn(
                  "grid grid-cols-12 gap-2 px-4 py-3 items-center transition-colors text-xs",
                  entry.isCurrentUser
                    ? "bg-primary/10 border-l-4 border-l-primary font-medium"
                    : "hover:bg-muted/30",
                )}
              >
                {/* RANK COLUMN */}
                <div className="col-span-2 sm:col-span-1 flex items-center justify-center font-mono">
                  {rankIcon ? (
                    <div className="flex items-center gap-1 font-bold">{rankIcon}</div>
                  ) : (
                    <span className="text-muted-foreground font-semibold">#{entry.rank}</span>
                  )}
                </div>

                {/* USER COLUMN */}
                <div className="col-span-6 sm:col-span-5 flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-full font-mono text-xs font-bold",
                      isTopThree
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {entry.avatarInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="font-semibold text-foreground truncate">
                        {entry.displayName}
                      </span>
                      {entry.isCurrentUser && (
                        <span className="rounded-sm bg-primary px-1.5 py-0.2 text-[9px] font-mono font-bold text-primary-foreground uppercase">
                          YOU
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate font-mono">
                      @{entry.username}
                    </p>
                  </div>
                </div>

                {/* FOCUS TRACK */}
                <div className="hidden sm:block sm:col-span-3 truncate text-muted-foreground text-[11px]">
                  <span className="rounded-md border border-border/70 bg-background/50 px-2 py-0.5 font-mono truncate inline-block max-w-full">
                    {entry.activeTrackTitle}
                  </span>
                </div>

                {/* STREAK */}
                <div className="hidden sm:flex sm:col-span-1 items-center justify-center font-mono text-[11px] text-accent">
                  <Flame className="size-3 mr-1 fill-accent/20" />
                  {entry.currentStreak}d
                </div>

                {/* SCORE */}
                <div className="col-span-4 sm:col-span-2 text-right font-mono font-bold text-foreground">
                  <span className="text-primary">{scoreValue.toLocaleString()}</span>{" "}
                  <span className="text-[10px] text-muted-foreground font-normal">
                    {metric === "xp" ? "XP" : "mods"}
                  </span>
                </div>
              </div>
            );
          })}

          {entries.length === 0 && (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No competitors found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
