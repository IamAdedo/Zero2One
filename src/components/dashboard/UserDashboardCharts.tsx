import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  AreaChart,
  Area,
  PieChart,
  Pie,
} from "recharts";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  Play,
  Rocket,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { tracks, getModules, getLessons, type Track } from "@/data/curriculum";
import { useUserProgress } from "@/hooks/useUserProgress";
import { getNextLessonForTrack } from "@/lib/progress";

export function UserDashboardCharts() {
  const {
    profile,
    activeTrackId,
    setActiveTrack,
    isDrillCompleted,
    isLessonCompleted,
    overallStats,
  } = useUserProgress();

  // Active track resolution
  const activeTrack = useMemo(() => {
    return tracks.find((t) => t.id === activeTrackId) || tracks[0];
  }, [activeTrackId]);

  // Track completion rates for the BarChart
  const trackCompletionData = useMemo(() => {
    return tracks.map((track) => {
      const trackModules = getModules(track.id);
      const allLessons = trackModules.flatMap((m) => getLessons(m.id));
      const total = allLessons.length;
      const completedDrills = allLessons.filter((l) => isDrillCompleted(l.id)).length;
      const completedLessons = allLessons.filter((l) => isLessonCompleted(l.id)).length;
      const effectiveComplete = Math.max(completedDrills, completedLessons);
      const percent = total > 0 ? Math.round((effectiveComplete / total) * 100) : 0;

      return {
        id: track.id,
        slug: track.slug,
        name: track.title.length > 22 ? `${track.title.slice(0, 20)}...` : track.title,
        fullName: track.title,
        language: track.primaryLanguage,
        percent,
        completed: effectiveComplete,
        total,
        isActive: track.id === activeTrack.id,
      };
    });
  }, [activeTrack.id, isDrillCompleted, isLessonCompleted]);

  // Active track module breakdown for Donut Chart
  const activeTrackStats = useMemo(() => {
    const trackModules = getModules(activeTrack.id);
    const allLessons = trackModules.flatMap((m) => getLessons(m.id));
    const total = allLessons.length;
    const completedDrills = allLessons.filter((l) => isDrillCompleted(l.id)).length;
    const completedLessonsOnly = allLessons.filter(
      (l) => isLessonCompleted(l.id) && !isDrillCompleted(l.id),
    ).length;
    const remaining = Math.max(0, total - (completedDrills + completedLessonsOnly));
    const percent = total > 0 ? Math.round((completedDrills / total) * 100) : 0;

    const pieData = [
      { name: "Mastered Drills", value: completedDrills, fill: "#22c55e" },
      { name: "Lessons Read", value: completedLessonsOnly, fill: "#06b6d4" },
      { name: "Pending", value: remaining, fill: "#27272a" },
    ].filter((d) => d.value > 0);

    return { total, completedDrills, completedLessonsOnly, remaining, percent, pieData };
  }, [activeTrack.id, isDrillCompleted, isLessonCompleted]);

  // Learning progress velocity simulation / recent timeline data
  const progressTimelineData = useMemo(() => {
    // Generate recent 7 points of XP / completed activity
    const baseXP = Math.max(0, profile.xpTotal - 350);
    const step = Math.max(25, Math.round(profile.xpTotal / 7));
    return [
      {
        day: "Day 1",
        xp: Math.min(profile.xpTotal, baseXP),
        drills: Math.max(0, overallStats.completedDrills - 6),
      },
      {
        day: "Day 2",
        xp: Math.min(profile.xpTotal, baseXP + step),
        drills: Math.max(0, overallStats.completedDrills - 5),
      },
      {
        day: "Day 3",
        xp: Math.min(profile.xpTotal, baseXP + step * 2),
        drills: Math.max(0, overallStats.completedDrills - 4),
      },
      {
        day: "Day 4",
        xp: Math.min(profile.xpTotal, baseXP + step * 3),
        drills: Math.max(0, overallStats.completedDrills - 3),
      },
      {
        day: "Day 5",
        xp: Math.min(profile.xpTotal, baseXP + step * 4),
        drills: Math.max(0, overallStats.completedDrills - 2),
      },
      {
        day: "Day 6",
        xp: Math.min(profile.xpTotal, baseXP + step * 5),
        drills: Math.max(0, overallStats.completedDrills - 1),
      },
      { day: "Today", xp: profile.xpTotal, drills: overallStats.completedDrills },
    ];
  }, [profile.xpTotal, overallStats.completedDrills]);

  const nextActiveLesson = useMemo(() => {
    return getNextLessonForTrack(activeTrack.id, profile);
  }, [activeTrack.id, profile]);

  return (
    <div className="space-y-8">
      {/* Top Stat Highlights */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-panel p-4"
        >
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Total Experience</span>
            <Zap className="size-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            {profile.xpTotal} <span className="text-xs font-normal text-muted-foreground">XP</span>
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground font-mono">
            Level {Math.floor(profile.xpTotal / 200) + 1}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="surface-panel p-4"
        >
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Daily Streak</span>
            <Flame className="size-4 text-orange-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            {profile.currentStreak}{" "}
            <span className="text-xs font-normal text-muted-foreground">days</span>
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground font-mono">
            Best: {profile.maxStreak} days
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="surface-panel p-4"
        >
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Drills Mastered</span>
            <Target className="size-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            {overallStats.completedDrills}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground font-mono">
            {overallStats.completionRate}% curriculum cleared
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="surface-panel p-4"
        >
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Active Focus</span>
            <Compass className="size-4 text-cyan-400" />
          </div>
          <p className="mt-2 truncate text-base font-semibold tracking-tight text-foreground">
            {activeTrack.title}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground font-mono">
            {activeTrackStats.percent}% complete
          </p>
        </motion.div>
      </div>

      {/* Grid with 2 Charts: Track Completion Rates & Active Track Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Chart 1: Career Track Completion Rates (Horizontal BarChart) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="surface-panel p-6 lg:col-span-8 flex flex-col"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <TrendingUp className="size-5 text-primary" />
                Career Track Completion Rates
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Real-time progress across all 8 core engineering tracks
              </p>
            </div>
            <Badge variant="outline" className="font-mono text-xs">
              {tracks.length} Career Tracks
            </Badge>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={trackCompletionData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              >
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(val) => `${val}%`}
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={140}
                  stroke="#a1a1aa"
                  fontSize={11}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="rounded-lg border border-border bg-card/95 p-3 shadow-xl backdrop-blur font-mono text-xs">
                          <p className="font-sans font-semibold text-foreground text-sm">
                            {data.fullName}
                          </p>
                          <div className="mt-2 space-y-1 text-muted-foreground">
                            <p>
                              Primary: <span className="text-foreground">{data.language}</span>
                            </p>
                            <p>
                              Completion:{" "}
                              <span className="text-primary font-bold">{data.percent}%</span>
                            </p>
                            <p>
                              Lessons:{" "}
                              <span className="text-foreground">
                                {data.completed} / {data.total}
                              </span>
                            </p>
                            {data.isActive && (
                              <p className="text-cyan-400 font-semibold mt-1">
                                ★ Active Focus Track
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="percent" radius={[0, 4, 4, 0]} barSize={16}>
                  {trackCompletionData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.isActive ? "#22d3ee" : entry.percent > 0 ? "#3b82f6" : "#3f3f46"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-cyan-400" />
                Active Focus
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-blue-500" />
                In Progress
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-zinc-700" />
                Not Started
              </span>
            </div>
            <Button asChild variant="ghost" size="sm" className="h-7 text-xs">
              <Link to="/tracks">
                Explore All Tracks <ArrowRight className="size-3 ml-1" />
              </Link>
            </Button>
          </div>
        </motion.section>

        {/* Chart 2: Active Career Track Mastery Card & Donut */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="surface-panel p-6 lg:col-span-4 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="font-mono text-[10px] text-cyan-400">
                ACTIVE FOCUS
              </Badge>
              <Badge variant="outline" className="font-mono text-[10px]">
                {activeTrack.primaryLanguage}
              </Badge>
            </div>

            <h3 className="mt-3 font-display text-lg font-bold text-foreground">
              {activeTrack.title}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {activeTrack.description}
            </p>

            {/* Donut Chart */}
            <div className="relative my-4 h-[160px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      activeTrackStats.pieData.length > 0
                        ? activeTrackStats.pieData
                        : [{ name: "Pending", value: 1, fill: "#27272a" }]
                    }
                    dataKey="value"
                    innerRadius={48}
                    outerRadius={68}
                    paddingAngle={3}
                    stroke="none"
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0];
                        return (
                          <div className="rounded bg-popover px-2.5 py-1 text-xs font-mono text-popover-foreground shadow">
                            {d.name}: {d.value}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="font-mono text-xl font-bold text-foreground">
                  {activeTrackStats.percent}%
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
                  Mastered
                </span>
              </div>
            </div>

            {/* Metric Breakdown */}
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  Mastered Drills
                </span>
                <span className="font-semibold text-foreground">
                  {activeTrackStats.completedDrills}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-cyan-500" />
                  Lessons Read
                </span>
                <span className="font-semibold text-foreground">
                  {activeTrackStats.completedLessonsOnly}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-zinc-700" />
                  Remaining
                </span>
                <span className="font-semibold text-foreground">{activeTrackStats.remaining}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-border pt-4">
            {nextActiveLesson ? (
              <Button asChild className="w-full gap-2 font-semibold" size="sm">
                <Link
                  to="/workspace/$lessonId"
                  params={{ lessonId: nextActiveLesson.id }}
                  search={{ phase: "lesson" }}
                >
                  <Play className="size-3.5 fill-current" />
                  Continue: {nextActiveLesson.title}
                </Link>
              </Button>
            ) : (
              <Button asChild variant="outline" className="w-full gap-2" size="sm">
                <Link to="/tracks/$slug" params={{ slug: activeTrack.slug }}>
                  <CheckCircle2 className="size-3.5 text-emerald-400" />
                  Review Track Curriculum
                </Link>
              </Button>
            )}
          </div>
        </motion.section>
      </div>

      {/* Chart 3: Learning Velocity & XP Progression Trend (AreaChart) */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="surface-panel p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Zap className="size-5 text-amber-400" />
              XP Velocity & Drill Completion Timeline
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Accumulated experience points and test suites conquered
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono text-xs text-primary">
              {profile.currentStreak} Day Active Streak
            </Badge>
          </div>
        </div>

        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={progressTimelineData}
              margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-lg border border-border bg-card/95 p-3 shadow-xl backdrop-blur font-mono text-xs">
                        <p className="font-semibold text-foreground">{d.day}</p>
                        <p className="text-cyan-400 mt-1">XP: {d.xp}</p>
                        <p className="text-muted-foreground">Drills: {d.drills}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="xp"
                stroke="#22d3ee"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#xpGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.section>
    </div>
  );
}
