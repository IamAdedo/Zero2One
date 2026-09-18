import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import {
  Code2,
  Copy,
  RotateCcw,
  Check,
  Play,
  Sparkles,
  Terminal,
  Maximize2,
  Minimize2,
  Zap,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export interface InteractiveCodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  onSubmit?: () => void;
  onReset?: () => void;
  isSubmitting?: boolean;
  readOnly?: boolean;
  minHeight?: string;
  maxHeight?: string;
  placeholder?: string;
  showLineNumbers?: boolean;
  fileName?: string;
  className?: string;
  id?: string;
}

// Token categories for syntax highlighting
type TokenType =
  | "keyword"
  | "string"
  | "number"
  | "comment"
  | "function"
  | "type"
  | "operator"
  | "punctuation"
  | "text";

interface Token {
  type: TokenType;
  content: string;
}

// Lightweight syntax tokenizer for Python, JavaScript, TypeScript, Go, and generic languages
function tokenizeCode(code: string, language: string = "python"): Token[] {
  const lang = language.toLowerCase();
  const tokens: Token[] = [];

  const pythonKeywords = new Set([
    "and",
    "as",
    "assert",
    "async",
    "await",
    "break",
    "class",
    "continue",
    "def",
    "del",
    "elif",
    "else",
    "except",
    "finally",
    "for",
    "from",
    "global",
    "if",
    "import",
    "in",
    "is",
    "lambda",
    "nonlocal",
    "not",
    "or",
    "pass",
    "raise",
    "return",
    "try",
    "while",
    "with",
    "yield",
    "True",
    "False",
    "None",
  ]);

  const jsKeywords = new Set([
    "break",
    "case",
    "catch",
    "class",
    "const",
    "continue",
    "debugger",
    "default",
    "delete",
    "do",
    "else",
    "export",
    "extends",
    "finally",
    "for",
    "function",
    "if",
    "import",
    "in",
    "instanceof",
    "new",
    "return",
    "super",
    "switch",
    "this",
    "throw",
    "try",
    "typeof",
    "var",
    "void",
    "while",
    "with",
    "yield",
    "let",
    "static",
    "enum",
    "await",
    "async",
    "true",
    "false",
    "null",
    "undefined",
    "type",
    "interface",
    "implements",
    "package",
    "public",
    "private",
    "protected",
  ]);

  const goKeywords = new Set([
    "break",
    "case",
    "chan",
    "const",
    "continue",
    "default",
    "defer",
    "else",
    "fallthrough",
    "for",
    "func",
    "go",
    "goto",
    "if",
    "import",
    "interface",
    "map",
    "package",
    "range",
    "return",
    "select",
    "struct",
    "switch",
    "type",
    "var",
    "true",
    "false",
    "nil",
    "iota",
  ]);

  const keywords =
    lang === "go" || lang === "golang"
      ? goKeywords
      : lang === "js" || lang === "javascript" || lang === "ts" || lang === "typescript"
        ? jsKeywords
        : pythonKeywords;

  const pythonBuiltins = new Set([
    "print",
    "len",
    "range",
    "int",
    "str",
    "float",
    "bool",
    "list",
    "dict",
    "set",
    "tuple",
    "sum",
    "min",
    "max",
    "enumerate",
    "zip",
    "map",
    "filter",
    "sorted",
    "reversed",
    "open",
    "isinstance",
    "issubclass",
    "hasattr",
    "getattr",
    "setattr",
    "any",
    "all",
    "abs",
    "round",
  ]);

  const jsBuiltins = new Set([
    "console",
    "log",
    "warn",
    "error",
    "info",
    "Math",
    "JSON",
    "Promise",
    "Array",
    "Object",
    "String",
    "Number",
    "Boolean",
    "Date",
    "RegExp",
    "Map",
    "Set",
    "fetch",
    "document",
    "window",
  ]);

  const goBuiltins = new Set([
    "append",
    "cap",
    "close",
    "complex",
    "copy",
    "delete",
    "imag",
    "len",
    "make",
    "new",
    "panic",
    "print",
    "println",
    "real",
    "recover",
    "fmt",
    "Println",
    "Printf",
    "Sprintf",
    "string",
    "int",
    "int64",
    "float64",
    "bool",
    "byte",
    "rune",
    "error",
  ]);

  const builtins =
    lang === "go" || lang === "golang"
      ? goBuiltins
      : lang === "js" || lang === "javascript" || lang === "ts" || lang === "typescript"
        ? jsBuiltins
        : pythonBuiltins;

  let i = 0;
  const len = code.length;

  while (i < len) {
    const char = code[i];

    // Python comment (#)
    if (
      char === "#" &&
      (lang === "python" || lang === "py" || lang === "bash" || lang === "shell")
    ) {
      let comment = "";
      while (i < len && code[i] !== "\n") {
        comment += code[i];
        i++;
      }
      tokens.push({ type: "comment", content: comment });
      continue;
    }

    // JS/Go single line comment (//)
    if (char === "/" && i + 1 < len && code[i + 1] === "/") {
      let comment = "";
      while (i < len && code[i] !== "\n") {
        comment += code[i];
        i++;
      }
      tokens.push({ type: "comment", content: comment });
      continue;
    }

    // Multi-line comment (/* ... */)
    if (char === "/" && i + 1 < len && code[i + 1] === "*") {
      let comment = "/*";
      i += 2;
      while (i < len && !(code[i] === "*" && i + 1 < len && code[i + 1] === "/")) {
        comment += code[i];
        i++;
      }
      if (i < len) {
        comment += "*/";
        i += 2;
      }
      tokens.push({ type: "comment", content: comment });
      continue;
    }

    // Python multiline string / docstring (""" or ''')
    if (
      (char === '"' || char === "'") &&
      i + 2 < len &&
      code[i + 1] === char &&
      code[i + 2] === char
    ) {
      const quote = char + char + char;
      let str = quote;
      i += 3;
      while (
        i < len &&
        !(code[i] === char && i + 2 < len && code[i + 1] === char && code[i + 2] === char)
      ) {
        str += code[i];
        i++;
      }
      if (i < len) {
        str += quote;
        i += 3;
      }
      tokens.push({ type: "string", content: str });
      continue;
    }

    // Single or Double quoted string
    if (char === '"' || char === "'" || char === "`") {
      const quote = char;
      let str = quote;
      i++;
      while (i < len) {
        if (code[i] === "\\") {
          str += code[i];
          i++;
          if (i < len) {
            str += code[i];
            i++;
          }
          continue;
        }
        if (code[i] === quote) {
          str += code[i];
          i++;
          break;
        }
        if (code[i] === "\n" && quote !== "`") {
          break; // Unclosed string on newline unless template literal
        }
        str += code[i];
        i++;
      }
      tokens.push({ type: "string", content: str });
      continue;
    }

    // Numbers (integers, floats, hex)
    if (/\d/.test(char)) {
      let num = "";
      while (i < len && /[\d.a-fA-FxX]/.test(code[i])) {
        num += code[i];
        i++;
      }
      tokens.push({ type: "number", content: num });
      continue;
    }

    // Identifiers and Keywords
    if (/[a-zA-Z_$]/.test(char)) {
      let ident = "";
      while (i < len && /[a-zA-Z0-9_$]/.test(code[i])) {
        ident += code[i];
        i++;
      }

      // Check if followed by opening paren '(' -> Function call / definition
      let peek = i;
      while (peek < len && (code[peek] === " " || code[peek] === "\t")) {
        peek++;
      }
      const isFunction = peek < len && code[peek] === "(";

      if (keywords.has(ident)) {
        tokens.push({ type: "keyword", content: ident });
      } else if (builtins.has(ident)) {
        tokens.push({ type: "type", content: ident });
      } else if (isFunction) {
        tokens.push({ type: "function", content: ident });
      } else {
        tokens.push({ type: "text", content: ident });
      }
      continue;
    }

    // Operators
    if (/[+\-*/%=<>!&|^~?:;]/.test(char)) {
      tokens.push({ type: "operator", content: char });
      i++;
      continue;
    }

    // Brackets and Punctuation
    if (/[()[\]{},.]/.test(char)) {
      tokens.push({ type: "punctuation", content: char });
      i++;
      continue;
    }

    // Whitespace / other characters
    tokens.push({ type: "text", content: char });
    i++;
  }

  return tokens;
}

