import { useMemo } from "react";
import { useProfile } from "@/lib/progress";
import { streakMultiplier } from "@/lib/gamification/streak-calculator";
import { Badge } from "@/components/ui/badge";
import { Flame, Shield, Trophy, Zap, AlertCircle, CheckCircle2 } from "lucide-react";

interface DailyStreakCounterProps {
  variant?: "card" | "compact" | "banner";
  className?: string;
}

export function DailyStreakCounter({ variant = "card", className = "" }: DailyStreakCounterProps) {
  const { profile } = useProfile();

  const today = new Date().toISOString().slice(0, 10);
  const isActiveToday = profile.lastActiveDay === today;
  const currentStreak = profile.currentStreak || 0;
  const maxStreak = profile.maxStreak || currentStreak;
  const freezeTokens = profile.freezeTokens || 0;
  const multiplier = streakMultiplier(currentStreak);

  // Calculate progress toward next streak milestone
  const milestone = useMemo(() => {
    if (currentStreak < 7) {
      return {
        target: 7,
        current: currentStreak,
        multiplier: "1.2x",
        reward: "1.2x XP Boost",
        progressPct: Math.round((currentStreak / 7) * 100),
        daysRemaining: 7 - currentStreak,
      };
    }
    if (currentStreak < 30) {
      return {
        target: 30,
        current: currentStreak,
        multiplier: "1.5x",
        reward: "1.5x Supercharged XP",
        progressPct: Math.round((currentStreak / 30) * 100),
        daysRemaining: 30 - currentStreak,
      };
    }
    return {
      target: 100,
      current: currentStreak,
      multiplier: "1.5x",
      reward: "Centurion Streak Legend",
      progressPct: Math.min(100, Math.round((currentStreak / 100) * 100)),
      daysRemaining: Math.max(0, 100 - currentStreak),
    };
  }, [currentStreak]);

  // Compact Pill Variant
  if (variant === "compact") {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-mono transition-all ${
          isActiveToday
            ? "border-amber-500/40 bg-amber-500/10 text-amber-400"
            : "border-border bg-card text-muted-foreground hover:border-amber-500/30"
        } ${className}`}
        id="streak-counter-compact"
      >
        <Flame
          className={`size-4 ${
            currentStreak > 0
              ? "text-orange-500 animate-pulse fill-orange-500/20"
              : "text-muted-foreground"
          }`}
        />
        <span className="font-bold text-foreground">{currentStreak}</span>
        <span className="text-[11px] text-muted-foreground">
          day{currentStreak === 1 ? "" : "s"}
        </span>

        {multiplier > 1 && (
          <Badge
            variant="secondary"
            className="h-4 px-1 text-[9px] font-mono bg-amber-500/20 text-amber-300 border-none"
          >
            {multiplier}x
          </Badge>
        )}
      </div>
    );
  }

  // Horizontal Banner Variant
  if (variant === "banner") {
    return (
      <div
        className={`flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-border bg-card/80 p-4 shadow-sm backdrop-blur-xs ${className}`}
        id="streak-counter-banner"
      >
        <div className="flex items-center gap-3.5">
          <div className="flex size-11 items-center justify-center rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-500">
            <Flame className="size-6 animate-pulse fill-orange-500/30" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-display text-base font-bold text-foreground">
                {currentStreak} Day Learning Streak
              </h4>
              {multiplier > 1 && (
                <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono text-[10px]">
                  <Zap className="size-3 mr-0.5 fill-current" />
                  {multiplier}x XP Active
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {isActiveToday
                ? "Streak maintained today! Keep the habit alive tomorrow."
                : "Complete 1 coding drill today to keep your streak intact."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="text-right">
            <span className="text-[11px] text-muted-foreground">Freeze Tokens:</span>
            <div className="flex items-center gap-1 justify-end mt-0.5">
              {[0, 1].map((slot) => (
                <Shield
                  key={slot}
                  className={`size-3.5 ${
                    slot < freezeTokens ? "text-cyan-400 fill-cyan-400/20" : "text-muted/40"
                  }`}
                />
              ))}
              <span className="text-[11px] text-muted-foreground ml-1">{freezeTokens}/2</span>
            </div>
          </div>

          <div className="border-l border-border/80 pl-4 text-right">
            <span className="text-[11px] text-muted-foreground">Personal Best:</span>
            <p className="font-bold text-foreground">{maxStreak} days</p>
          </div>
        </div>
      </div>
    );
  }

  // Full Rich Card Variant (Default for Dashboard & Profile)
  return (
    <div
      className={`surface-panel rounded-2xl border border-border bg-card p-6 shadow-sm relative overflow-hidden ${className}`}
      id="streak-counter-card"
    >
      {/* Decorative background glow */}
      <div className="absolute -right-8 -top-8 size-32 rounded-full bg-orange-500/5 blur-2xl pointer-events-none" />

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-orange-500/15 border border-orange-500/30 text-orange-500 shadow-inner">
            <Flame className="size-7 animate-pulse fill-orange-500/30" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
                Daily Consistency
              </span>
              {isActiveToday ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 font-mono">
                  <CheckCircle2 className="size-3" />
                  Active Today
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400 font-mono">
                  <AlertCircle className="size-3" />
                  Needs Drill Today
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <h3 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
                {currentStreak}
              </h3>
              <span className="text-sm font-semibold text-muted-foreground">
                consecutive day{currentStreak === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        </div>

        {multiplier > 1 && (
          <Badge className="bg-amber-500/15 text-amber-400 border border-amber-500/30 font-mono text-xs px-2.5 py-1">
            <Zap className="size-3.5 mr-1 fill-current" />
            {multiplier}x Multiplier
          </Badge>
        )}
      </div>

      {/* Motivation text */}
      <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
        {isActiveToday ? (
          <span className="text-foreground/90 font-medium">
            🔥 You have engaged in learning today! Daily habits build compounding mastery.
          </span>
        ) : (
          <span>
            Complete at least one lesson or drill today before midnight UTC to keep your momentum
            unbroken.
          </span>
        )}
      </p>

      {/* Progress to next streak milestone */}
      <div className="mt-5 space-y-2 rounded-xl bg-muted/30 border border-border/50 p-3.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Trophy className="size-3.5 text-amber-400" />
            Next Reward: <strong className="text-foreground">{milestone.reward}</strong>
          </span>
          <span className="font-bold text-foreground">
            {currentStreak}/{milestone.target} days
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-700"
            style={{ width: `${milestone.progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{milestone.daysRemaining} more days needed</span>
          <span>{milestone.progressPct}% reached</span>
        </div>
      </div>

      {/* Footer metrics: Freeze Tokens & Max Streak */}
      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border/60 pt-4 text-xs font-mono">
        <div className="flex items-center justify-between rounded-lg bg-card/60 border border-border/40 p-2.5">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Shield className="size-3.5 text-cyan-400" />
            <span>Streak Freeze</span>
          </div>
          <div className="flex items-center gap-1">
            {[0, 1].map((slot) => (
              <span
                key={slot}
                className={`size-2.5 rounded-full ${
                  slot < freezeTokens ? "bg-cyan-400 shadow-xs" : "bg-muted"
                }`}
                title={slot < freezeTokens ? "Active Freeze Token" : "Empty slot"}
              />
            ))}
            <span className="font-bold text-foreground ml-1">{freezeTokens}/2</span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-card/60 border border-border/40 p-2.5">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Trophy className="size-3.5 text-amber-400" />
            <span>All-time Best</span>
          </div>
          <span className="font-bold text-foreground">{maxStreak}d</span>
        </div>
      </div>
    </div>
  );
}
