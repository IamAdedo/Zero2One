import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from "react";
import { useRouter, useLocation } from "@tanstack/react-router";
import { toast } from "sonner";
import { KeyboardShortcutsModal } from "@/components/workspace/KeyboardShortcutsModal";
import { useProfile, getNextLessonForTrack } from "@/lib/progress";
import { tracks } from "@/data/curriculum";

interface GlobalShortcutsContextType {
  openShortcutsModal: () => void;
  closeShortcutsModal: () => void;
  registerDrillSubmitHandler: (handler: () => void) => () => void;
  registerToggleTerminalHandler: (handler: () => void) => () => void;
}

const GlobalShortcutsContext = createContext<GlobalShortcutsContextType | null>(null);

export function useGlobalShortcuts(): GlobalShortcutsContextType | null {
  return useContext(GlobalShortcutsContext);
}

export function GlobalShortcutsProvider({ children }: { children: React.ReactNode }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const drillSubmitHandlerRef = useRef<(() => void) | null>(null);
  const toggleTerminalHandlerRef = useRef<(() => void) | null>(null);
  const router = useRouter();
  const location = useLocation();
  const { profile } = useProfile();

  const registerDrillSubmitHandler = useCallback((handler: () => void) => {
    drillSubmitHandlerRef.current = handler;
    return () => {
      if (drillSubmitHandlerRef.current === handler) {
        drillSubmitHandlerRef.current = null;
      }
    };
  }, []);

  const registerToggleTerminalHandler = useCallback((handler: () => void) => {
    toggleTerminalHandlerRef.current = handler;
    return () => {
      if (toggleTerminalHandlerRef.current === handler) {
        toggleTerminalHandlerRef.current = null;
      }
    };
  }, []);

  const openShortcutsModal = useCallback(() => setIsModalOpen(true), []);
  const closeShortcutsModal = useCallback(() => setIsModalOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;

      // 1. GLOBAL SHORTCUT: Ctrl+Enter or Cmd+Enter -> Submit Drill Solution
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();

        // If an active drill registered a handler, invoke it
        if (drillSubmitHandlerRef.current) {
          drillSubmitHandlerRef.current();
          return;
        }

        // Also dispatch a custom window event for any listening sub-components
        const dispatched = window.dispatchEvent(
          new CustomEvent("zero2one:submit-drill", { cancelable: true }),
        );

        // If not in a drill page, inform the user
        const isWorkspace = location.pathname.startsWith("/workspace");
        if (!isWorkspace) {
          const activeTrack = tracks.find((t) => t.id === profile.activeTrackId) || tracks[0];
          const next = getNextLessonForTrack(activeTrack.id, profile);
          const nextId = next.lesson?.id || "pt-m1-l1";

          toast.info("Hotkey: Ctrl+Enter executes drill test suites", {
            description: "Open any coding drill to write solutions and run assertions.",
            action: {
              label: "Open Active Drill",
              onClick: () => {
                router.navigate({
                  to: "/workspace/$lessonId",
                  params: { lessonId: nextId },
                });
              },
            },
          });
        }
        return;
      }

      // 2. GLOBAL SHORTCUT: Ctrl+` or Ctrl+J or Alt+` -> Toggle Editor and Terminal View
      if (
        ((e.ctrlKey || e.metaKey) &&
          (e.key === "`" || e.key === "~" || e.key === "j" || e.key === "J")) ||
        (e.altKey && (e.key === "`" || e.key === "~"))
      ) {
        e.preventDefault();
        if (toggleTerminalHandlerRef.current) {
          toggleTerminalHandlerRef.current();
          return;
        }

        window.dispatchEvent(new CustomEvent("zero2one:toggle-terminal-view"));
        return;
      }

      // 3. Alt + D -> Navigate to Dashboard
      if (e.altKey && (e.key === "d" || e.key === "D")) {
        e.preventDefault();
        router.navigate({ to: "/dashboard" });
        toast.success("Navigated to Dashboard (Alt+D)");
        return;
      }

      // 3. Alt + T -> Navigate to Career Tracks
      if (e.altKey && (e.key === "t" || e.key === "T")) {
        e.preventDefault();
        router.navigate({ to: "/tracks" });
        toast.success("Navigated to Career Tracks (Alt+T)");
        return;
      }

      // 4. Alt + L -> Navigate to Global Leaderboard
      if (e.altKey && (e.key === "l" || e.key === "L")) {
        e.preventDefault();
        router.navigate({ to: "/leaderboard" });
        toast.success("Navigated to Leaderboard (Alt+L)");
        return;
      }

      // 5. Alt + H -> Navigate Home
      if (e.altKey && (e.key === "h" || e.key === "H")) {
        e.preventDefault();
        router.navigate({ to: "/" });
        return;
      }

      // 6. '?' (Shift + /) opens shortcuts cheatsheet when not typing in text fields
      if (!isEditable && e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setIsModalOpen(true);
        return;
      }

      // 7. Escape closes shortcuts modal
      if (e.key === "Escape" && isModalOpen) {
        setIsModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [location.pathname, profile, router, isModalOpen]);

  return (
    <GlobalShortcutsContext.Provider
      value={{
        openShortcutsModal,
        closeShortcutsModal,
        registerDrillSubmitHandler,
        registerToggleTerminalHandler,
      }}
    >
      {children}
      {/* Universal Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        triggerButton={false}
      />
    </GlobalShortcutsContext.Provider>
  );
}
