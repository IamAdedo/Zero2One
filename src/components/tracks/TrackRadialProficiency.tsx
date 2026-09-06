import { useMemo } from "react";
import { getLessons, getModules, type Track } from "@/data/curriculum";
import { useProfile } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import { Award, CheckCircle2 } from "lucide-react";

export type ProficiencyLevel =
  "Unranked" | "Novice" | "Apprentice" | "Competent" | "Proficient" | "Master";

export function getProficiencyLevel(percentage: number): {
  level: ProficiencyLevel;
  colorClass: string;
  badgeVariant: "default" | "secondary" | "outline";
} {
  if (percentage >= 100) {
    return {
      level: "Master",
      colorClass: "text-emerald-400 stroke-emerald-500",
      badgeVariant: "default",
    };
  }
  if (percentage >= 75) {
    return {
      level: "Proficient",
      colorClass: "text-primary stroke-primary",
      badgeVariant: "default",
    };
  }
  if (percentage >= 50) {
    return {
      level: "Competent",
      colorClass: "text-cyan-400 stroke-cyan-500",
      badgeVariant: "secondary",
    };
  }
  if (percentage >= 25) {
    return {
      level: "Apprentice",
      colorClass: "text-amber-400 stroke-amber-500",
      badgeVariant: "secondary",
    };
  }
  if (percentage > 0) {
    return {
      level: "Novice",
      colorClass: "text-blue-400 stroke-blue-500",
      badgeVariant: "outline",
    };
  }
  return {
    level: "Unranked",
    colorClass: "text-muted-foreground stroke-muted",
    badgeVariant: "outline",
  };
}

interface TrackRadialProficiencyProps {
  track: Track;
  size?: "sm" | "md" | "lg";
  showBadge?: boolean;
  showModuleCount?: boolean;
  className?: string;
}

export function TrackRadialProficiency({
  track,
  size = "md",
  showBadge = true,
  showModuleCount = true,
  className = "",
}: TrackRadialProficiencyProps) {
  const { profile } = useProfile();

  const { completedModules, totalModules, percentage } = useMemo(() => {
    const modules = getModules(track.id);
    if (modules.length === 0) {
      return { completedModules: 0, totalModules: 0, percentage: 0 };
    }

    let completed = 0;
    for (const m of modules) {
      const lessons = getLessons(m.id);
      if (lessons.length > 0 && lessons.every((l) => profile.completed[l.id])) {
        completed++;
      }
    }

    const pct = Math.round((completed / modules.length) * 100);
    return {
      completedModules: completed,
      totalModules: modules.length,
      percentage: pct,
    };
  }, [track.id, profile.completed]);

  const { level, colorClass, badgeVariant } = getProficiencyLevel(percentage);

  // SVG parameters based on size
  const config = {
    sm: {
      svgSize: 64,
      strokeWidth: 5,
      radius: 26,
      textSize: "text-xs font-bold",
      percentSize: "text-[10px]",
    },
    md: {
      svgSize: 96,
      strokeWidth: 7,
      radius: 40,
      textSize: "text-lg font-bold font-display",
      percentSize: "text-xs",
    },
    lg: {
      svgSize: 130,
      strokeWidth: 9,
      radius: 54,
      textSize: "text-2xl font-bold font-display",
      percentSize: "text-sm font-semibold",
    },
  }[size];

  const circumference = 2 * Math.PI * config.radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div
      className={`flex flex-col items-center text-center ${className}`}
      id={`radial-proficiency-${track.slug}`}
    >
      <div className="relative flex items-center justify-center">
        <svg
          width={config.svgSize}
          height={config.svgSize}
          className="-rotate-90 transform transition-all duration-700"
        >
          {/* Background track circle */}
          <circle
            cx={config.svgSize / 2}
            cy={config.svgSize / 2}
            r={config.radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={config.strokeWidth}
            className="text-muted/30"
          />

          {/* Active progress stroke */}
          <circle
            cx={config.svgSize / 2}
            cy={config.svgSize / 2}
            r={config.radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={config.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className={`transition-all duration-1000 ease-out ${colorClass}`}
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="flex items-baseline">
            <span className={`${config.textSize} text-foreground leading-none`}>{percentage}</span>
            <span className={`${config.percentSize} text-muted-foreground ml-0.5`}>%</span>
          </div>
          {size === "lg" && (
            <span className="text-[10px] uppercase font-mono text-muted-foreground tracking-wider mt-0.5">
              Proficiency
            </span>
          )}
        </div>
      </div>

      {showBadge && (
        <div className="mt-2 flex items-center gap-1.5">
          <Badge
            variant={badgeVariant}
            className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 ${
              percentage >= 100
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                : ""
            }`}
          >
            {percentage >= 100 ? (
              <CheckCircle2 className="size-3 mr-1" />
            ) : (
              <Award className="size-3 mr-1 opacity-80" />
            )}
            {level}
          </Badge>
        </div>
      )}

      {showModuleCount && (
        <p className="mt-1 text-[11px] font-mono text-muted-foreground">
          {completedModules} of {totalModules} modules
        </p>
      )}
    </div>
  );
}
