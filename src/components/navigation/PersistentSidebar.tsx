import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useLocation } from "@tanstack/react-router";
import {
  Compass,
  BookOpen,
  Code2,
  ChevronLeft,
  ChevronRight,
  Search,
  CheckCircle2,
  LockKeyhole,
  Play,
  Rocket,
  Flame,
  Zap,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  PinOff,
} from "lucide-react";
import { useHashRouter } from "./HashRouter";
import { useSidebarNav } from "./SidebarContext";
import { tracks, getModules, getLessons, type Track } from "@/data/curriculum";
import { calculateTrackProgress, useProfile } from "@/lib/progress";
import { useUserProgress } from "@/hooks/useUserProgress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DifficultyBadge, EstimatedReadingTimeBadge } from "@/components/drills";

export function PersistentSidebar() {
  const { isOpen, isPinned, setIsOpen, togglePin } = useSidebarNav();
  const [searchQuery, setSearchQuery] = useState("");
  const { location: hashLoc, navigate: navigateHash } = useHashRouter();
  const { profile, setActiveTrack } = useProfile();
  const { isDrillCompleted, isLessonCompleted } = useUserProgress();
  const routerNavigate = useNavigate();
  const routerLocation = useLocation();

  // Keyboard shortcut: [ or Ctrl+B to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or editor
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable ||
        target.closest(".monaco-editor")
      ) {
        return;
      }

      if (
        (e.key === "[" && !e.metaKey && !e.ctrlKey) ||
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b")
      ) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Determine active section from hash router: "tracks" | "lessons" | "drills"
  const activeTab = hashLoc.section === "home" ? "tracks" : hashLoc.section;

  // Compute all lessons and drills data
  const allTracksData = useMemo(() => {
    return tracks.map((track) => {
      const trackModules = getModules(track.id);
      const trackLessons = trackModules.flatMap((m) => getLessons(m.id));
      const completedCount = trackLessons.filter(
        (l) => profile.completed[l.id] || isLessonCompleted(l.id),
      ).length;
      const progressPercent = trackLessons.length
        ? Math.round((completedCount / trackLessons.length) * 100)
        : 0;

      return {
        track,
        modules: trackModules,
        lessons: trackLessons,
        completedCount,
        totalLessons: trackLessons.length,
        progressPercent,
        isActiveTrack: profile.activeTrackId === track.id,
      };
    });
  }, [profile, isLessonCompleted]);

  // Selected track for lessons/drills filter
  const selectedTrackSlug = hashLoc.params.trackSlug;
  const currentFilteredTrack = useMemo(() => {
    if (selectedTrackSlug) {
      return tracks.find((t) => t.slug === selectedTrackSlug) || tracks[0];
    }
    if (profile.activeTrackId) {
      return tracks.find((t) => t.id === profile.activeTrackId) || tracks[0];
    }
    return tracks[0];
  }, [selectedTrackSlug, profile.activeTrackId]);

  // All lessons for selected track or all
  const filteredLessons = useMemo(() => {
    const modules = getModules(currentFilteredTrack.id);
    const lessonsList: Array<{
      lesson: ReturnType<typeof getLessons>[number];
      moduleTitle: string;
      isDone: boolean;
    }> = [];

    modules.forEach((mod) => {
      const modLessons = getLessons(mod.id);
      modLessons.forEach((l) => {
        const isDone = Boolean(profile.completed[l.id] || isLessonCompleted(l.id));
        if (
          !searchQuery ||
          l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          mod.title.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          lessonsList.push({ lesson: l, moduleTitle: mod.title, isDone });
        }
      });
    });

    return lessonsList;
  }, [currentFilteredTrack, profile.completed, isLessonCompleted, searchQuery]);

  // Filtered drills
  const filteredDrills = useMemo(() => {
    const modules = getModules(currentFilteredTrack.id);
    const drillsList: Array<{
      lesson: ReturnType<typeof getLessons>[number];
      moduleTitle: string;
      isDone: boolean;
      testCount: number;
    }> = [];

    modules.forEach((mod) => {
      const modLessons = getLessons(mod.id);
      modLessons.forEach((l) => {
        const isDone = Boolean(isDrillCompleted(l.id) || profile.completed[l.id]);
        if (
          !searchQuery ||
          l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          mod.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          l.runner.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          drillsList.push({
            lesson: l,
            moduleTitle: mod.title,
            isDone,
            testCount: l.tests.length,
          });
        }
      });
    });

    return drillsList;
  }, [currentFilteredTrack, isDrillCompleted, profile.completed, searchQuery]);

  // Handle switching section using HashRouter
  const handleSelectTab = (tab: "tracks" | "lessons" | "drills") => {
    if (!isOpen) setIsOpen(true);
    if (tab === "tracks") {
      navigateHash("/tracks");
    } else if (tab === "lessons") {
      navigateHash(`/lessons?track=${currentFilteredTrack.slug}`);
    } else {
      navigateHash(`/drills?track=${currentFilteredTrack.slug}`);
    }
  };

  // Navigate to a lesson or drill
  const handleOpenLesson = (lessonId: string) => {
    navigateHash(`/lessons/${lessonId}`);
    routerNavigate({
      to: "/workspace/$lessonId",
      params: { lessonId },
      search: { phase: "lesson" },
    });
  };

  const handleOpenDrill = (lessonId: string) => {
    navigateHash(`/drills/${lessonId}`);
    routerNavigate({
      to: "/workspace/$lessonId",
      params: { lessonId },
      search: { phase: "drill" },
    });
  };

  return (
    <>
      {/* Collapsed Rail when closed */}
      {!isOpen && (
        <aside
          aria-label="Persistent Navigation Rail"
          className="w-12 shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] z-30 flex flex-col items-center justify-between border-r border-border bg-card/95 py-4 backdrop-blur-md transition-all shadow-sm"
        >
          <div className="flex flex-col items-center gap-3">
            <button
              onClick={() => setIsOpen(true)}
              className="flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition cursor-pointer border border-transparent hover:border-border"
              title="Expand Sidebar Navigation ([)"
              aria-label="Expand Sidebar Navigation"
            >
              <PanelLeftOpen className="size-4 text-primary" />
            </button>

            <div className="h-px w-6 bg-border my-1" />

            <button
              onClick={() => handleSelectTab("tracks")}
              className={`flex size-9 items-center justify-center rounded-md transition cursor-pointer ${
                activeTab === "tracks"
                  ? "bg-primary/20 text-primary border border-primary/40 font-bold"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
              title="Career Tracks (#/tracks)"
            >
              <Compass className="size-4" />
            </button>

            <button
              onClick={() => handleSelectTab("lessons")}
              className={`flex size-9 items-center justify-center rounded-md transition cursor-pointer ${
                activeTab === "lessons"
                  ? "bg-primary/20 text-primary border border-primary/40 font-bold"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
              title="Lessons (#/lessons)"
            >
              <BookOpen className="size-4" />
            </button>

            <button
              onClick={() => handleSelectTab("drills")}
              className={`flex size-9 items-center justify-center rounded-md transition cursor-pointer ${
                activeTab === "drills"
                  ? "bg-primary/20 text-primary border border-primary/40 font-bold"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
              title="Code Drills (#/drills)"
            >
              <Code2 className="size-4" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="font-mono text-[10px] text-muted-foreground -rotate-90 origin-center whitespace-nowrap tracking-wider select-none opacity-60">
              NAV
            </span>
          </div>
        </aside>
      )}

      {/* Expanded Sidebar: Docked in flex flow or Floating mobile drawer */}
      {isOpen && (
        <>
          {/* Overlay backdrop only on small mobile viewports when unpinned */}
          {!isPinned && (
            <div
              className="md:hidden fixed inset-0 top-16 z-40 bg-background/60 backdrop-blur-xs transition-opacity"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />
          )}

          <aside
            aria-label="Persistent Sidebar Navigation"
            className={`${
              isPinned
                ? "w-80 shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] z-30 shadow-md"
                : "w-80 shrink-0 fixed left-0 top-16 bottom-0 z-50 md:sticky md:top-16 md:self-start md:h-[calc(100vh-4rem)] md:z-30 md:shadow-md shadow-2xl"
            } flex flex-col border-r border-border bg-card/98 backdrop-blur-xl transition-all duration-200`}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-muted/30">
              <div className="flex items-center gap-2">
                <Compass className="size-4 text-primary" />
                <span className="font-display text-sm font-semibold tracking-tight text-foreground">
                  Academy Navigator
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={togglePin}
                  className={`p-1.5 rounded text-xs transition cursor-pointer ${
                    isPinned
                      ? "bg-primary/20 text-primary border border-primary/30"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                  title={isPinned ? "Unpin sidebar" : "Pin sidebar"}
                >
                  {isPinned ? (
                    <Pin className="size-3.5 fill-current" />
                  ) : (
                    <PinOff className="size-3.5" />
                  )}
                </button>

                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                  title="Collapse sidebar ([)"
                >
                  <PanelLeftClose className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Internal HashRouter Navigation Tabs */}
            <div className="grid grid-cols-3 border-b border-border bg-background/50 p-1 gap-1">
              <button
                onClick={() => handleSelectTab("tracks")}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded font-mono text-xs transition cursor-pointer ${
                  activeTab === "tracks"
                    ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Compass className="size-3.5" />
                Tracks
              </button>

              <button
                onClick={() => handleSelectTab("lessons")}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded font-mono text-xs transition cursor-pointer ${
                  activeTab === "lessons"
                    ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <BookOpen className="size-3.5" />
                Lessons
              </button>

              <button
                onClick={() => handleSelectTab("drills")}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded font-mono text-xs transition cursor-pointer ${
                  activeTab === "drills"
                    ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Code2 className="size-3.5" />
                Drills
              </button>
            </div>

            {/* Search Bar */}
            <div className="p-3 border-b border-border/60 bg-card/50">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-8 text-xs font-mono placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Track selector if viewing lessons or drills */}
            {(activeTab === "lessons" || activeTab === "drills") && (
              <div className="px-3 py-2 border-b border-border bg-muted/20">
                <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-1">
                  Active Track
                </label>
                <select
                  value={currentFilteredTrack.slug}
                  onChange={(e) => {
                    const trk = tracks.find((t) => t.slug === e.target.value);
                    if (trk) {
                      navigateHash(`/${activeTab}?track=${trk.slug}`);
                    }
                  }}
                  className="w-full rounded border border-border bg-background px-2 py-1 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                >
                  {tracks.map((t) => (
                    <option key={t.id} value={t.slug}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Content Scroll Area */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {/* TAB 1: CAREER TRACKS */}
              {activeTab === "tracks" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground px-1 pb-1">
                    <span>8 CAREER TRACKS</span>
                    <span>PROGRESS</span>
                  </div>

                  {allTracksData
                    .filter(
                      (item) =>
                        !searchQuery ||
                        item.track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        item.track.primaryLanguage
                          .toLowerCase()
                          .includes(searchQuery.toLowerCase()),
                    )
                    .map(
                      ({ track, completedCount, totalLessons, progressPercent, isActiveTrack }) => (
                        <div
                          key={track.id}
                          className={`group relative rounded-lg border p-3 transition hover:border-primary/60 cursor-pointer ${
                            isActiveTrack
                              ? "border-primary/50 bg-primary/5"
                              : "border-border bg-card/40 hover:bg-card"
                          }`}
                          onClick={() => {
                            setActiveTrack(track.id);
                            navigateHash(`/lessons?track=${track.slug}`);
                          }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h4 className="font-display text-xs font-semibold text-foreground group-hover:text-primary transition">
                                  {track.title}
                                </h4>
                                {isActiveTrack && (
                                  <Badge
                                    variant="outline"
                                    className="border-primary/40 bg-primary/10 text-[9px] font-mono text-primary px-1 py-0"
                                  >
                                    ACTIVE
                                  </Badge>
                                )}
                              </div>
                              <p className="mt-1 text-[11px] text-muted-foreground line-clamp-1">
                                {track.description}
                              </p>
                            </div>

                            <span className="font-mono text-xs font-bold text-primary shrink-0">
                              {progressPercent}%
                            </span>
                          </div>

                          {/* Mini progress bar */}
                          <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all duration-300"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>

                          <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                            <span>
                              {completedCount}/{totalLessons} lessons
                            </span>
                            <span className="text-primary group-hover:underline flex items-center gap-0.5">
                              Browse lessons →
                            </span>
                          </div>
                        </div>
                      ),
                    )}
                </div>
              )}

              {/* TAB 2: LESSONS */}
              {activeTab === "lessons" && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground px-1 pb-1">
                    <span>{filteredLessons.length} LESSONS</span>
                    <span>STATUS</span>
                  </div>

                  {filteredLessons.length === 0 ? (
                    <div className="p-4 text-center text-xs text-muted-foreground">
                      No lessons match your search.
                    </div>
                  ) : (
                    filteredLessons.map(({ lesson, moduleTitle, isDone }) => (
                      <div
                        key={lesson.id}
                        onClick={() => handleOpenLesson(lesson.id)}
                        className={`flex items-center justify-between p-2 rounded-md border text-xs transition cursor-pointer group ${
                          isDone
                            ? "border-border/60 bg-card/30 hover:border-primary/40"
                            : "border-border bg-card/60 hover:border-primary hover:bg-card"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] text-muted-foreground">
                              #{lesson.order}
                            </span>
                            <p className="font-medium text-foreground truncate group-hover:text-primary transition">
                              {lesson.title}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-1 mt-0.5">
                            <p className="text-[10px] text-muted-foreground truncate">
                              {moduleTitle}
                            </p>
                            <EstimatedReadingTimeBadge content={lesson.contentMd} />
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-1.5">
                          {isDone ? (
                            <CheckCircle2 className="size-3.5 text-emerald-400" />
                          ) : (
                            <Play className="size-3 text-muted-foreground group-hover:text-primary fill-current" />
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: DRILLS */}
              {activeTab === "drills" && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground px-1 pb-1">
                    <span>{filteredDrills.length} DRILLS</span>
                    <span>DIFFICULTY</span>
                  </div>

                  {filteredDrills.length === 0 ? (
                    <div className="p-4 text-center text-xs text-muted-foreground">
                      No drills match your search.
                    </div>
                  ) : (
                    filteredDrills.map(({ lesson, moduleTitle, isDone, testCount }) => (
                      <div
                        key={lesson.id}
                        onClick={() => handleOpenDrill(lesson.id)}
                        className={`flex items-center justify-between p-2 rounded-md border text-xs transition cursor-pointer group ${
                          isDone
                            ? "border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50"
                            : "border-border bg-card/60 hover:border-primary hover:bg-card"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-1.5">
                            <Rocket className="size-3 text-primary shrink-0" />
                            <p className="font-medium text-foreground truncate group-hover:text-primary transition">
                              {lesson.title}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-1 mt-0.5">
                            <p className="text-[10px] text-muted-foreground truncate">
                              {moduleTitle}
                            </p>
                            <span className="font-mono text-[9px] text-muted-foreground/80">
                              {testCount} tests
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-1.5">
                          <DifficultyBadge lesson={lesson} size="sm" />
                          {isDone && (
                            <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Footer Stats & Quick Deep-links */}
            <div className="border-t border-border p-3 bg-muted/20 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-primary">
                  <Flame className="size-3.5" />
                  {profile.currentStreak}d
                </span>
                <span className="text-muted-foreground">·</span>
                <span className="flex items-center gap-1 text-amber-400">
                  <Zap className="size-3.5" />
                  {profile.xpTotal} XP
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="h-7 text-[11px] font-mono px-2 text-cyan-400 hover:text-cyan-300"
                >
                  <Link to="/snippet-tester">Snippets ⚡</Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="h-7 text-[11px] font-mono px-2"
                >
                  <Link to="/dashboard">Dashboard →</Link>
                </Button>
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
