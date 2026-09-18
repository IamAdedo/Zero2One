import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

interface SidebarContextValue {
  isOpen: boolean;
  isPinned: boolean;
  setIsOpen: (open: boolean) => void;
  setIsPinned: (pinned: boolean) => void;
  toggleOpen: () => void;
  togglePin: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(true);

  // Load pinned state from localStorage on mount (defaults to true on desktop)
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("zero2one_sidebar_pinned");
        if (saved !== null) {
          setIsPinned(saved === "true");
        } else {
          // Default to pinned on desktop viewports
          const isDesktop = window.innerWidth >= 1024;
          setIsPinned(isDesktop);
        }
      } catch {
        // ignore localStorage access errors
      }
    }
  }, []);

  const togglePin = useCallback(() => {
    setIsPinned((prev) => {
      const next = !prev;
      try {
        if (next) {
          setIsOpen(true);
          localStorage.setItem("zero2one_sidebar_pinned", "true");
        } else {
          localStorage.removeItem("zero2one_sidebar_pinned");
        }
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleOpen = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return (
    <SidebarContext.Provider
      value={{
        isOpen,
        isPinned,
        setIsOpen,
        setIsPinned,
        toggleOpen,
        togglePin,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebarNav(): SidebarContextValue {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    // Fallback if rendered outside provider
    return {
      isOpen: false,
      isPinned: false,
      setIsOpen: () => {},
      setIsPinned: () => {},
      toggleOpen: () => {},
      togglePin: () => {},
    };
  }
  return ctx;
}
