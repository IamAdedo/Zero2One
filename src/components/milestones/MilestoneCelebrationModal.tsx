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
import { ArrowRight, Flame, Sparkles, Trophy } from "lucide-react";
import type { MilestoneBadge } from "@/lib/milestones/types";
import { BADGE_TIER_STYLES } from "@/lib/milestones/catalog";
import { VisualBadge } from "./VisualBadge";

interface MilestoneCelebrationModalProps {
  badges: MilestoneBadge[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MilestoneCelebrationModal({
  badges,
  isOpen,
  onOpenChange,
}: MilestoneCelebrationModalProps) {
  if (!badges || badges.length === 0) return null;

  // Primary badge to showcase
  const primaryBadge = badges[0];
  const isTrackMastery = badges.some((b) => b.type === "track_mastery");
  const isModuleMilestone = badges.some(
    (b) => b.type === "module_completion" || b.type === "module_threshold",
  );
  const tierStyle = BADGE_TIER_STYLES[primaryBadge.tier];

  const totalXp = badges.reduce((sum, b) => sum + b.xpReward, 0);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border bg-card p-6 text-center sm:max-w-lg overflow-hidden">
        {/* Ambient Celebration Radiance */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 size-72 rounded-full opacity-30 blur-3xl pointer-events-none"
          style={{ backgroundColor: tierStyle.glowColor }}
        />

        <DialogHeader className="text-center relative z-10">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5 animate-spin" />
            {isTrackMastery
              ? "100% CAREER TRACK MASTERED!"
              : isModuleMilestone
                ? "MODULE MILESTONE ACHIEVED!"
                : "NEW MILESTONE UNLOCKED!"}
          </div>

          <div className="flex justify-center py-6">
            <VisualBadge
              badge={primaryBadge}
              isUnlocked={true}
              size="xl"
              showTier={false}
              className="animate-bounce"
            />
          </div>

          <div className="flex items-center justify-center gap-2">
            <Badge
              variant="outline"
              className={`font-mono text-xs uppercase tracking-wider ${tierStyle.badgePillBg}`}
            >
              {primaryBadge.tier} Tier
            </Badge>

            <Badge
              variant="outline"
              className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-xs font-bold"
            >
              +{totalXp} BONUS XP
            </Badge>
          </div>

          <DialogTitle className="mt-3 font-display text-2xl font-bold tracking-tight">
            {primaryBadge.title}
          </DialogTitle>

          <DialogDescription className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">
            {primaryBadge.description}
          </DialogDescription>
        </DialogHeader>

        {/* Multi-badge showcase if more than 1 badge unlocked simultaneously */}
        {badges.length > 1 && (
          <div className="mt-4 rounded-xl border border-border bg-background/50 p-3 text-left">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              Also Unlocked ({badges.length - 1} more):
            </p>
            <div className="space-y-2">
              {badges.slice(1).map((b) => (
                <div key={b.id} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground truncate max-w-[240px]">
                    {b.title}
                  </span>
                  <span className="font-mono text-primary">+{b.xpReward} XP</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center relative z-10">
          <Button
            size="lg"
            className="w-full sm:w-auto font-semibold"
            onClick={() => onOpenChange(false)}
          >
            Claim Milestone & Continue
            <ArrowRight className="ml-2 size-4" />
          </Button>

          <Button
            asChild
            variant="outline"
            size="lg"
            className="w-full sm:w-auto"
            onClick={() => onOpenChange(false)}
          >
            <Link to="/profile">View In Profile Vault</Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
