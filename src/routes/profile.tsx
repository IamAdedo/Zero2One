import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  Flame,
  Trophy,
  Zap,
  CheckCircle2,
  Target,
  ArrowRight,
  Settings,
  FlaskConical,
  Compass,
} from "lucide-react";
import { useProfile, calculateCareerTracksSummary } from "@/lib/progress";
import { getModules, getLessons, tracks } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProtectedRoute } from "@/lib/supabase/protected-route";
import { CareerTracksProgress } from "@/components/profile/CareerTracksProgress";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Zero2One" },
      {
        name: "description",
        content: "Your Zero2One learner profile, achievements, and statistics.",
      },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  ),
});

function ProfilePage() {
  const { profile } = useProfile();

  const careerSummary = useMemo(() => calculateCareerTracksSummary(profile), [profile]);

  const completedCount = tracks
    .flatMap((t) => getModules(t.id).flatMap((m) => getLessons(m.id)))
    .filter((l) => profile.completed[l.id]).length;

  const level = Math.floor(profile.xpTotal / 200) + 1;
  const xpIntoLevel = profile.xpTotal % 200;
  const xpForNext = 200;

  const achievements = profile.unlockedAchievements.length;
  const recentActivity = Object.entries(profile.completed).slice(0, 5);

  const displayName = profile.user?.username || "Zero2One Learner";
  const displayHandle = profile.user?.username ? `@${profile.user.username}` : "@zero2one-learner";
  const avatarInitials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-5xl px-6 py-12">
        {/* PROFILE HEADER */}
        <section className="surface-panel rounded-2xl border border-border bg-card p-8 shadow-sm">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="grid size-20 shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-2xl font-bold text-primary">
              {profile.xpTotal > 0 ? avatarInitials : "??"}
            </div>
            <div className="flex-1">
              <h1 className="font-display text-3xl font-bold">{displayName}</h1>
              <p className="mt-1 text-muted-foreground">{displayHandle}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="secondary" className="font-mono">
                  <Flame className="mr-1 size-3.5 text-accent" />
                  {profile.currentStreak}d streak
                </Badge>
                <Badge variant="secondary" className="font-mono">
                  Level {level}
                </Badge>
                <Badge variant="secondary" className="font-mono">
                  <Target className="mr-1 size-3.5 text-primary" />
                  {careerSummary.overallPercentage}% Track Mastery
                </Badge>
                <Badge variant="outline" className="font-mono">
                  {profile.xpTotal} XP
                </Badge>
              </div>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/profile/accountsettings">
                <Settings className="size-4" />
                Settings
              </Link>
            </Button>
          </div>

          {/* XP PROGRESS */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
              <span>Level {level}</span>
              <span>
                {xpIntoLevel} / {xpForNext} XP
              </span>
              <span>Level {level + 1}</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${(xpIntoLevel / xpForNext) * 100}%` }}
              />
            </div>
          </div>
        </section>

        {/* STATS GRID */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total XP" value={profile.xpTotal} icon={Zap} />
          <StatCard label="Current streak" value={`${profile.currentStreak}d`} icon={Flame} />
          <StatCard
            label="Track completion"
            value={`${careerSummary.overallPercentage}%`}
            icon={Target}
            subtitle={`${careerSummary.completedTracksCount} of ${careerSummary.tracksProgress.length} mastered`}
          />
          <StatCard
            label="Lessons done"
            value={completedCount}
            icon={BookOpen}
            subtitle={`of ${careerSummary.totalLessons} total`}
          />
          <StatCard label="Achievements" value={achievements} icon={Trophy} />
          <StatCard label="Freeze tokens" value={profile.freezeTokens} icon={Award} />
          <StatCard
            label="Active tracks"
            value={careerSummary.inProgressTracksCount + careerSummary.completedTracksCount}
            icon={Compass}
            subtitle={`${careerSummary.notStartedTracksCount} not started`}
          />
          <StatCard label="Level" value={level} icon={Zap} />
        </section>

        {/* CAREER TRACKS MASTERY PROGRESS COMPONENT */}
        <CareerTracksProgress profile={profile} />

        {/* ACHIEVEMENTS */}
        <section className="surface-panel mt-8 rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-xl font-semibold">Achievements</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Badges earned through consistent practice and milestones.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {profile.unlockedAchievements.length === 0 && (
              <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground sm:col-span-2 lg:col-span-3">
                Complete lessons and drills to earn achievements.
              </div>
            )}
            {profile.unlockedAchievements.map((ua) => {
              const achievement = [
                {
                  id: "first_test",
                  title: "First Test",
                  description: "Pass your first lesson test suite.",
                  icon: FlaskConical,
                },
                {
                  id: "streak_7",
                  title: "7-Day Streak",
                  description: "Maintain a 7-day learning streak.",
                  icon: Flame,
                },
                {
                  id: "streak_30",
                  title: "30-Day Streak",
                  description: "Maintain a 30-day learning streak.",
                  icon: Flame,
                },
                {
                  id: "capstone_1",
                  title: "Capstone Completer",
                  description: "Complete your first capstone project.",
                  icon: Trophy,
                },
                {
                  id: "test_out",
                  title: "Test Out Elite",
                  description: "Test out of a track using placement diagnostics.",
                  icon: Zap,
                },
              ].find((a) => a.id === ua.achievementId);
              if (!achievement) return null;
              const Icon = achievement.icon;
              return (
                <div
                  key={ua.achievementId}
                  className="flex items-center gap-3 rounded-xl border border-border p-4"
                >
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium">{achievement.title}</p>
                    <p className="text-xs text-muted-foreground">{achievement.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* RECENT ACTIVITY */}
        {recentActivity.length > 0 && (
          <section className="surface-panel mt-6 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-semibold">Recent activity</h2>
            <ul className="mt-4 space-y-2">
              {recentActivity.map(([lessonId]) => {
                const lesson = tracks
                  .flatMap((t) => getModules(t.id).flatMap((m) => getLessons(m.id)))
                  .find((l) => l.id === lessonId);
                if (!lesson) return null;
                return (
                  <li
                    key={lessonId}
                    className="flex items-center gap-3 rounded-lg border border-border p-3"
                  >
                    <CheckCircle2 className="size-4 text-primary" />
                    <span className="text-sm">{lesson.title}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* CTA */}
        <section className="mt-8 text-center">
          <Button asChild size="lg">
            <Link to="/tracks">
              Continue learning <ArrowRight className="size-4" />
            </Link>
          </Button>
        </section>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  subtitle,
}: {
  label: string;
  value: string | number;
  icon: typeof Flame;
  subtitle?: string;
}) {
  return (
    <div className="surface-panel rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <Icon className="size-4 text-accent" />
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      {subtitle && <p className="mt-0.5 text-xs text-muted-foreground font-mono">{subtitle}</p>}
    </div>
  );
}
