import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Code2,
  Compass,
  FileCode2,
  Layers,
  Rocket,
  Search,
  Target,
  Trophy,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { tracks, modules, lessons, getTrack } from "@/data/curriculum";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  // Listen for Cmd+K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Pre-indexed search data
  const searchIndex = useMemo(() => {
    const trackItems = tracks.map((t) => ({
      id: `track-${t.id}`,
      type: "track" as const,
      title: t.title,
      description: t.description,
      language: t.primaryLanguage,
      slug: t.slug,
      meta: `${t.estimatedHours}h • ${t.stack.slice(0, 3).join(", ")}`,
      url: `/tracks/${t.slug}`,
    }));

    const moduleItems = modules.map((m) => {
      const parentTrack = tracks.find((t) => t.id === m.trackId);
      return {
        id: `module-${m.id}`,
        type: "module" as const,
        title: `${m.title}`,
        description: m.description,
        language: parentTrack?.primaryLanguage || "General",
        trackTitle: parentTrack?.title || "Track",
        trackSlug: parentTrack?.slug || "",
        isCapstone: m.isCapstone,
        isDrill: m.isDrill,
        url: parentTrack ? `/tracks/${parentTrack.slug}` : "/tracks",
      };
    });

    const drillItems = lessons.map((l) => {
      const parentModule = modules.find((m) => m.id === l.moduleId);
      const parentTrack = parentModule ? tracks.find((t) => t.id === parentModule.trackId) : null;
      return {
        id: `drill-${l.id}`,
        type: "drill" as const,
        lessonId: l.id,
        title: l.title,
        language: l.language,
        runner: l.runner,
        testsCount: l.tests?.length || 0,
        moduleTitle: parentModule?.title || "Module",
        trackTitle: parentTrack?.title || "",
        isCapstone: l.isCapstone,
        url: `/workspace/${l.id}?phase=drill`,
      };
    });

    const lessonItems = lessons.map((l) => {
      const parentModule = modules.find((m) => m.id === l.moduleId);
      const parentTrack = parentModule ? tracks.find((t) => t.id === parentModule.trackId) : null;
      return {
        id: `lesson-${l.id}`,
        type: "lesson" as const,
        lessonId: l.id,
        title: l.title,
        language: l.language,
        moduleTitle: parentModule?.title || "Module",
        trackTitle: parentTrack?.title || "",
        url: `/workspace/${l.id}?phase=lesson`,
      };
    });

    return { trackItems, moduleItems, drillItems, lessonItems };
  }, []);

  function handleSelect(url: string) {
    setOpen(false);
    navigate({ href: url });
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="group relative flex h-9 w-full max-w-[260px] items-center gap-2 rounded-lg border border-border bg-card/60 px-3 text-xs text-muted-foreground transition hover:border-primary/50 hover:bg-card hover:text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        aria-label="Search curriculum and drills (Cmd+K)"
      >
        <Search className="size-3.5 text-muted-foreground transition group-hover:text-primary" />
        <span className="truncate">Search drills, tracks, modules...</span>
        <kbd className="pointer-events-none ml-auto hidden h-5 select-none items-center gap-0.5 rounded border border-border bg-muted/60 px-1.5 font-mono text-[10px] font-medium opacity-80 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search coding drills, career tracks, modules, or languages..." />
        <CommandList className="max-h-[380px]">
          <CommandEmpty>
            No results found. Try searching for &quot;Python&quot;, &quot;Go&quot;,
            &quot;Snippet&quot;, or &quot;API&quot;.
          </CommandEmpty>

          <CommandGroup heading="Workspaces & Developer Tools">
            <CommandItem
              onSelect={() => handleSelect("/snippet-tester")}
              className="flex items-center justify-between gap-3 cursor-pointer py-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="grid size-7 shrink-0 place-items-center rounded bg-cyan-500/10 text-cyan-400">
                  <Code2 className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-sm text-foreground">
                    CodeMirror Snippet Tester & Test Runner
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    Interactive in-browser CodeMirror editor to test snippets against defined test
                    cases
                  </p>
                </div>
              </div>
              <Badge
                variant="outline"
                className="font-mono text-[10px] text-cyan-400 border-cyan-500/30"
              >
                Tool
              </Badge>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Career Tracks">
            {searchIndex.trackItems.map((item) => (
              <CommandItem
                key={item.id}
                onSelect={() => handleSelect(item.url)}
                className="flex items-center justify-between gap-3 cursor-pointer py-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="grid size-7 shrink-0 place-items-center rounded bg-primary/10 text-primary">
                    <Compass className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-sm text-foreground">{item.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{item.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {item.language}
                  </Badge>
                  <span className="font-mono text-[10px] text-muted-foreground hidden sm:inline">
                    {item.meta}
                  </span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Coding Drills (Hands-On)">
            {searchIndex.drillItems.slice(0, 8).map((item) => (
              <CommandItem
                key={item.id}
                onSelect={() => handleSelect(item.url)}
                className="flex items-center justify-between gap-3 cursor-pointer py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="grid size-7 shrink-0 place-items-center rounded bg-amber-500/10 text-amber-400">
                    <Target className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-sm text-foreground flex items-center gap-1.5">
                      {item.title}
                      {item.isCapstone && <Trophy className="size-3 text-accent inline" />}
                    </p>
                    <p className="truncate text-xs text-muted-foreground font-mono">
                      {item.moduleTitle} • {item.testsCount} tests
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {item.language}
                  </span>
                  <Badge variant="secondary" className="font-mono text-[10px] text-amber-400">
                    Drill
                  </Badge>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Career Modules">
            {searchIndex.moduleItems.slice(0, 6).map((item) => (
              <CommandItem
                key={item.id}
                onSelect={() => handleSelect(item.url)}
                className="flex items-center justify-between gap-3 cursor-pointer py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="grid size-7 shrink-0 place-items-center rounded bg-cyan-500/10 text-cyan-400">
                    <Layers className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-sm text-foreground">{item.title}</p>
                    <p className="truncate text-xs text-muted-foreground">In {item.trackTitle}</p>
                  </div>
                </div>
                <Badge variant="outline" className="font-mono text-[10px] shrink-0">
                  Module
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Concept Lessons">
            {searchIndex.lessonItems.slice(0, 6).map((item) => (
              <CommandItem
                key={item.id}
                onSelect={() => handleSelect(item.url)}
                className="flex items-center justify-between gap-3 cursor-pointer py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="grid size-7 shrink-0 place-items-center rounded bg-primary/10 text-primary">
                    <BookOpen className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-sm text-foreground">{item.title}</p>
                    <p className="truncate text-xs text-muted-foreground font-mono">
                      {item.moduleTitle}
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="font-mono text-[10px] shrink-0">
                  Lesson
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
