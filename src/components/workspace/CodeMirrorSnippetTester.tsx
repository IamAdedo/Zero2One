import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Code2,
  Copy,
  FolderOpen,
  Info,
  Layers,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Terminal,
  Trash2,
  XCircle,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CodeMirrorEditor } from "./CodeMirrorEditor";
import { toast } from "sonner";
import confetti from "canvas-confetti";

export interface DefinedTestCase {
  id: string;
  name: string;
  functionName: string;
  inputArgs: unknown[];
  inputRaw: string;
  expectedOutput: unknown;
  expectedRaw: string;
  customAssert?: string; // Optional custom JS assertion, e.g. "result === 5"
  isCustom?: boolean;
}

export interface TestCaseRunResult {
  testId: string;
  name: string;
  passed: boolean;
  actualOutput?: unknown;
  actualRaw?: string;
  errorMessage?: string;
  durationMs: number;
}

export interface SnippetPreset {
  id: string;
  title: string;
  language: "javascript" | "typescript" | "python";
  functionName: string;
  starterCode: string;
  solutionCode?: string;
  description: string;
  testCases: DefinedTestCase[];
}

const DEFAULT_PRESETS: SnippetPreset[] = [
  {
    id: "two-sum",
    title: "Two Sum",
    language: "javascript",
    functionName: "twoSum",
    description:
      "Given an array of integers and a target sum, return indices of the two numbers that add up to target.",
    starterCode: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
}
`,
    testCases: [
      {
        id: "ts-1",
        name: "Standard positive array",
        functionName: "twoSum",
        inputArgs: [[2, 7, 11, 15], 9],
        inputRaw: "[2, 7, 11, 15], 9",
        expectedOutput: [0, 1],
        expectedRaw: "[0, 1]",
      },
      {
        id: "ts-2",
        name: "Non-adjacent target match",
        functionName: "twoSum",
        inputArgs: [[3, 2, 4], 6],
        inputRaw: "[3, 2, 4], 6",
        expectedOutput: [1, 2],
        expectedRaw: "[1, 2]",
      },
      {
        id: "ts-3",
        name: "Identical elements target match",
        functionName: "twoSum",
        inputArgs: [[3, 3], 6],
        inputRaw: "[3, 3], 6",
        expectedOutput: [0, 1],
        expectedRaw: "[0, 1]",
      },
      {
        id: "ts-4",
        name: "Negative numbers handling",
        functionName: "twoSum",
        inputArgs: [[-1, -2, -3, -4, -5], -8],
        inputRaw: "[-1, -2, -3, -4, -5], -8",
        expectedOutput: [2, 4],
        expectedRaw: "[2, 4]",
      },
    ],
  },
  {
    id: "palindrome-check",
    title: "Palindrome Validator",
    language: "javascript",
    functionName: "isPalindrome",
    description:
      "Determine whether a string or number is a valid palindrome, ignoring casing and alphanumeric spacing.",
    starterCode: `/**
 * Validates if the string is a palindrome.
 * @param {string} str
 * @return {boolean}
 */
function isPalindrome(str) {
  const clean = String(str).toLowerCase().replace(/[^a-z0-9]/g, "");
  return clean === clean.split("").reverse().join("");
}
`,
    testCases: [
      {
        id: "pal-1",
        name: "Single word palindrome",
        functionName: "isPalindrome",
        inputArgs: ["racecar"],
        inputRaw: '"racecar"',
        expectedOutput: true,
        expectedRaw: "true",
      },
      {
        id: "pal-2",
        name: "Sentence with spaces & punctuation",
        functionName: "isPalindrome",
        inputArgs: ["A man, a plan, a canal: Panama"],
        inputRaw: '"A man, a plan, a canal: Panama"',
        expectedOutput: true,
        expectedRaw: "true",
      },
      {
        id: "pal-3",
        name: "Non-palindrome string",
        functionName: "isPalindrome",
        inputArgs: ["hello world"],
        inputRaw: '"hello world"',
        expectedOutput: false,
        expectedRaw: "false",
      },
    ],
  },
  {
    id: "array-chunking",
    title: "Array Chunking",
    language: "javascript",
    functionName: "chunkArray",
    description: "Split an array into smaller chunks of specified size.",
    starterCode: `/**
 * Splits array into sub-arrays of given length.
 * @param {any[]} arr
 * @param {number} size
 * @return {any[][]}
 */
function chunkArray(arr, size) {
  const chunked = [];
  let index = 0;
  while (index < arr.length) {
    chunked.push(arr.slice(index, index + size));
    index += size;
  }
  return chunked;
}
`,
    testCases: [
      {
        id: "chk-1",
        name: "Evenly divisible array",
        functionName: "chunkArray",
        inputArgs: [[1, 2, 3, 4], 2],
        inputRaw: "[1, 2, 3, 4], 2",
        expectedOutput: [
          [1, 2],
          [3, 4],
        ],
        expectedRaw: "[[1, 2], [3, 4]]",
      },
      {
        id: "chk-2",
        name: "Array with uneven remainder",
        functionName: "chunkArray",
        inputArgs: [[1, 2, 3, 4, 5], 2],
        inputRaw: "[1, 2, 3, 4, 5], 2",
        expectedOutput: [[1, 2], [3, 4], [5]],
        expectedRaw: "[[1, 2], [3, 4], [5]]",
      },
      {
        id: "chk-3",
        name: "Chunk size larger than array length",
        functionName: "chunkArray",
        inputArgs: [[1, 2, 3], 5],
        inputRaw: "[1, 2, 3], 5",
        expectedOutput: [[1, 2, 3]],
        expectedRaw: "[[1, 2, 3]]",
      },
    ],
  },
  {
    id: "fibonacci",
    title: "Fibonacci Number",
    language: "javascript",
    functionName: "fib",
    description: "Calculate the Nth Fibonacci number where F(0)=0 and F(1)=1.",
    starterCode: `/**
 * Computes the nth Fibonacci number.
 * @param {number} n
 * @return {number}
 */
function fib(n) {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  let prev2 = 0;
  let prev1 = 1;
  for (let i = 2; i <= n; i++) {
    const current = prev1 + prev2;
    prev2 = prev1;
    prev1 = current;
  }
  return prev1;
}
`,
    testCases: [
      {
        id: "fib-1",
        name: "Base case 0",
        functionName: "fib",
        inputArgs: [0],
        inputRaw: "0",
        expectedOutput: 0,
        expectedRaw: "0",
      },
      {
        id: "fib-2",
        name: "Base case 1",
        functionName: "fib",
        inputArgs: [1],
        inputRaw: "1",
        expectedOutput: 1,
        expectedRaw: "1",
      },
      {
        id: "fib-3",
        name: "Fibonacci of 6",
        functionName: "fib",
        inputArgs: [6],
        inputRaw: "6",
        expectedOutput: 8,
        expectedRaw: "8",
      },
      {
        id: "fib-4",
        name: "Fibonacci of 10",
        functionName: "fib",
        inputArgs: [10],
        inputRaw: "10",
        expectedOutput: 55,
        expectedRaw: "55",
      },
    ],
  },
];

// Deep equality comparator for test results
function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return a === b;
  if (typeof a !== "object") return false;

  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }

  if (Array.isArray(b)) return false;

  const keysA = Object.keys(a as Record<string, unknown>);
  const keysB = Object.keys(b as Record<string, unknown>);
  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])) {
      return false;
    }
  }

  return true;
}

export interface CodeMirrorSnippetTesterProps {
  initialCode?: string;
  initialLanguage?: "javascript" | "typescript" | "python";
  initialTestCases?: DefinedTestCase[];
  title?: string;
  description?: string;
  onCodeChange?: (code: string) => void;
  className?: string;
  height?: string;
}

export function CodeMirrorSnippetTester({
  initialCode,
  initialLanguage = "javascript",
  initialTestCases,
  title,
  description,
  onCodeChange,
  className = "",
  height = "380px",
}: CodeMirrorSnippetTesterProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(DEFAULT_PRESETS[0].id);
  const [language, setLanguage] = useState<"javascript" | "typescript" | "python">(initialLanguage);
  const [code, setCode] = useState<string>(initialCode || DEFAULT_PRESETS[0].starterCode);
  const [testCases, setTestCases] = useState<DefinedTestCase[]>(
    initialTestCases || DEFAULT_PRESETS[0].testCases,
  );
  const [results, setResults] = useState<TestCaseRunResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<"tests" | "logs">("tests");
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "passing" | "failing">("all");

  // New Custom Test Case Form State
  const [showAddTest, setShowAddTest] = useState(false);
  const [newTestName, setNewTestName] = useState("");
  const [newTestFunc, setNewTestFunc] = useState("twoSum");
  const [newTestInput, setNewTestInput] = useState("");
  const [newTestExpected, setNewTestExpected] = useState("");

  // Synchronize on preset change
  const handleSelectPreset = (presetId: string) => {
    const preset = DEFAULT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(preset.id);
    setLanguage(preset.language);
    setCode(preset.starterCode);
    setTestCases(preset.testCases);
    setResults([]);
    setConsoleLogs([]);
    setNewTestFunc(preset.functionName);
  };

  const handleCodeChange = (newVal: string) => {
    setCode(newVal);
    onCodeChange?.(newVal);
  };

  // Run snippet against defined test cases in the in-browser sandbox
  const handleRunTests = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    const logs: string[] = [];

    // Capture console output during evaluation
    const capturedConsole = {
      log: (...args: unknown[]) => {
        const line = args
          .map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a)))
          .join(" ");
        logs.push(line);
      },
      warn: (...args: unknown[]) => {
        const line = `[warn] ${args.map((a) => String(a)).join(" ")}`;
        logs.push(line);
      },
      error: (...args: unknown[]) => {
        const line = `[error] ${args.map((a) => String(a)).join(" ")}`;
        logs.push(line);
      },
    };

    const newResults: TestCaseRunResult[] = [];

    try {
      // Evaluate the user code in sandbox
      // Create a factory function with captured console
      const sandboxFactory = new Function(
        "console",
        `
        "use strict";
        ${code}
        return {
          ${testCases.map((tc) => `"${tc.functionName}": typeof ${tc.functionName} !== "undefined" ? ${tc.functionName} : undefined,`).join("\n")}
        };
      `,
      );

      const exportedFuncs = sandboxFactory(capturedConsole) as Record<
        string,
        ((...args: unknown[]) => unknown) | undefined
      >;

      for (const tc of testCases) {
        const startTime = performance.now();
        const fn = exportedFuncs[tc.functionName];

        if (!fn || typeof fn !== "function") {
          newResults.push({
            testId: tc.id,
            name: tc.name,
            passed: false,
            errorMessage: `Function "${tc.functionName}" is not defined or is not a callable function in the editor snippet.`,
            durationMs: Math.round(performance.now() - startTime),
          });
          continue;
        }

        try {
          // Parse input arguments if needed
          let argsToPass = tc.inputArgs;
          if ((!argsToPass || argsToPass.length === 0) && tc.inputRaw) {
            try {
              // Wrap in array to parse multiple comma-separated arguments
              const parsedArgs = new Function(`return [${tc.inputRaw}];`)();
              argsToPass = parsedArgs as unknown[];
            } catch {
              argsToPass = [tc.inputRaw];
            }
          }

          // Execute function
          const actualOutput = fn(...(argsToPass || []));
          const durationMs = Math.max(1, Math.round(performance.now() - startTime));

          let expectedValue = tc.expectedOutput;
          if (expectedValue === undefined && tc.expectedRaw) {
            try {
              expectedValue = new Function(`return (${tc.expectedRaw});`)();
            } catch {
              expectedValue = tc.expectedRaw;
            }
          }

          // Evaluate equality
          const isMatch = deepEqual(actualOutput, expectedValue);

          newResults.push({
            testId: tc.id,
            name: tc.name,
            passed: isMatch,
            actualOutput,
            actualRaw:
              typeof actualOutput === "object"
                ? JSON.stringify(actualOutput)
                : String(actualOutput),
            durationMs,
            errorMessage: isMatch
              ? undefined
              : `Expected ${tc.expectedRaw}, but received ${typeof actualOutput === "object" ? JSON.stringify(actualOutput) : String(actualOutput)}`,
          });
        } catch (err) {
          newResults.push({
            testId: tc.id,
            name: tc.name,
            passed: false,
            errorMessage: (err as Error).message || "Runtime exception occurred.",
            durationMs: Math.round(performance.now() - startTime),
          });
        }
      }
    } catch (topLevelError) {
      // Syntax or compilation error in code
      logs.push(`Compilation error: ${(topLevelError as Error).message}`);
      testCases.forEach((tc) => {
        newResults.push({
          testId: tc.id,
          name: tc.name,
          passed: false,
          errorMessage: `Syntax/Compilation Error: ${(topLevelError as Error).message}`,
          durationMs: 0,
        });
      });
    }

    setResults(newResults);
    setConsoleLogs(logs);
    setIsRunning(false);

    // Feedback
    const passedCount = newResults.filter((r) => r.passed).length;
    const totalCount = newResults.length;

    if (totalCount > 0 && passedCount === totalCount) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
      });
      toast.success("All test cases passed! ✨", {
        description: `Verified ${totalCount}/${totalCount} assertions cleanly against your CodeMirror snippet.`,
      });
    } else if (passedCount > 0) {
      toast.info(`${passedCount}/${totalCount} test cases passed`, {
        description: "Review failing assertions and refine your algorithm.",
      });
    } else {
      toast.error("All test cases failed", {
        description: "Check the syntax and error messages in the test results panel.",
      });
    }
  }, [code, isRunning, testCases]);

  // Keyboard shortcut: Cmd/Ctrl + Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        void handleRunTests();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleRunTests]);

  // Handle adding custom test case
  const handleAddTestCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestName.trim() || !newTestInput.trim() || !newTestExpected.trim()) {
      toast.error("Please fill in all test case fields.");
      return;
    }

    let parsedExpected: unknown;
    try {
      parsedExpected = new Function(`return (${newTestExpected});`)();
    } catch {
      parsedExpected = newTestExpected;
    }

    let parsedArgs: unknown[] = [];
    try {
      parsedArgs = new Function(`return [${newTestInput}];`)() as unknown[];
    } catch {
      parsedArgs = [newTestInput];
    }

    const newCase: DefinedTestCase = {
      id: `custom-${Date.now()}`,
      name: newTestName.trim(),
      functionName: newTestFunc.trim() || "solution",
      inputArgs: parsedArgs,
      inputRaw: newTestInput.trim(),
      expectedOutput: parsedExpected,
      expectedRaw: newTestExpected.trim(),
      isCustom: true,
    };

    setTestCases((prev) => [...prev, newCase]);
    setNewTestName("");
    setNewTestInput("");
    setNewTestExpected("");
    setShowAddTest(false);
    toast.success("Test case added successfully!");
  };

  const handleDeleteTestCase = (id: string) => {
    setTestCases((prev) => prev.filter((t) => t.id !== id));
    setResults((prev) => prev.filter((r) => r.testId !== id));
    toast.info("Test case removed.");
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    toast.success("Code copied to clipboard!");
  };

  const handleResetCode = () => {
    const preset = DEFAULT_PRESETS.find((p) => p.id === selectedPresetId);
    if (preset) {
      setCode(preset.starterCode);
      setTestCases(preset.testCases);
      setResults([]);
      toast.info("Editor reset to starter code.");
    }
  };

  // Stats
  const totalTests = testCases.length;
  const passedTests = results.filter((r) => r.passed).length;
  const hasRun = results.length > 0;
  const passPercent = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;

  const filteredResults = useMemo(() => {
    if (statusFilter === "passing") return results.filter((r) => r.passed);
    if (statusFilter === "failing") return results.filter((r) => !r.passed);
    return results;
  }, [results, statusFilter]);

  return (
    <div
      className={`rounded-xl border border-border/80 bg-card/60 shadow-xl backdrop-blur-sm overflow-hidden flex flex-col ${className}`}
    >
      {/* Top Header & Preset Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-muted/30 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20">
            <Code2 className="size-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-sm font-semibold text-foreground">
                {title || "CodeMirror In-Browser Snippet Tester"}
              </h2>
              <Badge
                variant="outline"
                className="font-mono text-[10px] bg-primary/5 text-primary border-primary/20"
              >
                CodeMirror 6
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {description ||
                "Write interactive code and verify execution against defined test cases in real-time."}
            </p>
          </div>
        </div>

        {/* Preset Selector */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-background/80 px-2.5 py-1 text-xs font-mono">
            <FolderOpen className="size-3.5 text-muted-foreground" />
            <select
              value={selectedPresetId}
              onChange={(e) => handleSelectPreset(e.target.value)}
              className="bg-transparent text-xs text-foreground focus:outline-none cursor-pointer"
              title="Select a snippet preset"
            >
              {DEFAULT_PRESETS.map((p) => (
                <option key={p.id} value={p.id} className="bg-popover text-popover-foreground">
                  Preset: {p.title}
                </option>
              ))}
            </select>
          </div>

          <Button
            size="sm"
            onClick={() => void handleRunTests()}
            disabled={isRunning}
            className="h-8 gap-1.5 bg-primary font-mono text-xs font-semibold text-primary-foreground hover:bg-primary/90 shadow-sm cursor-pointer"
          >
            {isRunning ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Executing...
              </>
            ) : (
              <>
                <Play className="size-3.5 fill-current" />
                Run Suite (⌘+Enter)
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Dual-Pane Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-[420px]">
        {/* LEFT / TOP: CodeMirror Code Editor (7 cols on lg) */}
        <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-border/60 bg-[#1e1e1e]">
          {/* Editor Action Bar */}
          <div className="flex items-center justify-between border-b border-zinc-800 bg-[#18181b] px-3.5 py-1.5 text-xs">
            <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-400">
              <span className="flex items-center gap-1 text-zinc-200">
                <span className="size-2 rounded-full bg-emerald-400" />
                solution.js
              </span>
              <span>·</span>
              <span className="text-zinc-500">{code.split("\n").length} lines</span>
              <span>·</span>
              <span className="text-zinc-500">{code.length} chars</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyCode}
                className="h-6 px-2 text-[11px] text-zinc-400 hover:text-zinc-200 font-mono"
                title="Copy snippet"
              >
                <Copy className="size-3 mr-1" />
                Copy
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetCode}
                className="h-6 px-2 text-[11px] text-zinc-400 hover:text-zinc-200 font-mono"
                title="Reset snippet to preset"
              >
                <RotateCcw className="size-3 mr-1" />
                Reset
              </Button>
            </div>
          </div>

          {/* Interactive CodeMirror Editor Container */}
          <div className="flex-1 overflow-hidden">
            <CodeMirrorEditor
              value={code}
              onChange={handleCodeChange}
              language={language}
              height={height}
              minHeight="320px"
              onRun={() => void handleRunTests()}
              placeholder="// Write your snippet logic here..."
            />
          </div>

          {/* Editor Footer Status */}
          <div className="flex items-center justify-between border-t border-zinc-800/80 bg-[#161618] px-3.5 py-1.5 font-mono text-[11px] text-zinc-500">
            <span className="flex items-center gap-1">
              <Zap className="size-3 text-amber-400" />
              Lightweight In-Browser Runtime
            </span>
            <span>Shortcut: ⌘+Enter to run test cases</span>
          </div>
        </div>

        {/* RIGHT / BOTTOM: Defined Test Cases & Test Runner Console (5 cols on lg) */}
        <div className="lg:col-span-5 flex flex-col bg-background/95">
          {/* Header with Test Results Summary & Console Tabs */}
          <div className="flex items-center justify-between border-b border-border/60 bg-muted/20 px-3.5 py-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("tests")}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs transition cursor-pointer ${
                  activeTab === "tests"
                    ? "bg-primary/10 text-primary font-semibold border border-primary/20"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Award className="size-3.5" />
                Defined Tests ({testCases.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("logs")}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs transition cursor-pointer ${
                  activeTab === "logs"
                    ? "bg-primary/10 text-primary font-semibold border border-primary/20"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Terminal className="size-3.5" />
                Console Logs
                {consoleLogs.length > 0 && (
                  <span className="ml-1 size-1.5 rounded-full bg-cyan-400" />
                )}
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAddTest(!showAddTest)}
              className="h-7 px-2 font-mono text-xs gap-1 border-dashed"
            >
              <Plus className="size-3" />
              Add Test
            </Button>
          </div>

          {/* Sub-Header: Execution Metric Badge */}
          {hasRun && (
            <div
              className={`flex items-center justify-between border-b px-3.5 py-2 font-mono text-xs ${
                passPercent === 100
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border-border/60 bg-muted/30 text-muted-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                {passPercent === 100 ? (
                  <CheckCircle2 className="size-4 text-emerald-400" />
                ) : (
                  <XCircle className="size-4 text-rose-400" />
                )}
                <span className="font-semibold">
                  {passedTests}/{totalTests} Tests Passing ({passPercent}%)
                </span>
              </div>

              {/* Status Filter Buttons */}
              <div className="flex items-center gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className={`px-1.5 py-0.5 rounded cursor-pointer ${statusFilter === "all" ? "bg-muted text-foreground font-semibold" : "hover:text-foreground"}`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("passing")}
                  className={`px-1.5 py-0.5 rounded cursor-pointer text-emerald-400 ${statusFilter === "passing" ? "bg-emerald-500/20 font-semibold" : "hover:text-emerald-300"}`}
                >
                  Passing
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("failing")}
                  className={`px-1.5 py-0.5 rounded cursor-pointer text-rose-400 ${statusFilter === "failing" ? "bg-rose-500/20 font-semibold" : "hover:text-rose-300"}`}
                >
                  Failing
                </button>
              </div>
            </div>
          )}

          {/* Add Custom Test Case Form (Collapsible) */}
          {showAddTest && (
            <form
              onSubmit={handleAddTestCase}
              className="border-b border-border/60 bg-card p-3 space-y-2.5 text-xs font-mono"
            >
              <div className="flex items-center justify-between font-semibold text-foreground">
                <span>Define New Test Case</span>
                <button
                  type="button"
                  onClick={() => setShowAddTest(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-muted-foreground">Test Name</label>
                  <Input
                    placeholder="e.g. Edge case zero"
                    value={newTestName}
                    onChange={(e) => setNewTestName(e.target.value)}
                    className="h-7 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-muted-foreground">Target Function</label>
                  <Input
                    placeholder="e.g. twoSum"
                    value={newTestFunc}
                    onChange={(e) => setNewTestFunc(e.target.value)}
                    className="h-7 text-xs font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground">
                  Input Arguments (comma separated)
                </label>
                <Input
                  placeholder="e.g. [1, 5, 9], 10"
                  value={newTestInput}
                  onChange={(e) => setNewTestInput(e.target.value)}
                  className="h-7 text-xs font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground">Expected Output</label>
                <Input
                  placeholder="e.g. [0, 2] or true"
                  value={newTestExpected}
                  onChange={(e) => setNewTestExpected(e.target.value)}
                  className="h-7 text-xs font-mono"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddTest(false)}
                  className="h-7 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="h-7 text-xs bg-primary text-primary-foreground"
                >
                  Save Test Case
                </Button>
              </div>
            </form>
          )}

          {/* Tab Content Area */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 max-h-[460px]">
            {activeTab === "tests" ? (
              filteredResults.length > 0 ? (
                filteredResults.map((res, idx) => {
                  const tc = testCases.find((t) => t.id === res.testId);
                  return (
                    <div
                      key={res.testId || idx}
                      className={`group rounded-lg border p-3 font-mono text-xs transition ${
                        res.passed
                          ? "border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50"
                          : "border-rose-500/30 bg-rose-500/5 hover:border-rose-500/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {res.passed ? (
                            <CheckCircle2 className="size-4 shrink-0 text-emerald-400" />
                          ) : (
                            <XCircle className="size-4 shrink-0 text-rose-400" />
                          )}
                          <span className="font-semibold text-foreground">{res.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-muted-foreground">
                            {res.durationMs}ms
                          </span>
                          {tc?.isCustom && (
                            <button
                              type="button"
                              onClick={() => handleDeleteTestCase(tc.id)}
                              className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-rose-400 transition"
                              title="Delete custom test case"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Arguments & Expected vs Actual */}
                      <div className="mt-2 space-y-1 rounded bg-black/30 p-2 text-[11px]">
                        {tc && (
                          <div className="text-zinc-400">
                            <span className="text-zinc-500">Input:</span>{" "}
                            <span className="text-zinc-300">{tc.inputRaw}</span>
                          </div>
                        )}
                        {tc && (
                          <div className="text-zinc-400">
                            <span className="text-zinc-500">Expected:</span>{" "}
                            <span className="text-emerald-400 font-semibold">{tc.expectedRaw}</span>
                          </div>
                        )}
                        <div>
                          <span className="text-zinc-500">Actual:</span>{" "}
                          <span
                            className={
                              res.passed
                                ? "text-emerald-400 font-semibold"
                                : "text-rose-400 font-semibold"
                            }
                          >
                            {res.actualRaw !== undefined ? res.actualRaw : "undefined"}
                          </span>
                        </div>
                        {res.errorMessage && (
                          <div className="text-rose-400 border-t border-rose-500/20 pt-1 mt-1 text-[10px]">
                            {res.errorMessage}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                // Initial State before running or if no tests match filter
                testCases.map((tc, idx) => (
                  <div
                    key={tc.id || idx}
                    className="group rounded-lg border border-border/70 bg-card/60 p-3 font-mono text-xs hover:border-primary/40 transition"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="size-2 rounded-full bg-zinc-600" />
                        <span className="font-semibold text-foreground">{tc.name}</span>
                      </div>
                      {tc.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteTestCase(tc.id)}
                          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-rose-400 transition"
                          title="Delete custom test case"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      )}
                    </div>

                    <div className="mt-2 space-y-0.5 rounded bg-muted/40 p-2 text-[11px] text-muted-foreground">
                      <div>
                        <span className="text-zinc-500">Call:</span> {tc.functionName}({tc.inputRaw}
                        )
                      </div>
                      <div>
                        <span className="text-zinc-500">Expected:</span>{" "}
                        <span className="text-primary font-semibold">{tc.expectedRaw}</span>
                      </div>
                    </div>
                  </div>
                ))
              )
            ) : (
              // Console Logs Tab
              <div className="h-full flex flex-col font-mono text-xs">
                {consoleLogs.length > 0 ? (
                  <div className="space-y-1.5 rounded-lg bg-black/60 p-3 border border-border/40">
                    {consoleLogs.map((log, idx) => (
                      <div key={idx} className="text-zinc-300 leading-relaxed text-[11px]">
                        <span className="text-primary mr-1.5">›</span>
                        {log}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
                    <Terminal className="size-6 mb-2 opacity-50" />
                    <p className="text-xs">No console logs output yet.</p>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Use <code className="text-primary">console.log(...)</code> in your snippet to
                      inspect values.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
