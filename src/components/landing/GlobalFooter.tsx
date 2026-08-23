import { Link } from "@tanstack/react-router";

export function GlobalFooter() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-mono text-lg font-bold text-primary">ZERO2ONE</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Test-driven progression, in-browser execution, hidden-spec evaluation.
            </p>
          </div>
          <nav className="flex flex-wrap gap-6 text-sm text-muted-foreground">
            <Link to="/tracks" className="hover:text-primary transition-colors">
              Tracks
            </Link>
            <Link to="/courses" className="hover:text-primary transition-colors">
              Courses
            </Link>
            <Link to="/dashboard" className="hover:text-primary transition-colors">
              Dashboard
            </Link>
            <Link to="/profile" className="hover:text-primary transition-colors">
              Profile
            </Link>
          </nav>
          <p className="text-xs text-muted-foreground">
            � {new Date().getFullYear()} Zero2One. Built for shipping engineers.
          </p>
        </div>
      </div>
    </footer>
  );
}
