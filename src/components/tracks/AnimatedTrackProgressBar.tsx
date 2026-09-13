import React from "react";

export interface AnimatedTrackProgressBarProps {
  percentage: number;
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "default" | "active" | "success" | "amber";
  showBeacon?: boolean;
  showShimmer?: boolean;
  className?: string;
  barClassName?: string;
  ariaLabel?: string;
}

export function AnimatedTrackProgressBar({
  percentage,
  size = "sm",
  variant = "default",
  showBeacon = true,
  showShimmer = true,
  className = "",
  barClassName = "",
  ariaLabel = "Career track progress",
}: AnimatedTrackProgressBarProps) {
  // Clamp between 0 and 100
  const clampedPercentage = Math.max(0, Math.min(100, Math.round(percentage)));
  const isComplete = clampedPercentage === 100;
  const isInProgress = clampedPercentage > 0 && !isComplete;

  // Height mappings
  const heightClasses = {
    xs: "h-1.5",
    sm: "h-2",
    md: "h-2.5",
    lg: "h-3.5",
  }[size];

  // Color scheme based on status and variant
  const getFillColor = () => {
    if (isComplete) {
      return "bg-gradient-to-r from-emerald-500 to-teal-400";
    }
    if (variant === "amber") {
      return "bg-gradient-to-r from-amber-500 to-orange-400";
    }
    if (variant === "active") {
      return "bg-gradient-to-r from-cyan-500 via-primary to-emerald-400";
    }
    return "bg-gradient-to-r from-primary/90 to-primary";
  };

  return (
    <div
      role="progressbar"
      aria-valuenow={clampedPercentage}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
      className={`w-full overflow-hidden rounded-full bg-muted/70 border border-border/40 relative shadow-inner ${heightClasses} ${className}`}
    >
      {/* Animated Fill Bar */}
      <div
        className={`h-full rounded-full track-progress-bar-fill ${getFillColor()} ${
          isInProgress && showShimmer ? "track-progress-bar-shimmer" : ""
        } ${barClassName}`}
        style={{ width: `${clampedPercentage}%` }}
      >
        {/* Leading-edge glowing pulse beacon */}
        {showBeacon && isInProgress && clampedPercentage > 3 && (
          <span
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 size-2 rounded-full bg-white track-progress-glow-beacon pointer-events-none"
            title={`${clampedPercentage}% complete`}
          />
        )}
      </div>
    </div>
  );
}
