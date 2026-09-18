import React from "react";
import { Clock } from "lucide-react";
import { calculateReadingTime } from "@/lib/reading-time";

interface EstimatedReadingTimeBadgeProps {
  content?: string | null;
  minutes?: number;
  showIcon?: boolean;
  className?: string;
  detailed?: boolean;
}

export function EstimatedReadingTimeBadge({
  content,
  minutes: explicitMinutes,
  showIcon = true,
  className = "",
  detailed = false,
}: EstimatedReadingTimeBadgeProps) {
  const result = calculateReadingTime(content);
  const minutes = explicitMinutes !== undefined ? explicitMinutes : result.minutes;
  const label = detailed ? `${minutes} min read time` : `${minutes} min read`;

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground ${className}`}
      title={result.detailedLabel}
    >
      {showIcon && <Clock className="size-3 text-muted-foreground/80 shrink-0" />}
      <span>{label}</span>
    </span>
  );
}
