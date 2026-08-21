/** Minimal markdown renderer for lesson theory (headings, lists, code, bold, inline code). */
export function Markdown({ source }: { source: string }) {
  const blocks = source.replace(/^(#{1,3} .*)$/gm, "$1\n").split("\n\n");
  return (
    <div className="space-y-4">
      {blocks.map((block, i) => {
        const key = `${i}-${block.slice(0, 12)}`;
        if (block.startsWith("```")) {
          return (
            <pre
              key={key}
              className="overflow-x-auto rounded-md border border-border bg-muted/40 p-3 font-mono text-xs"
            >
              {block.replace(/```[a-z]*\n?/g, "")}
            </pre>
          );
        }
        if (block.startsWith("### ")) {
          return (
            <h4 key={key} className="font-display text-sm font-semibold text-accent">
              {inline(block.slice(4))}
            </h4>
          );
        }
        if (block.startsWith("## ")) {
          return (
            <h3 key={key} className="font-display text-lg font-semibold">
              {inline(block.slice(3))}
            </h3>
          );
        }
        if (block.startsWith("# ")) {
          return (
            <h2 key={key} className="font-display text-xl font-bold">
              {inline(block.slice(2))}
            </h2>
          );
        }
        if (/^\s*[-*\d]/.test(block) && block.includes("\n")) {
          const items = block.split("\n").filter(Boolean);
          return (
            <ul key={key} className="space-y-1.5 text-sm text-muted-foreground">
              {items.map((item, j) => (
                <li key={j} className="flex gap-2">
                  <span className="text-primary">›</span>
                  <span>{inline(item.replace(/^\s*([-*]|\d+\.)\s*/, ""))}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={key} className="text-sm leading-relaxed text-muted-foreground">
            {inline(block)}
          </p>
        );
      })}
    </div>
  );
}

function inline(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-primary"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
