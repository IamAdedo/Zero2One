import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface MarkdownMessageProps {
  content: string;
}

export function MarkdownMessage({ content }: MarkdownMessageProps) {
  // Split into blocks: code blocks vs normal markdown paragraphs
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-xs leading-relaxed break-words text-foreground">
      {parts.map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          // Code block
          const lines = part.slice(3, -3).trim().split("\n");
          const lang = lines[0]?.match(/^[a-zA-Z0-9_-]+$/) ? lines[0] : "";
          const code = (lang ? lines.slice(1) : lines).join("\n");

          return <CodeSnippetBlock key={index} code={code} language={lang} />;
        }

        // Render normal text blocks (headings, lists, bold, inline code)
        return <FormattedTextBlock key={index} text={part} />;
      })}
    </div>
  );
}

function CodeSnippetBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  function copyCode() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="my-2 rounded-lg border border-border bg-background/80 overflow-hidden font-mono text-[11px]">
      <div className="flex items-center justify-between border-b border-border/70 bg-muted/40 px-3 py-1.5 text-muted-foreground text-[10px]">
        <span>{language || "code"}</span>
        <button
          onClick={copyCode}
          className="flex items-center gap-1 hover:text-foreground transition-colors"
          title="Copy code"
        >
          {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="p-3 overflow-x-auto leading-5 text-foreground/90 font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function FormattedTextBlock({ text }: { text: string }) {
  const lines = text.split("\n");

  return (
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;

        // Headings
        if (trimmed.startsWith("### ")) {
          return (
            <h4
              key={idx}
              className="font-semibold text-sm text-foreground mt-2 mb-1 flex items-center gap-1.5"
            >
              {renderInlineSpans(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={idx} className="font-bold text-sm text-foreground mt-2.5 mb-1">
              {renderInlineSpans(trimmed.slice(3))}
            </h3>
          );
        }

        // Unordered lists
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-primary font-bold mt-0.5">•</span>
              <span className="flex-1">{renderInlineSpans(trimmed.slice(2))}</span>
            </div>
          );
        }

        // Numbered lists
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="font-mono text-primary font-semibold min-w-[16px]">
                {numMatch[1]}.
              </span>
              <span className="flex-1">{renderInlineSpans(numMatch[2])}</span>
            </div>
          );
        }

        // Normal paragraph
        return (
          <p key={idx} className="leading-5">
            {renderInlineSpans(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

function renderInlineSpans(text: string) {
  // Regex to match **bold** and `code`
  const tokens = text.split(/(\*\*.*?\*\*|`.*?`)/g);

  return tokens.map((token, i) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length >= 2) {
      return (
        <code
          key={i}
          className="rounded bg-muted/80 px-1 py-0.5 font-mono text-[11px] text-primary border border-border/50"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return token;
  });
}
