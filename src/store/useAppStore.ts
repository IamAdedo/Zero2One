import { create } from "zustand";
import type { MicroModule } from "@/lib/content/schemas";

export type ModulePhase = "LESSON" | "DRILL";

interface AppState {
  currentModule: MicroModule | null;
  currentPhase: ModulePhase;
  codeBuffer: Record<string, string>;
  userXp: number;
  streakDays: number;
  isStreakFrozen: boolean;
  setModule: (module: MicroModule) => void;
  setPhase: (phase: ModulePhase) => void;
  updateCodeBuffer: (filename: string, content: string) => void;
  addXp: (amount: number) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentModule: null,
  currentPhase: "LESSON",
  codeBuffer: {},
  userXp: 0,
  streakDays: 0,
  isStreakFrozen: false,

  setModule: (module) => {
    set({
      currentModule: module,
      currentPhase: "LESSON",
      codeBuffer: module.lesson.demoCode || module.drill.starterCode,
    });
  },

  setPhase: (phase) => {
    const mod = get().currentModule;
    if (!mod) return;
    set({
      currentPhase: phase,
      codeBuffer: phase === "LESSON" ? mod.lesson.demoCode || {} : mod.drill.starterCode,
    });
  },

  updateCodeBuffer: (filename, content) => {
    set((state) => ({
      codeBuffer: { ...state.codeBuffer, [filename]: content },
    }));
  },

  addXp: (amount) => set((state) => ({ userXp: state.userXp + amount })),
}));
