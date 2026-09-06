import React from "react";
import { Link } from "@tanstack/react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CheckCircle2, Lock, Sparkles, Trophy, Zap } from "lucide-react";
import type { MilestoneBadge, MilestoneProgress } from "@/lib/milestones/types";
import { BADGE_TIER_STYLES } from "@/lib/milestones/catalog";
import { VisualBadge } from "./VisualBadge";
import { tracks } from "@/data/curriculum";

interface MilestoneDetailModalProps {
  progress: MilestoneProgress | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MilestoneDetailModal({
  progress,
  isOpen,
  onOpenChange,
}: MilestoneDetailModalProps) {
  if (!progress) return null;

  const { badge, isUnlocked, unlockedAt, current, total, percentage } = progress;
  const tierStyle = BADGE_TIER_STYLES[badge.tier];
  const track = badge.trackId ? tracks.find((t) => t.id === badge.trackId) : null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border bg-card p-6 sm:max-w-lg">
        <DialogHeader className="text-center">
          <div className="flex justify-center py-4">
            <VisualBadge
              badge={badge}
              isUnlocked={isUnlocked}
              unlockedAt={unlockedAt}
              size="xl"
              showTier={false}
            />
          </div>

          <div className="flex items-center justify-center gap-2">
            <Badge
              variant="outline"
              className={`font-mono text-xs uppercase tracking-wider ${
                isUnlocked
                  ? tierStyle.badgePillBg
                  : "bg-muted/50 text-muted-foreground border-border"
              }`}
            >
              {badge.tier} Milestone
            </Badge>

            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/20 font-mono text-xs"
            >
              +{badge.xpReward} XP
            </Badge>
          </div>

          <DialogTitle className="mt-3 font-display text-2xl font-bold">{badge.title}</DialogTitle>

          <DialogDescription className="text-sm text-muted-foreground">
            {badge.description}
          </DialogDescription>
        </DialogHeader>

        {/* Milestone Criteria & Status */}
        <div className="mt-4 space-y-4 rounded-xl border border-border/70 bg-background/50 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Unlock Requirement
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">{badge.criteria}</p>
            </div>
            {isUnlocked ? (
              <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20 shrink-0">
                <CheckCircle2 className="size-3.5" />
                Unlocked
              </div>
            ) : (
              <div className="flex items-center gap-1.5 rounded-full bg-muted/60 px-2.5 py-1 text-xs font-medium text-muted-foreground border border-border shrink-0">
                <Lock className="size-3.5" />
                Locked
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5 font-mono">
              <span>Progress</span>
              <span>
                {current} / {total} ({percentage}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted/60">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  isUnlocked
                    ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                    : "bg-primary"
                }`}
                style={{ width: `${Math.min(100, Math.max(isUnlocked ? 100 : 0, percentage))}%` }}
              />
            </div>
          </div>

          {/* Unlock Date / Metadata */}
          {isUnlocked && unlockedAt && (
            <div className="border-t border-border/50 pt-2.5 text-xs text-muted-foreground flex items-center justify-between">
              <span>Earned on</span>
              <span className="font-mono text-foreground font-medium">
                {new Date(unlockedAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>

          {track && (
            <Button asChild onClick={() => onOpenChange(false)}>
              <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                Go to {track.primaryLanguage} Track
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          )}

          {!track && !isUnlocked && (
            <Button asChild onClick={() => onOpenChange(false)}>
              <Link to="/dashboard">
                Continue Learning
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
