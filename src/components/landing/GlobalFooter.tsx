export function GlobalFooter() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950/80">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-mono text-lg font-bold text-cyan-400">ZERO2ONE</p>
            <p className="mt-1 text-xs text-slate-500">
              Test-driven progression, in-browser execution, hidden-spec evaluation.
            </p>
          </div>
          <nav className="flex flex-wrap gap-6 text-sm text-slate-400">
            <a href="#tracks" className="hover:text-cyan-400 transition-colors">Tracks</a>
            <a href="#courses" className="hover:text-cyan-400 transition-colors">Courses</a>
            <a href="#pedagogy" className="hover:text-cyan-400 transition-colors">Methodology</a>
            <a href="#placement" className="hover:text-cyan-400 transition-colors">Placement Test</a>
          </nav>
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} Zero2One. Built for shipping engineers.
          </p>
        </div>
      </div>
    </footer>
  );
}
