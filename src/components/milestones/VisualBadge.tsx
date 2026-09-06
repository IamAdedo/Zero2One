import React from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Crown,
  Flame,
  FlaskConical,
  Layers,
  Layout,
  Lock,
  Medal,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  Zap,
} from "lucide-react";
import type { MilestoneBadge, MilestoneTier } from "@/lib/milestones/types";
import { BADGE_TIER_STYLES } from "@/lib/milestones/catalog";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Crown,
  Flame,
  FlaskConical,
  Layers,
  Layout,
  Medal,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  Zap,
};

interface VisualBadgeProps {
  badge: MilestoneBadge;
  isUnlocked?: boolean;
  unlockedAt?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showTier?: boolean;
  showTitle?: boolean;
  progressPercent?: number;
  onClick?: () => void;
  className?: string;
}

export function VisualBadge({
  badge,
  isUnlocked = false,
  unlockedAt,
  size = "md",
  showTier = true,
  showTitle = false,
  progressPercent,
  onClick,
  className = "",
}: VisualBadgeProps) {
  const tierStyle = BADGE_TIER_STYLES[badge.tier];
  const IconComponent = ICON_MAP[badge.iconName] ?? Award;

  // Size configurations
  const sizeMap = {
    sm: {
      container: "size-12",
      iconSize: "size-5",
      fontSize: "text-[9px]",
      tierBadge: "text-[8px] px-1 py-0.5",
    },
    md: {
      container: "size-16",
      iconSize: "size-7",
      fontSize: "text-xs",
      tierBadge: "text-[9px] px-1.5 py-0.5",
    },
    lg: {
      container: "size-24",
      iconSize: "size-10",
      fontSize: "text-sm",
      tierBadge: "text-[10px] px-2 py-0.5",
    },
    xl: {
      container: "size-32",
      iconSize: "size-14",
      fontSize: "text-base",
      tierBadge: "text-xs px-2.5 py-1",
    },
  }[size];

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`group relative flex flex-col items-center select-none ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      {/* Outer Emblem Container */}
      <div
        className={`relative flex items-center justify-center rounded-2xl border transition-all duration-300 ${sizeMap.container} ${
          isUnlocked
            ? `${tierStyle.borderClass} bg-gradient-to-b ${tierStyle.bgGradient} shadow-md group-hover:scale-105 group-hover:shadow-lg`
            : "border-border/60 bg-muted/20 opacity-75 grayscale group-hover:opacity-90"
        }`}
        style={{
          boxShadow: isUnlocked ? `0 0 20px -2px ${tierStyle.glowColor}` : undefined,
        }}
      >
        {/* Inner geometric sheen */}
        <div className="absolute inset-1 rounded-xl border border-white/5 bg-gradient-to-tr from-white/0 via-white/5 to-white/10 pointer-events-none" />

        {/* Central Icon */}
        <div
          className={`relative z-10 transition-transform duration-300 group-hover:scale-110 ${
            isUnlocked ? tierStyle.iconColor : "text-muted-foreground"
          }`}
        >
          <IconComponent className={sizeMap.iconSize} />
        </div>

        {/* Locked Overlay Icon */}
        {!isUnlocked && (
          <div className="absolute -bottom-1 -right-1 z-20 flex size-5 items-center justify-center rounded-full border border-border bg-background/90 text-muted-foreground shadow-sm">
            <Lock className="size-3" />
          </div>
        )}

        {/* Unlocked Radiant Sparkle in XL/LG */}
        {isUnlocked && (size === "lg" || size === "xl") && (
          <div className="absolute -top-1 -right-1 z-20 flex size-6 items-center justify-center rounded-full border border-white/20 bg-background/90 text-primary shadow-sm animate-pulse">
            <Sparkles className="size-3.5" />
          </div>
        )}
      </div>

      {/* Tier Tag */}
      {showTier && (
        <span
          className={`mt-2 font-mono uppercase tracking-wider font-semibold rounded-full border ${sizeMap.tierBadge} ${
            isUnlocked
              ? tierStyle.badgePillBg
              : "bg-muted/50 text-muted-foreground border-border/50"
          }`}
        >
          {badge.tier}
        </span>
      )}

      {/* Title */}
      {showTitle && (
        <div className="mt-1.5 text-center max-w-[140px]">
          <p
            className={`font-semibold line-clamp-1 leading-snug ${sizeMap.fontSize} ${
              isUnlocked ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {badge.title}
          </p>
          {progressPercent !== undefined && !isUnlocked && (
            <div className="mt-1 w-full bg-muted/40 rounded-full h-1 overflow-hidden">
              <div
                className="bg-primary/60 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
