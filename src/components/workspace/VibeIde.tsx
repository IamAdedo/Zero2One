import { useMemo, useState } from "react";
import { Loader2, RefreshCw, Send, Sparkles } from "lucide-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Markdown } from "@/components/Markdown";
import { WorkspaceBar } from "@/components/workspace/StandardIde";
import { useProfile } from "@/lib/progress";
import { evaluateVibe } from "@/lib/vibe-eval";
import type { Module, VibeSpec } from "@/data/curriculum";

const CONTEXT_WINDOW = 8000;

export function VibeIde({
  module,
  spec,
  trackSlug,
}: {
  module: Module;
  spec: VibeSpec;
  trackSlug: string;
}) {
  const { profile } = useProfile();
  const [prompt, setPrompt] = useState(spec.targetPrompt);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<Awaited<ReturnType<typeof evaluateVibe>> | null>(
    null,
  );

  const tokens = useMemo(
    () => Math.round((spec.prd.length + spec.systemRules.length + prompt.length) / 4),
    [prompt, spec],
  );

  async function submit() {
    setSubmitting(true);
    setEvalResult(null);
    const result = await evaluateVibe({
      moduleId: module.id,
      promptText: prompt,
      cursorRulesText: spec.systemRules,
      generatedCodeMap: preview ? { "preview.html": preview } : undefined,
      evalCriteria: {
        maxPromptTokens: CONTEXT_WINDOW,
        requiredKeywords: spec.evalCriteria,
        forbiddenPatterns: [],
        requiredFiles: spec.expectedFiles,
        rubricPrompt: `${spec.prd}\n\n${spec.systemRules}\n\n${prompt}`,
      },
    });
    setEvalResult(result);
    setPreview(buildPreviewDoc(prompt));
    setSubmitting(false);
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <WorkspaceBar
        trackSlug={trackSlug}
        title={module.title}
        subtitle="Vibe coding playground"
        runner="WebContainer preview"
        xp={profile.xpTotal}
        streak={profile.currentStreak}
      />
      <ResizablePanelGroup orientation="horizontal" className="flex-1">
        <ResizablePanel defaultSize="30%" minSize="18%">
          <div className="h-full space-y-6 overflow-y-auto p-6">
            <Markdown source={spec.prd} />
            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                System rules
              </h3>
              <pre className="overflow-x-auto rounded-md border border-border bg-muted/40 p-3 font-mono text-xs whitespace-pre-wrap text-muted-foreground">
                {spec.systemRules}
              </pre>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Acceptance criteria
              </h3>
              <ul className="space-y-2 text-sm">
                {spec.evalCriteria.map((c, i) => {
                  const check = evalResult?.checks.find((ch) =>
                    ch.ruleName.toLowerCase().includes(c.toLowerCase().slice(0, 8)),
                  );
                  return (
                    <li key={c} className="flex items-start gap-2">
                      <span
                        className={
                          check
                            ? check.passed
                              ? "text-primary"
                              : "text-destructive"
                            : "text-muted-foreground"
                        }
                      >
                        {check ? (check.passed ? "✓" : "✗") : "•"}
                      </span>
                      <span className="text-muted-foreground">{c}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Expected output files
              </h3>
              {spec.expectedFiles.map((f) => (
                <Badge key={f} variant="outline" className="mr-2 font-mono">
                  {f}
                </Badge>
              ))}
            </div>
            {evalResult && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Evaluation
                </h3>
                <div className="flex items-center gap-2">
                  <Badge variant={evalResult.passed ? "default" : "destructive"}>
                    {evalResult.passed ? "PASS" : "FAIL"}
                  </Badge>
                  <Badge variant="secondary" className="font-mono">
                    {evalResult.score}/100
                  </Badge>
                  <Badge variant="outline" className="font-mono">
                    {evalResult.tokenCount} tokens
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{evalResult.llmFeedback}</p>
              </div>
            )}
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="35%" minSize="22%">
          <div className="flex h-full flex-col p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs text-muted-foreground">prompt studio</span>
              <Badge variant="secondary" className="font-mono">
                {tokens} / {CONTEXT_WINDOW} tokens
              </Badge>
            </div>
            <Progress value={(tokens / CONTEXT_WINDOW) * 100} className="mb-4" />
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-0 flex-1 resize-none font-mono text-xs"
              placeholder="Instruct the agent…"
            />
            <Button className="mt-3" onClick={submit} disabled={submitting}>
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              Dispatch to agent
            </Button>
            <p className="mt-2 text-xs text-muted-foreground">
              <Sparkles className="mr-1 inline size-3 text-accent" />
              Graded by static checks, prompt constraints, and LLM-as-a-Judge.
            </p>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="35%" minSize="20%">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <span className="font-mono text-xs text-muted-foreground">live preview</span>
              <Button size="sm" variant="ghost" onClick={() => setPreview(buildPreviewDoc(prompt))}>
                <RefreshCw className="size-3.5" />
              </Button>
            </div>
            {preview ? (
              <iframe
                title="Generated preview"
                srcDoc={preview}
                className="min-h-0 flex-1 bg-white"
                sandbox="allow-scripts"
              />
            ) : (
              <div className="flex flex-1 items-center justify-center p-6 text-center text-xs text-muted-foreground">
                Dispatch a prompt to boot the hot-reloading preview container.
              </div>
            )}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function buildPreviewDoc(prompt: string) {
  const escaped = prompt.replace(/</g, "&lt;");
  return `<!doctype html><html><head><script src="https://cdn.tailwindcss.com"></script></head>
<body class="bg-slate-50 p-8 font-sans">
  <div class="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
    <p class="text-xs uppercase tracking-widest text-emerald-600">Agent output</p>
    <h1 class="mt-2 text-xl font-semibold text-slate-900">Generated component preview</h1>
    <p class="mt-3 text-sm text-slate-600">Rendered from your instruction:</p>
    <pre class="mt-3 whitespace-pre-wrap rounded-lg bg-slate-900 p-3 text-xs text-slate-100">${escaped}</pre>
  </div>
</body></html>`;
}
