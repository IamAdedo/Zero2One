import React, { useMemo } from "react";
import CodeMirror, { Extension } from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";

export interface CodeMirrorEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: "javascript" | "typescript" | "python" | "go" | string;
  height?: string;
  minHeight?: string;
  maxHeight?: string;
  readOnly?: boolean;
  placeholder?: string;
  className?: string;
  onRun?: () => void;
  autoFocus?: boolean;
}

export function CodeMirrorEditor({
  value,
  onChange,
  language = "javascript",
  height = "100%",
  minHeight = "200px",
  maxHeight,
  readOnly = false,
  placeholder,
  className = "",
  onRun,
  autoFocus = false,
}: CodeMirrorEditorProps) {
  const extensions = useMemo(() => {
    const list: Extension[] = [];

    // Language syntax extension
    const lang = language.toLowerCase();
    if (lang === "python") {
      list.push(python());
    } else if (lang === "typescript" || lang === "ts") {
      list.push(javascript({ typescript: true }));
    } else if (lang === "jsx") {
      list.push(javascript({ jsx: true }));
    } else if (lang === "tsx") {
      list.push(javascript({ jsx: true, typescript: true }));
    } else {
      // Default to JavaScript
      list.push(javascript());
    }

    return list;
  }, [language]);

  return (
    <div
      className={`relative overflow-hidden font-mono text-sm leading-relaxed ${className}`}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
          e.preventDefault();
          onRun?.();
        }
      }}
    >
      <CodeMirror
        value={value}
        height={height}
        minHeight={minHeight}
        maxHeight={maxHeight}
        theme={oneDark}
        extensions={extensions}
        onChange={onChange}
        readOnly={readOnly}
        placeholder={placeholder}
        autoFocus={autoFocus}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightSpecialChars: true,
          history: true,
          foldGutter: true,
          drawSelection: true,
          dropCursor: true,
          allowMultipleSelections: true,
          indentOnInput: true,
          syntaxHighlighting: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: true,
          rectangularSelection: true,
          crosshairCursor: false,
          highlightActiveLine: true,
          highlightSelectionMatches: true,
          closeBracketsKeymap: true,
          defaultKeymap: true,
          searchKeymap: true,
          historyKeymap: true,
          foldKeymap: true,
          completionKeymap: true,
          lintKeymap: true,
        }}
        className="cm-zero2one-theme h-full overflow-auto rounded-none border-0 text-[13px]"
      />
    </div>
  );
}
