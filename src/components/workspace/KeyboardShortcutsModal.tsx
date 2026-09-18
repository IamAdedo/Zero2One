import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HelpCircle, Keyboard, Play, Terminal, BookOpen, Compass } from "lucide-react";

interface ShortcutGroup {
  category: string;
  icon: typeof Keyboard;
  shortcuts: Array<{
    description: string;
    keys: string[];
    note?: string;
  }>;
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    category: "Code Execution & Testing",
    icon: Play,
    shortcuts: [
      {
        description: "Run Test Suite / Execute Drill",
        keys: ["⌘", "Enter"],
        note: "or Ctrl + Enter",
      },
      {
        description: "Toggle Editor & Terminal Views",
        keys: ["⌘ / Ctrl", "`"],
        note: "or Ctrl + J",
      },
      {
        description: "Format Code",
        keys: ["⌥", "⇧", "F"],
        note: "or Alt + Shift + F",
      },
      {
        description: "Toggle Line Comment",
        keys: ["⌘", "/"],
        note: "or Ctrl + /",
      },
      {
        description: "Reset to Starter Code",
        keys: ["Reset button in toolbar"],
      },
    ],
  },
  {
    category: "Monaco Editor Navigation",
    icon: Terminal,
    shortcuts: [
      {
        description: "Monaco Command Palette",
        keys: ["F1"],
      },
      {
        description: "Find in Code",
        keys: ["⌘", "F"],
        note: "or Ctrl + F",
      },
      {
        description: "Find & Replace",
        keys: ["⌘", "⌥", "F"],
        note: "or Ctrl + H",
      },
      {
        description: "Indent / Dedent Selection",
        keys: ["Tab", "⇧ Tab"],
      },
      {
        description: "Toggle Word Wrap",
        keys: ["⌥", "Z"],
        note: "or Alt + Z",
      },
    ],
  },
  {
    category: "Workspace & Navigation",
    icon: Compass,
    shortcuts: [
      {
        description: "Global Command Search",
        keys: ["⌘", "K"],
        note: "or Ctrl + K",
      },
      {
        description: "Navigate to Dashboard",
        keys: ["⌥", "D"],
        note: "or Alt + D",
      },
      {
        description: "Navigate to Career Tracks",
        keys: ["⌥", "T"],
        note: "or Alt + T",
      },
      {
        description: "Navigate to Leaderboard",
        keys: ["⌥", "L"],
        note: "or Alt + L",
      },
      {
        description: "Toggle Keyboard Shortcuts Help",
        keys: ["?"],
        note: "or Shift + /",
      },
      {
        description: "Close Modal / Dialog",
        keys: ["Esc"],
      },
    ],
  },
];

interface KeyboardShortcutsModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerButton?: boolean;
}

export function KeyboardShortcutsModal({
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  triggerButton = true,
}: KeyboardShortcutsModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? setControlledOpen! : setInternalOpen;

  // Listen for '?' key to toggle help modal (when not focused in an input/textarea/monaco)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Don't trigger if user is typing in an input or textarea or editor
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.classList.contains("inputarea") // Monaco textarea
      ) {
        return;
      }

      if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setOpen(!isOpen);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, setOpen]);

  return (
    <>
      {triggerButton && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setOpen(true)}
          className="h-7 gap-1.5 px-2.5 font-mono text-xs text-muted-foreground hover:border-primary hover:text-foreground cursor-pointer"
          title="Keyboard shortcuts (Press ?)"
          id="btn-workspace-shortcuts-help"
        >
          <Keyboard className="size-3.5" />
          <span className="hidden sm:inline">Shortcuts</span>
          <Badge
            variant="secondary"
            className="ml-0.5 px-1 py-0 font-mono text-[10px] leading-tight"
          >
            ?
          </Badge>
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent
          className="max-w-xl max-h-[85vh] overflow-y-auto border-border bg-card p-6"
          id="modal-keyboard-shortcuts"
        >
          <DialogHeader className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Keyboard className="size-4" />
              </div>
              <DialogTitle className="font-display text-lg font-bold text-foreground">
                Keyboard Shortcuts
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Speed up your test-driven coding workflow with these built-in hotkeys.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-6">
            {SHORTCUT_GROUPS.map((group) => {
              const Icon = group.icon;
              return (
                <div key={group.category} className="space-y-2.5">
                  <div className="flex items-center gap-2 border-b border-border/60 pb-1.5 text-xs font-semibold text-foreground">
                    <Icon className="size-3.5 text-primary" />
                    <span>{group.category}</span>
                  </div>

                  <div className="space-y-2">
                    {group.shortcuts.map((s, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-4 rounded-md bg-muted/30 px-2.5 py-1.5 text-xs transition-colors hover:bg-muted/60"
                      >
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{s.description}</span>
                          {s.note && (
                            <span className="text-[11px] text-muted-foreground">{s.note}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {s.keys.map((k, kIdx) => (
                            <kbd
                              key={kIdx}
                              className="inline-flex min-w-[20px] items-center justify-center rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground shadow-xs"
                            >
                              {k}
                            </kbd>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-3 py-2 text-[11px] text-muted-foreground">
            <span>
              Press{" "}
              <kbd className="rounded border border-border bg-background px-1 font-mono text-[10px]">
                ?
              </kbd>{" "}
              anywhere in workspace to open
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
              className="h-6 px-2 text-xs"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