export function InteractiveCodeEditor({
  value,
  onChange,
  language = "python",
  onSubmit,
  onReset,
  isSubmitting = false,
  readOnly = false,
  minHeight = "280px",
  maxHeight = "540px",
  placeholder = "Type your solution here...",
  showLineNumbers = true,
  fileName,
  className = "",
  id = "interactive-code-editor",
}: InteractiveCodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const [activeLine, setActiveLine] = useState(1);
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });

  const lineCount = useMemo(() => {
    return Math.max(1, value.split("\n").length);
  }, [value]);

  const fileExtension = useMemo(() => {
    if (fileName) return fileName;
    const l = language.toLowerCase();
    if (l === "py" || l === "python") return "solution.py";
    if (l === "go" || l === "golang") return "main.go";
    if (l === "js" || l === "javascript") return "solution.js";
    if (l === "ts" || l === "typescript") return "solution.ts";
    if (l === "sql") return "query.sql";
    return `solution.${language}`;
  }, [fileName, language]);

  // Sync scroll between textarea and pre syntax display
  const handleScroll = () => {
    if (textareaRef.current && preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  // Update cursor position and active line on selection change or typing
  const updateCursorInfo = useCallback(() => {
    if (!textareaRef.current) return;
    const pos = textareaRef.current.selectionStart;
    const textBefore = value.substring(0, pos);
    const lines = textBefore.split("\n");
    const currentLine = lines.length;
    const currentCol = (lines[lines.length - 1]?.length || 0) + 1;
    setActiveLine(currentLine);
    setCursorPos({ line: currentLine, col: currentCol });
  }, [value]);

  // Handle Tab, Auto-closing brackets, and Ctrl+Enter submit
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Enter or Cmd+Enter submits drill
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (onSubmit && !isSubmitting) {
        onSubmit();
      }
      return;
    }

    if (readOnly) return;

    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    // TAB KEY: Insert 2 spaces or unindent with Shift
    if (e.key === "Tab") {
      e.preventDefault();
      const indent = "  ";

      if (e.shiftKey) {
        // Shift+Tab: Unindent current line
        const before = value.substring(0, start);
        const lastNewLine = before.lastIndexOf("\n");
        const lineStart = lastNewLine === -1 ? 0 : lastNewLine + 1;

        if (value.substring(lineStart, lineStart + 2) === "  ") {
          const nextVal = value.substring(0, lineStart) + value.substring(lineStart + 2);
          onChange(nextVal);
          requestAnimationFrame(() => {
            textarea.selectionStart = Math.max(lineStart, start - 2);
            textarea.selectionEnd = Math.max(lineStart, end - 2);
            updateCursorInfo();
          });
        }
      } else {
        // Tab: Insert 2 spaces
        const nextVal = value.substring(0, start) + indent + value.substring(end);
        onChange(nextVal);
        requestAnimationFrame(() => {
          textarea.selectionStart = start + indent.length;
          textarea.selectionEnd = start + indent.length;
          updateCursorInfo();
        });
      }
      return;
    }

    // Auto-closing brackets and quotes
    const autoPairs: Record<string, string> = {
      "(": ")",
      "[": "]",
      "{": "}",
      '"': '"',
      "'": "'",
      "`": "`",
    };

    if (autoPairs[e.key] && start === end) {
      const closeChar = autoPairs[e.key];
      // Avoid duplicating closing quote if right before it
      if ((e.key === '"' || e.key === "'" || e.key === "`") && value[start] === e.key) {
        e.preventDefault();
        textarea.selectionStart = start + 1;
        textarea.selectionEnd = start + 1;
        updateCursorInfo();
        return;
      }

      e.preventDefault();
      const nextVal = value.substring(0, start) + e.key + closeChar + value.substring(end);
      onChange(nextVal);
      requestAnimationFrame(() => {
        textarea.selectionStart = start + 1;
        textarea.selectionEnd = start + 1;
        updateCursorInfo();
      });
      return;
    }

    // Backspace on empty auto-pair deletes both
    if (e.key === "Backspace" && start === end && start > 0) {
      const prevChar = value[start - 1];
      const nextChar = value[start];
      if (
        (prevChar === "(" && nextChar === ")") ||
        (prevChar === "[" && nextChar === "]") ||
        (prevChar === "{" && nextChar === "}") ||
        (prevChar === '"' && nextChar === '"') ||
        (prevChar === "'" && nextChar === "'") ||
        (prevChar === "`" && nextChar === "`")
      ) {
        e.preventDefault();
        const nextVal = value.substring(0, start - 1) + value.substring(start + 1);
        onChange(nextVal);
        requestAnimationFrame(() => {
          textarea.selectionStart = start - 1;
          textarea.selectionEnd = start - 1;
          updateCursorInfo();
        });
        return;
      }
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Code copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy code");
    }
  };

  const tokens = useMemo(() => {
    return tokenizeCode(value, language);
  }, [value, language]);

  return (
    <div
      className={`flex flex-col rounded-xl border border-border/80 bg-[#1e1e1e] shadow-md overflow-hidden text-white font-mono ${className}`}
      id={id}
    >
      {/* Editor Header Bar */}
      <div className="flex items-center justify-between border-b border-border/40 bg-[#161616] px-4 py-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded bg-[#252526] px-3 py-1 font-mono text-xs text-zinc-300 border border-zinc-700/50">
            <Code2 className="size-3.5 text-primary" />
            <span>{fileExtension}</span>
          </div>
          <Badge
            variant="outline"
            className="font-mono text-[10px] uppercase border-zinc-700 text-zinc-400 py-0.5 px-2 hidden sm:inline-flex"
          >
            {language}
          </Badge>
          <span className="text-[11px] text-zinc-400 font-mono hidden md:inline">
            Ln {cursorPos.line}, Col {cursorPos.col}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onReset && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-7 text-xs text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
              title="Reset code to starter template"
            >
              <RotateCcw className="size-3 mr-1" />
              Reset
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-7 text-xs text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
            title="Copy code to clipboard"
          >
            {copied ? (
              <>
                <Check className="size-3 mr-1 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-3 mr-1" />
                Copy
              </>
            )}
          </Button>

          {onSubmit && (
            <Button
              onClick={onSubmit}
              disabled={isSubmitting}
              size="sm"
              className="h-7 px-3 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold cursor-pointer gap-1.5 shadow-sm"
              title="Run drill tests (Ctrl+Enter)"
            >
              <Play className="size-3 fill-current" />
              {isSubmitting ? "Testing..." : "Run Tests (Ctrl+Enter)"}
            </Button>
          )}
        </div>
      </div>

      {/* Main Editor Body: Line Numbers + Code Layers */}
      <div
        className="relative flex-1 flex overflow-hidden bg-[#1e1e1e]"
        style={{ minHeight, maxHeight }}
      >
        {/* Line Numbers Gutter */}
        {showLineNumbers && (
          <div
            className="select-none bg-[#181818] border-r border-zinc-800/80 px-2.5 py-3 text-right font-mono text-xs text-zinc-400 shrink-0 space-y-0.5"
            aria-hidden="true"
          >
            {Array.from({ length: lineCount }, (_, idx) => {
              const lineNum = idx + 1;
              const isCurrent = lineNum === activeLine;
              return (
                <div
                  key={lineNum}
                  className={`leading-relaxed text-[12px] transition-colors ${
                    isCurrent ? "font-bold text-primary" : "text-zinc-400"
                  }`}
                >
                  {lineNum}
                </div>
              );
            })}
          </div>
        )}

        {/* Interactive Editing Surface */}
        <div className="relative flex-1 min-w-0 overflow-hidden">
          {/* Syntax Highlighted Render Layer */}
          <pre
            ref={preRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre font-mono text-[13px] leading-relaxed p-3 text-zinc-200 select-none"
            style={{
              fontFamily: "var(--font-mono, 'JetBrains Mono', 'Fira Code', monospace)",
            }}
          >
            {tokens.map((token, i) => {
              let colorClass = "text-zinc-200";
              if (token.type === "keyword") colorClass = "text-violet-400 font-semibold";
              else if (token.type === "string") colorClass = "text-emerald-300";
              else if (token.type === "number") colorClass = "text-amber-300";
              else if (token.type === "comment") colorClass = "text-zinc-500 italic";
              else if (token.type === "function") colorClass = "text-blue-300";
              else if (token.type === "type") colorClass = "text-cyan-300 font-medium";
              else if (token.type === "operator") colorClass = "text-rose-400";
              else if (token.type === "punctuation") colorClass = "text-zinc-400";

              return (
                <span key={i} className={colorClass}>
                  {token.content}
                </span>
              );
            })}
            {/* Trailing newline spacer so scroll height matches */}
            {value.endsWith("\n") && " "}
          </pre>

          {/* User Input Layer (Transparent Textarea Overlaid on Syntax Highlighting) */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              updateCursorInfo();
            }}
            onScroll={handleScroll}
            onClick={updateCursorInfo}
            onKeyUp={updateCursorInfo}
            onKeyDown={handleKeyDown}
            readOnly={readOnly}
            placeholder={placeholder}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className="absolute inset-0 m-0 w-full h-full resize-none bg-transparent p-3 font-mono text-[13px] leading-relaxed text-transparent caret-cyan-400 outline-hidden selection:bg-primary/30 selection:text-white"
            style={{
              fontFamily: "var(--font-mono, 'JetBrains Mono', 'Fira Code', monospace)",
              tabSize: 2,
            }}
            aria-label={`Interactive code editor for ${language}`}
          />
        </div>
      </div>

      {/* Editor Footer Status Bar */}
      <div className="flex items-center justify-between border-t border-border/40 bg-[#181818] px-4 py-1.5 text-[11px] text-zinc-400 font-mono">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
            In-Browser Sandbox
          </span>
          <span>UTF-8</span>
          <span>{lineCount} lines</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline">
            Press{" "}
            <kbd className="rounded bg-zinc-800 px-1 py-0.5 text-zinc-300 border border-zinc-700">
              Ctrl+Enter
            </kbd>{" "}
            to execute
          </span>
          <span>Spaces: 2</span>
        </div>
      </div>
    </div>
  );
}
