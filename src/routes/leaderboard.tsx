import { createFileRoute, Link } from "@tanstack/react-router";
import { Trophy, Flame, Zap, ArrowLeft, Target } from "lucide-react";
import { useProfile } from "@/lib/progress";
import { GlobalLeaderboard } from "@/components/leaderboard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Global Leaderboard — Zero2One" },
      {
        name: "description",
        content:
          "Compete with engineers worldwide. Climb the ranks with XP earned from coding drills and course mastery.",
      },
    ],
  }),
  component: LeaderboardPage,
});

function LeaderboardPage() {
  const { profile } = useProfile();

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
        {/* TOP BAR / BACK LINK */}
        <div className="flex items-center justify-between">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
          >
            <Link to="/dashboard">
              <ArrowLeft className="size-4 mr-1.5" />
              Back to Dashboard
            </Link>
          </Button>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono text-xs">
              <Flame className="size-3.5 mr-1 text-accent fill-accent/20" />
              {profile.currentStreak}d Streak
            </Badge>
            <Badge variant="outline" className="font-mono text-xs">
              <Zap className="size-3.5 mr-1 text-amber-400 fill-amber-400/20" />
              {profile.xpTotal} XP
            </Badge>
          </div>
        </div>

        {/* MAIN LEADERBOARD COMPONENT */}
        <GlobalLeaderboard profile={profile} />
      </main>
    </div>
  );
}
