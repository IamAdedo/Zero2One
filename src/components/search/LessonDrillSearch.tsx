import { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  CheckCircle2,
  Code2,
  ExternalLink,
  Filter,
  GraduationCap,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  Trophy,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  tracks,
  getModules,
  getLessons,
  type Track,
  type Module,
  type Lesson,
} from "@/data/curriculum";
import { runnerLabel } from "@/lib/runners";
import { useProfile } from "@/lib/progress";

export type DifficultyLevel = "all" | "beginner" | "intermediate" | "advanced";
export type ItemTypeFilter = "all" | "lesson" | "drill" | "capstone";
export type StatusFilter = "all" | "completed" | "uncompleted";

interface IndexedLessonItem {
  id: string;
  lessonId: string;
  title: string;
  order: number;
  description: string;
  language: string;
  runner: string;
  testsCount: number;
  track: Track;
  module: Module;
  difficulty: "beginner" | "intermediate" | "advanced";
  isCapstone: boolean;
  isCompleted: boolean;
}

interface LessonDrillSearchProps {
  className?: string;
  defaultDifficulty?: DifficultyLevel;
  defaultType?: ItemTypeFilter;
}

export function LessonDrillSearch({
  className = "",
  defaultDifficulty = "all",
  defaultType = "all",
}: LessonDrillSearchProps) {
  const { profile } = useProfile();
  const [searchQuery, setSearchQuery] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(defaultDifficulty);
  const [typeFilter, setTypeFilter] = useState<ItemTypeFilter>(defaultType);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [displayLimit, setDisplayLimit] = useState(24);

  // Compile full index of all lessons and drills across all tracks and modules
  const allItems: IndexedLessonItem[] = useMemo(() => {
    const items: IndexedLessonItem[] = [];

    tracks.forEach((track) => {
      const modules = getModules(track.id);
      modules.forEach((module) => {
        const lessons = getLessons(module.id);
        lessons.forEach((lesson) => {
          // Derive difficulty level based on module order and capstone nature
          let itemDifficulty: "beginner" | "intermediate" | "advanced" = "beginner";
          if (module.isCapstone || module.order > 8) {
            itemDifficulty = "advanced";
          } else if (module.order >= 4) {
            itemDifficulty = "intermediate";
          }

          // Strip Markdown formatting for clean description preview
          const cleanDesc = lesson.contentMd
            .replace(/#+\s+.*?\n/g, "")
            .replace(/`{1,3}[^`]*`{1,3}/g, "")
            .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
            .replace(/\n+/g, " ")
            .trim()
            .slice(0, 160);

          items.push({
            id: lesson.id,
            lessonId: lesson.id,
            title: lesson.title,
            order: lesson.order,
            description: cleanDesc,
            language: lesson.language,
            runner: lesson.runner,
            testsCount: lesson.tests?.length ?? 0,
            track,
            module,
            difficulty: itemDifficulty,
            isCapstone: !!module.isCapstone,
            isCompleted: !!profile.completed[lesson.id],
          });
        });
      });
    });

    return items;
  }, [profile]);

  // Unique list of languages for filter pill dropdown
  const languagesList = useMemo(() => {
    const langs = new Set<string>();
    allItems.forEach((i) => {
      if (i.language) langs.add(i.language);
    });
    return Array.from(langs).sort();
  }, [allItems]);

  // Filtered results
  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      // 1. Keyword search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesKeyword =
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.track.title.toLowerCase().includes(q) ||
          item.module.title.toLowerCase().includes(q) ||
          item.language.toLowerCase().includes(q);

        if (!matchesKeyword) return false;
      }

      // 2. Difficulty filter
      if (difficulty !== "all" && item.difficulty !== difficulty) {
        return false;
      }

      // 3. Type filter
      if (typeFilter === "capstone" && !item.isCapstone) {
        return false;
      }

      // 4. Language filter
      if (selectedLanguage !== "all" && item.language !== selectedLanguage) {
        return false;
      }

      // 5. Completion Status filter
      if (statusFilter === "completed" && !item.isCompleted) {
        return false;
      }
      if (statusFilter === "uncompleted" && item.isCompleted) {
        return false;
      }

      return true;
    });
  }, [allItems, searchQuery, difficulty, typeFilter, selectedLanguage, statusFilter]);

  const activeFiltersCount =
    (difficulty !== "all" ? 1 : 0) +
    (typeFilter !== "all" ? 1 : 0) +
    (selectedLanguage !== "all" ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0) +
    (searchQuery ? 1 : 0);

  const resetAllFilters = () => {
    setSearchQuery("");
    setDifficulty("all");
    setTypeFilter("all");
    setSelectedLanguage("all");
    setStatusFilter("all");
  };

  const visibleItems = filteredItems.slice(0, displayLimit);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* SEARCH BAR & QUICK CHIPS */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 size-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search lessons, technical drills, concepts, or algorithms (e.g., Asyncio, Concurrency, Docker, Decorators)..."
            className="h-11 pl-10 pr-24 text-sm bg-card border-border/80 shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-3 rounded-md px-2 py-0.5 text-xs text-muted-foreground hover:bg-muted"
            >
              Clear
            </button>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-muted-foreground font-mono text-[11px] mr-1">Suggested:</span>
          {[
            "Python",
            "TypeScript",
            "FastAPI",
            "Concurrency",
            "Docker",
            "React 19",
            "Go Syntax",
          ].map((keyword) => (
            <button
              key={keyword}
              onClick={() => setSearchQuery(keyword)}
              className="rounded-full border border-border/60 bg-muted/40 px-2.5 py-0.5 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-primary transition"
            >
              {keyword}
            </button>
          ))}
        </div>
      </div>

      {/* FILTER NAVIGATION CONTROLS */}
      <div className="rounded-xl border border-border/80 bg-card p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="size-4 text-primary" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Filter Navigation
            </h3>
          </div>

          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetAllFilters}
              className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-3 mr-1" />
              Reset filters ({activeFiltersCount})
            </Button>
          )}
        </div>

        {/* 1. Difficulty Filter Pills */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-foreground">Difficulty Level:</span>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setDifficulty("all")}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                difficulty === "all"
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              All Levels
            </button>
            <button
              onClick={() => setDifficulty("beginner")}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                difficulty === "beginner"
                  ? "bg-emerald-600 text-white font-semibold"
                  : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30"
              }`}
            >
              Beginner (Modules 1-3)
            </button>
            <button
              onClick={() => setDifficulty("intermediate")}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                difficulty === "intermediate"
                  ? "bg-amber-600 text-white font-semibold"
                  : "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/30"
              }`}
            >
              Intermediate (Modules 4-8)
            </button>
            <button
              onClick={() => setDifficulty("advanced")}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                difficulty === "advanced"
                  ? "bg-purple-600 text-white font-semibold"
                  : "bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 border border-purple-500/30"
              }`}
            >
              Advanced & Capstones (Modules 9+)
            </button>
          </div>
        </div>

        {/* 2. Item Type & Status Filters */}
        <div className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-border/60">
          {/* Item Type */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-foreground">Phase Focus:</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setTypeFilter("all")}
                className={`rounded-md px-2.5 py-1 text-xs transition ${
                  typeFilter === "all"
                    ? "bg-secondary text-secondary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                All Phases
              </button>
              <button
                onClick={() => setTypeFilter("lesson")}
                className={`rounded-md px-2.5 py-1 text-xs transition ${
                  typeFilter === "lesson"
                    ? "bg-secondary text-secondary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                Lessons (Phase 1)
              </button>
              <button
                onClick={() => setTypeFilter("drill")}
                className={`rounded-md px-2.5 py-1 text-xs transition ${
                  typeFilter === "drill"
                    ? "bg-secondary text-secondary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                Drills (Phase 2)
              </button>
              <button
                onClick={() => setTypeFilter("capstone")}
                className={`rounded-md px-2.5 py-1 text-xs transition ${
                  typeFilter === "capstone"
                    ? "bg-secondary text-secondary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                Capstones
              </button>
            </div>
          </div>

          {/* Technology / Language */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-foreground">Technology:</span>
            <div className="flex flex-wrap gap-1">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="h-7 w-full rounded-md border border-border bg-background px-2 text-xs text-foreground"
              >
                <option value="all">All Technologies & Languages</option>
                {languagesList.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Completion Status */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-foreground">Completion Status:</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setStatusFilter("all")}
                className={`rounded-md px-2.5 py-1 text-xs transition ${
                  statusFilter === "all"
                    ? "bg-secondary text-secondary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setStatusFilter("completed")}
                className={`rounded-md px-2.5 py-1 text-xs transition ${
                  statusFilter === "completed"
                    ? "bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/40"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                Completed
              </button>
              <button
                onClick={() => setStatusFilter("uncompleted")}
                className={`rounded-md px-2.5 py-1 text-xs transition ${
                  statusFilter === "uncompleted"
                    ? "bg-secondary text-secondary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                Unattempted
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* RESULTS HEADER */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
        <div className="flex items-center gap-1.5">
          <Sparkles className="size-3.5 text-primary" />
          <span>
            Showing <strong className="text-foreground">{visibleItems.length}</strong> of{" "}
            <strong className="text-foreground">{filteredItems.length}</strong> lessons & drills
          </span>
        </div>

        {filteredItems.length > visibleItems.length && (
          <span className="font-mono text-[11px]">Scroll or click &apos;Load More&apos; below</span>
        )}
      </div>

      {/* RESULTS GRID */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/80 p-12 text-center">
          <Search className="mx-auto size-8 text-muted-foreground/50 mb-2" />
          <h4 className="text-base font-semibold">No matching lessons or drills found</h4>
          <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
            We couldn&apos;t find any items matching your keywords and difficulty filter. Try
            relaxing your filters.
          </p>
          <Button onClick={resetAllFilters} variant="outline" size="sm" className="mt-4 text-xs">
            Clear all filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const isDrill = typeFilter === "drill";

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-all duration-200 ${
                  item.isCompleted
                    ? "border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50"
                    : "border-border/80 bg-card hover:border-border hover:shadow-xs"
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-1.5 mb-2">
                    <div className="flex items-center gap-1.5">
                      {/* Difficulty Badge */}
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                          item.difficulty === "beginner"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : item.difficulty === "intermediate"
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                              : "bg-purple-500/15 text-purple-400 border border-purple-500/30"
                        }`}
                      >
                        {item.difficulty}
                      </span>

                      {/* Capstone badge */}
                      {item.isCapstone && (
                        <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-400 border border-amber-500/30">
                          Capstone
                        </span>
                      )}
                    </div>

                    {/* Completion Status */}
                    {item.isCompleted ? (
                      <span className="flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                        <CheckCircle2 className="size-3.5" />
                        <span>Completed</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 font-mono text-[10px] text-amber-400">
                        <Zap className="size-3" />
                        +50 XP
                      </span>
                    )}
                  </div>

                  {/* Track & Module Context Breadcrumb */}
                  <p className="font-mono text-[11px] text-muted-foreground line-clamp-1">
                    {item.track.title} · Mod {item.module.order}
                  </p>

                  {/* Title */}
                  <h4 className="mt-1 font-display text-base font-bold text-foreground line-clamp-1 group-hover:text-primary">
                    {item.order}. {item.title}
                  </h4>

                  {/* Description Excerpt */}
                  <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Technical Metadata Chips */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="font-mono text-[10px] uppercase">
                      {item.language}
                    </Badge>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {runnerLabel(item.runner)}
                    </span>
                    {item.testsCount > 0 && (
                      <span className="font-mono text-[10px] text-muted-foreground">
                        · {item.testsCount} tests
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Action Triggers: Dual-Phase Links */}
                <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3">
                  <Button asChild variant="outline" size="sm" className="h-8 flex-1 text-xs gap-1">
                    <Link
                      to="/workspace/$lessonId"
                      params={{ lessonId: item.lessonId }}
                      search={{ phase: "lesson" }}
                    >
                      <BookOpen className="size-3" />
                      Lesson
                    </Link>
                  </Button>

                  <Button
                    asChild
                    size="sm"
                    className={`h-8 flex-1 text-xs gap-1 ${
                      isDrill
                        ? "bg-primary font-semibold text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    <Link
                      to="/workspace/$lessonId"
                      params={{ lessonId: item.lessonId }}
                      search={{ phase: "drill" }}
                    >
                      <Code2 className="size-3" />
                      Drill
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LOAD MORE BUTTON */}
      {filteredItems.length > visibleItems.length && (
        <div className="pt-4 text-center">
          <Button
            variant="outline"
            size="default"
            onClick={() => setDisplayLimit((prev) => prev + 24)}
            className="text-xs font-semibold px-6"
          >
            Load More Lessons & Drills ({filteredItems.length - visibleItems.length} remaining)
          </Button>
        </div>
      )}
    </div>
  );
}
