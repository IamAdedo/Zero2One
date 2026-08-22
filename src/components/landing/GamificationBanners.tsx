import { Flame, Zap, Trophy } from "lucide-react";

export function GamificationBanners() {
  return (
    <div className="mx-auto max-w-5xl px-6">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="surface-panel rounded-xl border border-slate-800 bg-slate-950/60 p-6 text-center">
          <Flame className="mx-auto size-8 text-orange-400" />
          <h3 className="mt-4 font-display text-xl font-bold text-slate-100">Daily Streaks</h3>
          <p className="mt-2 text-sm text-slate-400">
            1.2× at 7 days, 1.5× at 30 days. Freeze tokens protect your streak on busy weeks.
          </p>
        </div>
        <div className="surface-panel rounded-xl border border-slate-800 bg-slate-950/60 p-6 text-center">
          <Zap className="mx-auto size-8 text-amber-400" />
          <h3 className="mt-4 font-display text-xl font-bold text-slate-100">XP Multipliers</h3>
          <p className="mt-2 text-sm text-slate-400">
            +50 XP per lesson, +20 first-try bonus, +250 capstones. Streaks multiply everything.
          </p>
        </div>
        <div className="surface-panel rounded-xl border border-slate-800 bg-slate-950/60 p-6 text-center">
          <Trophy className="mx-auto size-8 text-yellow-400" />
          <h3 className="mt-4 font-display text-xl font-bold text-slate-100">Achievements</h3>
          <p className="mt-2 text-sm text-slate-400">
            Unlock badges for streaks, capstones, test-outs, and polyglot completion across tracks.
          </p>
        </div>
      </div>
    </div>
  );
}
