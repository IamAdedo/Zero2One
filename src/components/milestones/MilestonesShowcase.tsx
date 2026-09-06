import React, { useState, useMemo } from "react";
import { Search, Trophy, Medal, Flame, CheckCircle2, Lock, Sparkles, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProfileState } from "@/lib/progress";
import type { MilestoneBadge, MilestoneProgress } from "@/lib/milestones/types";
import {
  getAllMilestones,
  getTrackMasteryBadges,
  TRACK_VOLUME_MILESTONES,
  MODULE_VOLUME_MILESTONES,
  PRACTICE_MILESTONES,
  getAllModuleMilestoneBadges,
  BADGE_TIER_STYLES,
} from "@/lib/milestones";
import { getMilestoneProgress } from "@/lib/milestones/evaluator";
import { VisualBadge } from "./VisualBadge";
import { MilestoneDetailModal } from "./MilestoneDetailModal";

interface MilestonesShowcaseProps {
  profile: ProfileState;
  className?: string;
  initialFilter?: "all" | "tracks" | "modules" | "special" | "unlocked";
}

export function MilestonesShowcase({
  profile,
  className = "",
  initialFilter = "all",
}: MilestonesShowcaseProps) {
  const [activeFilter, setActiveFilter] = useState<
    "all" | "tracks" | "modules" | "special" | "unlocked"
  >(initialFilter);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProgress, setSelectedProgress] = useState<MilestoneProgress | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Compute all milestone progress items
  const allMilestones = useMemo(() => getAllMilestones(), []);
  const allProgressList = useMemo(() => {
    return allMilestones.map((b) => getMilestoneProgress(b, profile));
  }, [allMilestones, profile]);

  // Overall Statistics
  const stats = useMemo(() => {
    const total = allProgressList.length;
    const unlocked = allProgressList.filter((p) => p.isUnlocked);
    const unlockedCount = unlocked.length;
    const totalXp = unlocked.reduce((sum, p) => sum + p.badge.xpReward, 0);

    const trackBadges = allProgressList.filter((p) => p.badge.type === "track_mastery");
    const tracksMastered = trackBadges.filter((p) => p.isUnlocked && p.badge.trackId).length;

    const moduleBadges = allProgressList.filter(
      (p) => p.badge.type === "module_completion" || p.badge.type === "module_threshold",
    );
    const modulesUnlocked = moduleBadges.filter((p) => p.isUnlocked).length;

    const percentage = total > 0 ? Math.round((unlockedCount / total) * 100) : 0;

    return {
      total,
      unlockedCount,
      percentage,
      totalXp,
      tracksMastered,
      modulesUnlocked,
    };
  }, [allProgressList]);

  // Filtered List
  const filteredList = useMemo(() => {
    return allProgressList.filter((p) => {
      // Category filter
      if (activeFilter === "tracks") {
        if (p.badge.type !== "track_mastery") return false;
      } else if (activeFilter === "modules") {
        if (p.badge.type !== "module_completion" && p.badge.type !== "module_threshold")
          return false;
      } else if (activeFilter === "special") {
        if (p.badge.type !== "special") return false;
      } else if (activeFilter === "unlocked") {
        if (!p.isUnlocked) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = p.badge.title.toLowerCase().includes(q);
        const matchDesc = p.badge.description.toLowerCase().includes(q);
        const matchCriteria = p.badge.criteria.toLowerCase().includes(q);
        const matchTier = p.badge.tier.toLowerCase().includes(q);
        return matchTitle || matchDesc || matchCriteria || matchTier;
      }

      return true;
    });
  }, [allProgressList, activeFilter, searchQuery]);

  function handleBadgeClick(progress: MilestoneProgress) {
    setSelectedProgress(progress);
    setIsDetailOpen(true);
  }

  return (
    <section className={`surface-panel rounded-2xl border border-border bg-card p-6 ${className}`}>
      {/* Header & Stats Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="size-5 text-primary" />
            <h2 className="font-display text-xl font-bold">Milestones & Visual Badges</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Earn permanent prestige insignia and bonus XP by mastering modules and career tracks.
          </p>
        </div>

        {/* Aggregate Badges Metric Card */}
        <div className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-4 py-2.5 shrink-0">
          <div className="text-right">
            <p className="text-xs text-muted-foreground uppercase font-mono font-medium">
              Vault Status
            </p>
            <p className="text-sm font-bold font-mono text-foreground">
              {stats.unlockedCount} / {stats.total} Badges
            </p>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="text-right">
            <p className="text-xs text-muted-foreground uppercase font-mono font-medium">
              Milestone XP
            </p>
            <p className="text-sm font-bold font-mono text-emerald-400">+{stats.totalXp} XP</p>
          </div>
        </div>
      </div>

      {/* Progress Metric Bar */}
      <div className="mt-4 rounded-xl border border-border/70 bg-background/40 p-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground font-mono mb-2">
          <span>Overall Milestones Completion Rate</span>
          <span className="font-semibold text-foreground">{stats.percentage}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted/60">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary via-emerald-500 to-cyan-400 transition-all duration-500"
            style={{ width: `${stats.percentage}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4 font-mono">
          <div className="rounded-lg bg-card/60 p-2 border border-border/50 text-center">
            <span className="text-muted-foreground block text-[10px] uppercase">
              Tracks Mastered
            </span>
            <span className="font-bold text-foreground text-sm">{stats.tracksMastered} Tracks</span>
          </div>
          <div className="rounded-lg bg-card/60 p-2 border border-border/50 text-center">
            <span className="text-muted-foreground block text-[10px] uppercase">
              Modules Conquered
            </span>
            <span className="font-bold text-foreground text-sm">
              {stats.modulesUnlocked} Modules
            </span>
          </div>
          <div className="rounded-lg bg-card/60 p-2 border border-border/50 text-center">
            <span className="text-muted-foreground block text-[10px] uppercase">
              Unlocked Badges
            </span>
            <span className="font-bold text-emerald-400 text-sm">{stats.unlockedCount} Earned</span>
          </div>
          <div className="rounded-lg bg-card/60 p-2 border border-border/50 text-center">
            <span className="text-muted-foreground block text-[10px] uppercase">Locked Goals</span>
            <span className="font-bold text-muted-foreground text-sm">
              {stats.total - stats.unlockedCount} Remaining
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Controls */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeFilter === "all"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            All ({stats.total})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("tracks")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeFilter === "tracks"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            100% Track Mastery
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("modules")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeFilter === "modules"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Module Milestones
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("special")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeFilter === "special"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Engineering & Streaks
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("unlocked")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeFilter === "unlocked"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Unlocked ({stats.unlockedCount})
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative sm:w-60">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search milestones..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-xs h-8 bg-background/50 border-border/80"
          />
        </div>
      </div>

      {/* Badges Grid */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredList.length === 0 ? (
          <div className="col-span-full rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No milestones found matching your filter or search query.
          </div>
        ) : (
          filteredList.map((item) => {
            const { badge, isUnlocked, unlockedAt, current, total, percentage } = item;
            const tierStyle = BADGE_TIER_STYLES[badge.tier];

            return (
              <div
                key={badge.id}
                onClick={() => handleBadgeClick(item)}
                className={`group relative flex items-center gap-4 rounded-xl border p-4 transition-all duration-200 cursor-pointer ${
                  isUnlocked
                    ? "border-border bg-card/80 hover:border-primary/50 hover:bg-card hover:shadow-md"
                    : "border-border/40 bg-card/30 opacity-75 hover:opacity-90 hover:border-border"
                }`}
              >
                {/* Visual Badge Icon */}
                <div className="shrink-0">
                  <VisualBadge
                    badge={badge}
                    isUnlocked={isUnlocked}
                    unlockedAt={unlockedAt}
                    size="md"
                    showTier={false}
                  />
                </div>

                {/* Badge Meta Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[9px] uppercase tracking-wider font-semibold rounded-full px-1.5 py-0.5 border ${
                        isUnlocked
                          ? tierStyle.badgePillBg
                          : "bg-muted/50 text-muted-foreground border-border/50"
                      }`}
                    >
                      {badge.tier}
                    </span>
                    <span className="font-mono text-[10px] text-primary">+{badge.xpReward} XP</span>
                  </div>

                  <p
                    className={`mt-1 font-semibold text-sm truncate leading-tight ${
                      isUnlocked
                        ? "text-foreground group-hover:text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    {badge.title}
                  </p>

                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                    {badge.criteria}
                  </p>

                  {/* Progress Indicator */}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-full bg-muted/60 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isUnlocked ? "bg-emerald-500" : "bg-primary/70"
                        }`}
                        style={{ width: `${Math.min(100, isUnlocked ? 100 : percentage)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                      {isUnlocked ? "100%" : `${percentage}%`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Inspector Dialog */}
      <MilestoneDetailModal
        progress={selectedProgress}
        isOpen={isDetailOpen}
        onOpenChange={setIsDetailOpen}
      />
    </section>
  );
}
