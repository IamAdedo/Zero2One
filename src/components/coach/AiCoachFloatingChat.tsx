import { useState, useRef, useEffect, useMemo } from "react";
import { useLocation } from "@tanstack/react-router";
import {
  Bot,
  Sparkles,
  X,
  Send,
  Minimize2,
  Trash2,
  Lightbulb,
  HelpCircle,
  Code2,
  Compass,
  Zap,
  Flame,
  CornerDownLeft,
} from "lucide-react";
import { useProfile } from "@/lib/progress";
import { tracks, getLesson } from "@/data/curriculum";
import { askAiCoach, type AiCoachMessage } from "@/server-fns";
import { MarkdownMessage } from "./MarkdownMessage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AiCoachFloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<AiCoachMessage[]>([]);
  const [suggestedFollowUps, setSuggestedFollowUps] = useState<string[]>([]);

  const location = useLocation();
  const { profile } = useProfile();

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // Determine active track
  const activeTrack = useMemo(() => {
    if (profile.activeTrackId) {
      const found = tracks.find((t) => t.id === profile.activeTrackId);
      if (found) return found;
    }
    return tracks[0];
  }, [profile.activeTrackId]);

  // Determine if in workspace with active lesson
  const currentLesson = useMemo(() => {
    const match = location.pathname.match(/\/workspace\/([^/]+)/);
    if (match && match[1]) {
      return getLesson(match[1]) || null;
    }
    return null;
  }, [location.pathname]);

  // Initialize greeting on first load or when active track changes
  useEffect(() => {
    if (messages.length === 0 && activeTrack) {
      const initialGreeting: AiCoachMessage = {
        role: "model",
        text: `👋 Hey **${profile.user?.username || "engineer"}**! I'm your **AI Senior Engineering Coach**.\n\nI'm tuned to your active career focus: **${activeTrack.title}** (${activeTrack.primaryLanguage}). Whether you need high-impact study routines, deep-dive conceptual breakdowns, or strategic hints on failing test suites, ask away!`,
      };
      setMessages([initialGreeting]);
      setSuggestedFollowUps([
        `Study tips for ${activeTrack.primaryLanguage}`,
        "Explain memory and runtime mechanics",
        currentLesson ? `Hint for ${currentLesson.title}` : "What should I focus on next?",
      ]);
    }
  }, [activeTrack, currentLesson, profile.user?.username, messages.length]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  async function handleSendMessage(textToSend?: string) {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    const userMsg: AiCoachMessage = { role: "user", text: query };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);
    setSuggestedFollowUps([]);

    try {
      const res = await askAiCoach({
        data: {
          message: query,
          context: {
            activeTrackId: activeTrack.id,
            activeTrackTitle: activeTrack.title,
            activeTrackLanguage: activeTrack.primaryLanguage,
            currentLessonTitle: currentLesson?.title,
            currentLessonSnippet: currentLesson?.starterCode,
            streak: profile.currentStreak,
            xpTotal: profile.xpTotal,
          },
          conversationHistory: updatedMessages.slice(-6),
        },
      });

      setMessages((prev) => [...prev, { role: "model", text: res.reply }]);
      if (res.suggestedFollowUps && res.suggestedFollowUps.length > 0) {
        setSuggestedFollowUps(res.suggestedFollowUps);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: `⚠️ *Temporary connection blip.* Try breaking down your question or asking about **${activeTrack.title}** concepts!`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }

  function clearChat() {
    setMessages([
      {
        role: "model",
        text: `Fresh slate! What area of **${activeTrack.title}** are we conquering next?`,
      },
    ]);
    setSuggestedFollowUps([
      `Study tips for ${activeTrack.primaryLanguage}`,
      "Explain core architectural patterns",
    ]);
  }

  return (
    <>
      {/* FLOATING ACTION TRIGGER BUTTON (BOTTOM RIGHT) */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in zoom-in duration-200">
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center gap-2.5 rounded-full border border-primary/50 bg-background/95 px-4 py-2.5 text-foreground shadow-[0_0_20px_rgba(59,130,246,0.25)] backdrop-blur-md transition-all hover:scale-105 hover:border-primary hover:shadow-[0_0_25px_rgba(59,130,246,0.4)]"
            aria-label="Open AI Engineering Coach"
          >
            {/* PULSING ACTIVE STATUS BEACON */}
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
            </span>

            <div className="grid size-7 place-items-center rounded-full bg-primary/20 text-primary transition-transform group-hover:rotate-6">
              <Bot className="size-4" />
            </div>

            <div className="flex flex-col text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xs font-bold tracking-tight">AI Coach</span>
                <Sparkles className="size-3 text-amber-400" />
              </div>
              <span className="text-[10px] text-muted-foreground font-mono truncate max-w-[120px]">
                {activeTrack.primaryLanguage}
              </span>
            </div>
          </button>
        </div>
      )}

      {/* EXPANDED FLOATING CHAT WINDOW */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[580px] max-h-[calc(100vh-3rem)] w-[400px] max-w-[calc(100vw-2rem)] flex-col rounded-2xl border border-border bg-card/95 shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-4 zoom-in-95 duration-200 overflow-hidden">
          {/* WINDOW HEADER */}
          <div className="flex items-center justify-between border-b border-border/80 bg-muted/40 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="grid size-8 place-items-center rounded-full bg-primary/20 text-primary border border-primary/30">
                  <Bot className="size-4.5" />
                </div>
                <span className="absolute bottom-0 right-0 size-2 rounded-full bg-emerald-500 ring-2 ring-background" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-display text-xs font-bold text-foreground">
                    Quantum AI Coach
                  </h3>
                  <Badge
                    variant="outline"
                    className="text-[9px] font-mono px-1 py-0 border-primary/40 text-primary"
                  >
                    Senior Mentor
                  </Badge>
                </div>
                <p className="text-[10px] text-muted-foreground truncate max-w-[180px] font-mono">
                  Context: {activeTrack.title}
                </p>
              </div>
            </div>

            {/* WINDOW CONTROLS */}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={clearChat}
                className="size-7 text-muted-foreground hover:text-foreground"
                title="Clear conversation"
              >
                <Trash2 className="size-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="size-7 text-muted-foreground hover:text-foreground"
                title="Minimize window"
              >
                <Minimize2 className="size-3.5" />
              </Button>
            </div>
          </div>

          {/* ACTIVE CONTEXT NOTICE BAR */}
          <div className="flex items-center justify-between border-b border-border/60 bg-background/50 px-3 py-1.5 text-[10px] font-mono text-muted-foreground">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-primary font-semibold">Track:</span>
              <span className="truncate text-foreground/80">{activeTrack.title}</span>
            </div>
            {currentLesson && (
              <Badge variant="secondary" className="text-[9px] font-mono shrink-0">
                Drill: {currentLesson.title.slice(0, 16)}...
              </Badge>
            )}
          </div>

          {/* CHAT MESSAGES STREAM */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, index) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={index}
                  className={cn(
                    "flex gap-2.5 items-start",
                    isUser ? "justify-end" : "justify-start",
                  )}
                >
                  {!isUser && (
                    <div className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary border border-primary/20 text-xs mt-0.5">
                      <Bot className="size-3.5" />
                    </div>
                  )}

                  <div
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 max-w-[85%] text-xs shadow-xs",
                      isUser
                        ? "bg-primary text-primary-foreground font-medium rounded-tr-xs"
                        : "bg-muted/50 border border-border/80 text-foreground rounded-tl-xs",
                    )}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <MarkdownMessage content={msg.text} />
                    )}
                  </div>
                </div>
              );
            })}

            {/* TYPING INDICATOR */}
            {isLoading && (
              <div className="flex gap-2.5 items-start">
                <div className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary border border-primary/20 text-xs mt-0.5">
                  <Bot className="size-3.5" />
                </div>
                <div className="rounded-xl border border-border/80 bg-muted/50 px-3 py-2 rounded-tl-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 animate-bounce rounded-full bg-primary" />
                    <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:0.2s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* SUGGESTED FOLLOW-UP PILLS */}
          {suggestedFollowUps.length > 0 && !isLoading && (
            <div className="border-t border-border/50 bg-background/40 px-3 py-2">
              <p className="text-[10px] font-mono text-muted-foreground mb-1.5 flex items-center gap-1">
                <Sparkles className="size-3 text-amber-400" />
                Quick Prompts:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestedFollowUps.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(prompt)}
                    className="rounded-full border border-border/80 bg-background/80 px-2.5 py-1 text-[10px] font-mono text-foreground hover:border-primary hover:bg-primary/10 hover:text-primary transition-colors text-left truncate max-w-full"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* INPUT BAR */}
          <div className="border-t border-border/80 bg-muted/30 p-3">
            <div className="relative flex items-center">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask coach about ${activeTrack.primaryLanguage}...`}
                rows={1}
                className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 pr-10 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary min-h-[38px] max-h-[90px]"
              />
              <Button
                size="icon"
                disabled={!input.trim() || isLoading}
                onClick={() => handleSendMessage()}
                className="absolute right-1.5 size-7 rounded-lg text-primary-foreground disabled:opacity-40"
              >
                <CornerDownLeft className="size-3.5" />
              </Button>
            </div>
            <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground font-mono px-1">
              <span>Press Enter to send</span>
              <span>Senior AI Coaching</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
