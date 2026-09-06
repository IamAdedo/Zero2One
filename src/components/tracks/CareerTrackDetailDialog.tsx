import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  Layout,
  ListOrdered,
  Play,
  Server,
  Sparkles,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getLessons, getModules, type Track } from "@/data/curriculum";
import { calculateTrackProgress, getNextLessonForTrack, type ProfileState } from "@/lib/progress";
import { getCategoryBadgeStyle, getTrackCategory, getTrackDetailedMeta } from "./track-data";

export interface CareerTrackDetailDialogProps {
  track: Track | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  profile?: ProfileState;
  onSelectActiveTrack?: (trackId: string) => void;
}

type DialogTab = "modules" | "skills" | "timeline";

export function CareerTrackDetailDialog({
  track,
  isOpen,
  onOpenChange,
  profile,
  onSelectActiveTrack,
}: CareerTrackDetailDialogProps) {
  const [activeTab, setActiveTab] = useState<DialogTab>("modules");
  const trackId = track?.id;
  const modules = useMemo(() => (trackId ? getModules(trackId) : []), [trackId]);

  if (!track) return null;

  const meta = getTrackDetailedMeta(track.id);
  const roleCategory = getTrackCategory(track);
  const badgeStyle = getCategoryBadgeStyle(roleCategory);

  const progress = profile
    ? calculateTrackProgress(track, profile)
    : {
        completedLessons: 0,
        totalLessons: modules.length * 10,
        percentage: 0,
        isStarted: false,
        isMastered: false,
        testedOutCount: 0,
      };

  const isActiveTrack = profile?.activeTrackId === track.id;
  const nextLesson = profile
    ? getNextLessonForTrack(track.id, profile)
    : { lesson: null, module: null };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Frontend":
        return <Layout className="size-4 text-sky-400" />;
      case "Backend":
        return <Server className="size-4 text-emerald-400" />;
      case "Fullstack":
        return <Layers className="size-4 text-purple-400" />;
      case "AI & Vibe":
        return <Sparkles className="size-4 text-violet-400" />;
      case "Systems":
        return <Cpu className="size-4 text-amber-400" />;
      default:
        return <Compass className="size-4 text-primary" />;
    }
  };

  const getDifficultyBadge = (level: string) => {
    switch (level) {
      case "Beginner":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "Beginner to Intermediate":
        return "bg-teal-500/10 text-teal-400 border-teal-500/30";
      case "Intermediate":
        return "bg-sky-500/10 text-sky-400 border-sky-500/30";
      case "Intermediate to Advanced":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "Advanced":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        id={`career-track-dialog-${track.slug}`}
        className="max-w-3xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden border-border bg-card shadow-2xl"
      >
        {/* HEADER */}
        <div className="border-b border-border/80 bg-background/60 p-6 md:p-7 backdrop-blur-sm">
          <DialogHeader className="text-left space-y-3">
            {/* Top pill badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${badgeStyle.badge}`}
              >
                {getCategoryIcon(roleCategory)}
                <span>{roleCategory}</span>
              </span>

              <span className="rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                {track.primaryLanguage}
              </span>

              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${getDifficultyBadge(
                  meta.skillLevel,
                )}`}
              >
                {meta.skillLevel}
              </span>

              {isActiveTrack && (
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
                  <CheckCircle2 className="size-3" />
                  ACTIVE PATH
                </span>
              )}
            </div>

            {/* Title & Description */}
            <div>
              <DialogTitle className="font-display text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                {track.title}
              </DialogTitle>
              <DialogDescription className="mt-2 text-xs md:text-sm leading-relaxed text-muted-foreground">
                {track.description}
              </DialogDescription>
            </div>

            {/* Stack Tags */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[11px] font-mono text-muted-foreground mr-1 self-center">
                Technologies:
              </span>
              {track.stack.map((item) => (
                <span
                  key={item}
                  className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {item}
                </span>
              ))}
            </div>
          </DialogHeader>

          {/* KEY METRICS QUICK BAR */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-border/60 pt-4 font-mono text-xs">
            <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/60 p-2.5">
              <Clock className="size-4 text-primary shrink-0" />
              <div>
                <div className="text-[10px] text-muted-foreground uppercase">Estimated Time</div>
                <div className="font-bold text-foreground">~{track.estimatedHours} Hours</div>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/60 p-2.5">
              <BookOpen className="size-4 text-emerald-400 shrink-0" />
              <div>
                <div className="text-[10px] text-muted-foreground uppercase">Core Modules</div>
                <div className="font-bold text-foreground">{modules.length} Modules</div>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/60 p-2.5">
              <Trophy className="size-4 text-amber-400 shrink-0" />
              <div>
                <div className="text-[10px] text-muted-foreground uppercase">Capstone Project</div>
                <div className="font-bold text-foreground">Graded Spec</div>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/60 p-2.5">
              <Target className="size-4 text-purple-400 shrink-0" />
              <div>
                <div className="text-[10px] text-muted-foreground uppercase">Live Mastery</div>
                <div className="font-bold text-foreground">{progress.percentage}% Done</div>
              </div>
            </div>
          </div>
        </div>

        {/* TAB CONTROLS */}
        <div className="flex items-center border-b border-border bg-muted/30 px-6 font-mono text-xs">
          <button
            onClick={() => setActiveTab("modules")}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-3 font-semibold transition-colors cursor-pointer ${
              activeTab === "modules"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <ListOrdered className="size-3.5" />
            <span>Core Modules ({modules.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("skills")}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-3 font-semibold transition-colors cursor-pointer ${
              activeTab === "skills"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <GraduationCap className="size-3.5" />
            <span>Required Skills & Outcomes</span>
          </button>

          <button
            onClick={() => setActiveTab("timeline")}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-3 font-semibold transition-colors cursor-pointer ${
              activeTab === "timeline"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Calendar className="size-3.5" />
            <span>Pace & Commitment</span>
          </button>
        </div>

        {/* BODY (SCROLLABLE) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 max-h-[46vh]">
          {/* TAB 1: CORE MODULES */}
          {activeTab === "modules" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
                <span>Structured 2-Phase Learning Journey: Concept Lesson ➔ Graded Drill</span>
                <span>{modules.length} Micro-Modules</span>
              </div>

              <div className="grid gap-2.5">
                {modules.map((m, index) => {
                  const lessonCount = getLessons(m.id).length;
                  const isCapstone = m.isCapstone;
                  const isDrill = m.isDrill;

                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                        isCapstone
                          ? "border-amber-500/40 bg-amber-500/[0.04]"
                          : isDrill
                            ? "border-purple-500/40 bg-purple-500/[0.03]"
                            : "border-border/70 bg-card hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                            isCapstone
                              ? "bg-amber-500/20 text-amber-400"
                              : isDrill
                                ? "bg-purple-500/20 text-purple-400"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-semibold text-sm text-foreground">{m.title}</h4>
                            {isCapstone ? (
                              <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-400 border border-amber-500/30">
                                <Trophy className="size-2.5" />
                                Capstone Project
                              </span>
                            ) : isDrill ? (
                              <span className="inline-flex items-center gap-1 rounded bg-purple-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-purple-400 border border-purple-500/30">
                                <Zap className="size-2.5" />
                                Edge-Case Drill
                              </span>
                            ) : (
                              <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                                Concept Module
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
                            {m.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0 font-mono text-xs text-muted-foreground">
                        {lessonCount > 0 && (
                          <span className="text-[11px]">
                            {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}
                          </span>
                        )}
                        <Button
                          asChild
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 font-mono text-xs hover:text-primary"
                          onClick={() => onOpenChange(false)}
                        >
                          <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                            View →
                          </Link>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: REQUIRED SKILLS & OUTCOMES */}
          {activeTab === "skills" && (
            <div className="space-y-6">
              {/* Prerequisites */}
              <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <ListOrdered className="size-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-foreground">
                      Prerequisites & Required Skills
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Recommended baseline to succeed in this career track comfortably:
                    </p>
                  </div>
                </div>

                <ul className="grid gap-2 pt-1 sm:grid-cols-1">
                  {meta.requiredSkills.map((req) => (
                    <li
                      key={req}
                      className="flex items-start gap-2.5 rounded-lg border border-border/50 bg-background/50 p-2.5 text-xs text-foreground/90 leading-relaxed"
                    >
                      <Check className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Skills Learned */}
              <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                    <GraduationCap className="size-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-foreground">
                      Core Competencies You Will Master
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Validated by passing automated test suites and graded capstone projects:
                    </p>
                  </div>
                </div>

                <ul className="grid gap-2 pt-1 sm:grid-cols-2">
                  {meta.skillsLearned.map((skill) => (
                    <li
                      key={skill}
                      className="flex items-start gap-2 rounded-lg border border-border/50 bg-background/50 p-2.5 text-xs text-foreground/90 leading-snug"
                    >
                      <Sparkles className="size-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Target Roles */}
              <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex size-7 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
                    <Users className="size-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-foreground">
                      Industry Target Job Roles
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Roles that align directly with this curriculum's skill matrix:
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {meta.targetRoles.map((role) => (
                    <span
                      key={role}
                      className="rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-xs text-foreground font-medium"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TIMELINE & COMMITMENT */}
          {activeTab === "timeline" && (
            <div className="space-y-6">
              {/* Pace Options */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-card p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-primary uppercase">
                      Balanced Pace
                    </span>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      Recommended
                    </Badge>
                  </div>
                  <div className="text-lg font-bold text-foreground font-display">
                    {meta.weeklyPace.balanced}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Designed for engineers studying alongside full-time work or university. Complete
                    1-2 micro-modules each week with solid retention.
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-card p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-amber-400 uppercase">
                      Intensive Pace
                    </span>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      Accelerated
                    </Badge>
                  </div>
                  <div className="text-lg font-bold text-foreground font-display">
                    {meta.weeklyPace.intensive}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Intended for immersive bootcamps or career transition sprints. Complete 3-4
                    modules per week with daily coding drills.
                  </p>
                </div>
              </div>

              {/* Capstone Project Showcase */}
              <div className="rounded-xl border-2 border-amber-500/30 bg-amber-500/[0.03] p-5 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Trophy className="size-5 text-amber-400" />
                  <h4 className="font-display text-base font-bold text-foreground">
                    Capstone Specification: {meta.capstoneTitle}
                  </h4>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {meta.capstoneDescription}
                </p>
                <div className="flex items-center gap-2 text-[11px] font-mono text-amber-400/90 pt-1">
                  <span>Adversarial Grading Suite</span>
                  <span>•</span>
                  <span>Portfolio Ready</span>
                  <span>•</span>
                  <span>Verified Completion Badge</span>
                </div>
              </div>

              {/* Progress Summary if user has started */}
              {progress.isStarted && (
                <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-muted-foreground">Your Current Track Progress:</span>
                    <span className="font-bold text-primary">{progress.percentage}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${progress.percentage}%` }}
                    />
                  </div>
                  <div className="text-xs font-mono text-muted-foreground">
                    {progress.completedLessons} of {progress.totalLessons} lessons mastered
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* FOOTER ACTIONS */}
        <DialogFooter className="flex-col sm:flex-row items-center justify-between gap-3 border-t border-border bg-background/80 p-4 md:px-6">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {isActiveTrack ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-xs font-bold text-primary">
                <Check className="size-3.5" />
                Active Focus Track
              </span>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="font-mono text-xs font-medium gap-1.5 hover:border-primary hover:text-primary transition-colors cursor-pointer w-full sm:w-auto"
                onClick={() => {
                  onSelectActiveTrack?.(track.id);
                }}
              >
                <Target className="size-3.5 text-primary" />
                Set as Active Path
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="font-mono text-xs cursor-pointer flex-1 sm:flex-none"
              onClick={() => onOpenChange(false)}
            >
              <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                Full Syllabus <ArrowRight className="size-3 ml-1" />
              </Link>
            </Button>

            {nextLesson.lesson && (
              <Button
                asChild
                size="sm"
                className="font-mono text-xs font-semibold gap-1.5 cursor-pointer flex-1 sm:flex-none"
                onClick={() => onOpenChange(false)}
              >
                <Link to="/workspace/$lessonId" params={{ lessonId: nextLesson.lesson.id }}>
                  <Play className="size-3 fill-current" />
                  {progress.isStarted ? "Resume Drill" : "Start Track"}
                </Link>
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
