import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, CheckCircle2, Info, Layers, Layout, Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CAREER_TRACK_OPTIONS, type CareerTrackOption } from "./track-data";

export type { CareerTrackOption };
export { CAREER_TRACK_OPTIONS };

interface CareerTrackCardsProps {
  selectedTrackId?: string;
  onSelectTrack?: (track: CareerTrackOption) => void;
  onViewDetails?: (track: CareerTrackOption) => void;
  className?: string;
  showSyllabusLink?: boolean;
}

export function CareerTrackCards({
  selectedTrackId,
  onSelectTrack,
  onViewDetails,
  className = "",
  showSyllabusLink = true,
}: CareerTrackCardsProps) {
  const getRenderIcon = (type: CareerTrackOption["icon"]) => {
    switch (type) {
      case "frontend":
        return <Layout className="size-6 text-sky-400" />;
      case "backend":
        return <Server className="size-6 text-emerald-400" />;
      case "fullstack":
        return <Layers className="size-6 text-purple-400" />;
    }
  };

  return (
    <div
      id="career-track-cards-grid"
      className={`grid grid-cols-1 gap-6 md:grid-cols-3 ${className}`}
      role="radiogroup"
      aria-label="Select a primary Career Track"
    >
      {CAREER_TRACK_OPTIONS.map((track) => {
        const isSelected =
          selectedTrackId === track.trackId ||
          selectedTrackId === track.id ||
          selectedTrackId === track.slug;

        return (
          <div
            key={track.id}
            id={`career-track-card-${track.id}`}
            role="radio"
            aria-checked={isSelected}
            tabIndex={0}
            onClick={() => onSelectTrack?.(track)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectTrack?.(track);
              }
            }}
            className={`group relative flex flex-col justify-between rounded-2xl border bg-card p-6 md:p-7 text-left transition-all duration-200 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isSelected
                ? `border-2 border-primary bg-primary/[0.04] shadow-xl ring-2 ${track.accentColor.ring}`
                : `border-border hover:shadow-lg ${track.accentColor.border}`
            }`}
          >
            {/* Top Row: Icon + Badge + Selected Indicator */}
            <div>
              <div className="flex items-center justify-between gap-3">
                <div
                  className={`flex size-12 items-center justify-center rounded-xl border border-border/50 ${track.accentColor.iconBg}`}
                >
                  {getRenderIcon(track.icon)}
                </div>

                {isSelected ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/20 px-3 py-1 font-mono text-xs font-bold text-primary">
                    <CheckCircle2 className="size-3.5" />
                    SELECTED
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center rounded-full border border-border/60 px-2.5 py-0.5 font-mono text-[11px] font-medium ${track.accentColor.bgBadge} ${track.accentColor.textBadge}`}
                  >
                    {track.primaryLanguage}
                  </span>
                )}
              </div>

              {/* Header Title & Tagline */}
              <div className="mt-5 space-y-1">
                <h3 className="font-display text-xl font-bold tracking-tight text-foreground md:text-2xl group-hover:text-primary transition-colors">
                  {track.roleTitle}
                </h3>
                <p className="font-mono text-xs font-semibold text-muted-foreground">
                  {track.tagline}
                </p>
              </div>

              {/* Brief Summary */}
              <p className="mt-3 text-xs md:text-sm leading-relaxed text-muted-foreground">
                {track.summary}
              </p>

              {/* Tech Stack Pills */}
              <div className="mt-5">
                <div className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider mb-2">
                  Core Technologies:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {track.stack.map((item) => (
                    <span
                      key={item}
                      className="rounded border border-border bg-background/80 px-2.5 py-0.5 font-mono text-xs text-muted-foreground transition-colors group-hover:border-border"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Key Deliverables Bulleted List */}
              <div className="mt-5 border-t border-border/60 pt-4">
                <div className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider mb-2.5">
                  What You'll Build:
                </div>
                <ul className="space-y-1.5">
                  {track.keyDeliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-foreground/80 leading-snug"
                    >
                      <Check className="size-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom Controls / Action State */}
            <div className="mt-6 border-t border-border pt-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground mb-1">
                <span>Estimated Commitment:</span>
                <span className="font-bold text-foreground">~{track.estimatedHours} Hours</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant={isSelected ? "default" : "outline"}
                  className={`flex-1 font-mono text-xs font-semibold gap-1.5 transition-all cursor-pointer ${
                    isSelected ? "shadow-md" : "hover:border-primary hover:text-primary"
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTrack?.(track);
                  }}
                >
                  {isSelected ? (
                    <>
                      <Check className="size-3.5" />
                      Active Career Focus
                    </>
                  ) : (
                    <>Select {track.roleTitle.split(" ")[0]} Path</>
                  )}
                </Button>

                {onViewDetails && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="font-mono text-xs hover:border-primary hover:text-primary px-2.5 gap-1 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewDetails(track);
                    }}
                    title="View Track Details"
                  >
                    <Info className="size-3.5" />
                    <span>Details</span>
                  </Button>
                )}

                {showSyllabusLink && (
                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className="font-mono text-xs hover:text-primary"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link to="/tracks/$slug" params={{ slug: track.slug }}>
                      Syllabus <ArrowRight className="size-3 ml-1" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
