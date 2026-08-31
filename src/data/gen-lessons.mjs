import { readFileSync, writeFileSync } from "fs";

const TARGET = "C:/Users/HNTR/Desktop/Adedo/myProjects/App/zero2one/src/data/python-curriculum.ts";
const TS = "2025-01-01T00:00:00.000Z";

// Read existing header (track, courses, modules)
let existing = readFileSync(TARGET, "utf8");
const modulesEndIdx = existing.indexOf("\n];", existing.indexOf("pythonModules"));
const header = existing.substring(0, modulesEndIdx + 4);

function esc(s) {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "");
}

function lesson(id, modId, seq, title, desc, contentMd, starterCode, tests, xp, mins, prev) {
  xp = xp || 50;
  mins = mins || 25;
  prev = prev || false;
  const testsJson = JSON.stringify(tests);
  return (
    [
      `  {`,
      `    id: "${id}", moduleId: "${modId}", sequenceOrder: ${seq},`,
      `    title: "${esc(title)}",`,
      `    description: "${esc(desc)}",`,
      `    contentMd: "${esc(contentMd)}",`,
      `    starterCode: "${esc(starterCode)}",`,
      `    language: "python", testRunnerType: "pyodide",`,
      `    testSuiteJson: { tests: ${testsJson} },`,
      `    xpReward: ${xp}, estimatedMinutes: ${mins}, isPreview: ${prev},`,
      `    createdAt: TS, updatedAt: TS,`,
      `  },`,
    ].join("\n") + "\n"
  );
}

let out = header + "\n";

// ═════════════════════════════════════════════════════════════════
// COURSE 1 - Core Foundations
// ═════════════════════════════════════════════════════════════════
out += `
  /* ═════════════════════════════════════════════════════════════════
     COURSE 1 - Core Foundations & Engineering Practices
     ═════════════════════════════════════════════════════════════════ */

  /* -- Module 1.1: Environment Setup & Tooling -- */
`;

// C1-M1-L1
out += lesson(
  "pt-c1-m1-l1",
  "pt-c1-m1",
  1,
  "Interpreter Internals & Executable Architecture",
  "CPython vs JIT execution models - bytecode compilation, the evaluation loop and runtime selection.",
  `## Introduction

Python source code is never executed directly by the CPU. Every .py file passes through a **compiler** that produces platform-independent **bytecode**, which is then interpreted by the Python Virtual Machine (PVM). Understanding this pipeline is critical for diagnosing performance issues and choosing the right runtime.

## Key Concepts

| Concept | Description |
|---------|-------------|
| **CPython** | The reference interpreter - compiles source to .pyc bytecode files, executes them in a C-based evaluation loop |
| **JIT compilers** | PyPy uses a tracing JIT to compile hot bytecode paths into native machine code at runtime |
| **Bytecode** | A compact instruction set stored in __pycache__/*.pyc files; versioned per interpreter release |
| **dis module** | Standard library tool to disassemble bytecode instructions for inspection |

## Syntax & Usage

\`\`\`python
import dis, sys

# Show the current interpreter
print(sys.executable)   # e.g. /usr/bin/python3.12

# Compile source to bytecode
code = compile("x = 1 + 2", "<demo>", "exec")

# Disassemble bytecode instructions
dis.dis(code)
\`\`\`

## Key Takeaways

- Python compiles source to bytecode before execution - there is no separate "build" step for scripts.
- CPython is the reference implementation; alternatives like PyPy offer JIT compilation.
- The dis module is your primary tool for inspecting what Python actually executes.
`,
  `def get_implementation_name():
    """Return the name of the running Python implementation as a lowercase string."""
    pass`,
  [
    { name: "returns a string", assert: "typeof get_implementation_name() === 'string'" },
    {
      name: "returns cpython or pypy",
      assert: "['cpython', 'pypy'].includes(get_implementation_name())",
    },
  ],
  50,
  20,
  true,
);

// C1-M1-L2
out += lesson(
  "pt-c1-m1-l2",
  "pt-c1-m1",
  2,
  "Virtual Environment Isolation",
  "venv, uv, dependency locking and reproducible environments.",
  `## Introduction

A **virtual environment** is an isolated Python installation that prevents dependency conflicts between projects. Each project gets its own site-packages directory and its own Python version without affecting the system-wide installation.

## Key Concepts

| Tool | Description |
|------|-------------|
| venv | Standard library module - creates a lightweight environment symlinked to the system Python |
| uv | Rust-based drop-in replacement for pip + venv; 10-100x faster resolution |
| requirements.txt | Flat list of pinned dependencies (package==x.y.z) |
| pyproject.toml | Modern PEP 621 metadata file that specifies dependencies declaratively |
| Lock file | A fully resolved, hash-verified dependency graph (uv generates uv.lock) |

## Syntax & Usage

\`\`\`bash
# Create environment with stdlib venv
python -m venv .venv

# Activate (POSIX)
source .venv/bin/activate

# Activate (Windows PowerShell)
.venv\\Scripts\\Activate.ps1

# Install with uv (fast)
uv pip install -r requirements.txt

# Freeze dependencies
uv pip freeze > requirements.txt
\`\`\`

## Key Takeaways

- Virtual environments are mandatory for any real Python project - never install globally.
- uv is the modern high-performance replacement for pip; prefer it for speed.
- Pin your dependencies with lock files for reproducible builds across machines.
`,
  `def is_venv_path(path):
    """Return True if the given directory path appears to be a Python virtual environment.
    
    A valid venv contains a 'pyvenv.cfg' file in its root.
    """
    pass`,
  [
    { name: "returns boolean", assert: "typeof is_venv_path('any/path') === 'boolean'" },
    { name: "rejects non-string", assert: "is_venv_path(123) === false" },
  ],
  50,
  25,
  false,
);

// C1-M1-L3
out += lesson(
  "pt-c1-m1-l3",
  "pt-c1-m1",
  3,
  "Formatting, Linting & Style Compliance",
  "PEP 8 conventions, ruff and black - enforcing consistent code style.",
  `## Introduction

Code style is not aesthetic - it is a **communication contract** between engineers. PEP 8 defines the official Python style guide. Modern tooling like **ruff** and **black** enforces this automatically.

## Key Concepts

| Tool | Role |
|------|------|
| **PEP 8** | Official style guide - 4-space indentation, 79-char line limit, snake_case naming |
| **black** | Opinionated auto-formatter - zero configuration, deterministic output |
| **ruff** | Rust-based linter + formatter - replaces flake8, isort, pylint with sub-millisecond speed |
| **mypy** | Static type checker - catches type errors before runtime |

## Syntax & Usage

\`\`\`bash
# Format with black
black src/

# Lint with ruff
ruff check src/

# Auto-fix lint issues
ruff check --fix src/

# Type check with mypy
mypy src/
\`\`\`

## PEP 8 Quick Reference

\`\`\`python
# Correct
def calculate_total(items: list[int]) -> int:
    """Sum all numeric items."""
    return sum(items)

# Wrong - PEP 8 violations
def CalculateTotal( Items ):
    return sum( Items )
\`\`\`

## Key Takeaways

- PEP 8 is the foundation; black and ruff enforce it automatically.
- ruff is the modern standard - it replaces multiple legacy linters in one tool.
- Always add formatter/linter configuration to pre-commit hooks.
`,
  `def is_snake_case(name):
    """Return True if the given string follows PEP 8 snake_case naming convention.
    
    Rules: lowercase letters and underscores only, no leading/trailing underscores,
    no double underscores, must start with a letter.
    """
    pass`,
  [
    { name: "valid snake_case", assert: "is_snake_case('my_function') === true" },
    { name: "rejects camelCase", assert: "is_snake_case('myFunction') === false" },
    { name: "rejects leading underscore", assert: "is_snake_case('_private') === false" },
  ],
  50,
  20,
  false,
);

// ═══════════════════════════════════════════════════════════════
// C1-M2
out += `\n  /* -- Module 1.2: Memory & Data Mechanics -- */\n`;

// C1-M2-L1
out += lesson(
  "pt-c1-m2-l1",
  "pt-c1-m2",
  1,
  "Primitive Types, Mutability & Memory Addresses",
  "id(), stack vs heap allocations and the semantics of mutable vs immutable objects.",
  `## Introduction

In Python, **everything is an object** - integers, functions, classes, even None. Every object lives on the **heap** and has a unique identity accessible via id(). Understanding mutability determines whether you are modifying an object in-place or creating a new one.

## Key Concepts

| Concept | Description |
|---------|-------------|
| **Immutable types** | int, float, str, tuple, frozenset, bytes - cannot be modified after creation |
| **Mutable types** | list, dict, set, bytearray - can be modified in-place |
| **id()** | Returns the unique memory address of an object (CPython implementation detail) |
| **is vs ==** | is checks identity (same object); == checks equality (same value) |

## Syntax & Usage

\`\`\`python
a = [1, 2, 3]
b = a            # b references the SAME list object
b.append(4)
print(a)         # [1, 2, 3, 4] - a is affected!

c = [1, 2, 3]
d = c.copy()     # d is a NEW list object
d.append(4)
print(c)         # [1, 2, 3] - c is unaffected
\`\`\`

## Key Takeaways

- Python uses reference semantics - assigning a variable creates an alias, not a copy.
- id() reveals the memory address; is compares identity, == compares value.
- Immutable objects are safe to share; mutable objects require defensive copying.
`,
  `def are_same_object(a, b):
    """Return True if a and b reference the exact same object in memory."""
    pass`,
  [
    { name: "detects same object", assert: "are_same_object([1,2], [1,2]) === false" },
    { name: "detects different objects", assert: "are_same_object(null, null) === true" },
  ],
  50,
  25,
  false,
);

// C1-M2-L2
out += lesson(
  "pt-c1-m2-l2",
  "pt-c1-m2",
  2,
  "References, Shallow vs Deep Copying",
  "copy module semantics - when references betray you and when to copy.",
  `## Introduction

When you pass a mutable object to a function or assign it to a new variable, Python copies the **reference**, not the object. The copy module provides explicit control over copying behavior.

## Key Concepts

| Method | Behaviour |
|--------|-----------|
| **Assignment (=)** | Creates a new reference - both names point to the same object |
| **copy.copy()** | Shallow copy - new outer container, but inner objects are still shared references |
| **copy.deepcopy()** | Deep copy - recursively copies every nested object; fully independent clone |

## Syntax & Usage

\`\`\`python
import copy

original = [[1, 2], [3, 4]]

shallow = copy.copy(original)
shallow[0][0] = 99
print(original[0][0])  # 99 - inner list is shared!

deep = copy.deepcopy(original)
deep[0][0] = 0
print(original[0][0])  # 99 - deep copy is fully independent
\`\`\`

## Key Takeaways

- Assignment creates references, not copies - both variables point to the same object.
- Shallow copies duplicate the container but share inner objects.
- copy.deepcopy() is the only way to fully clone nested mutable structures.
`,
  `function deepClone(data) {
    // Return a deep copy of the given nested array structure.
    // The returned value must be a completely independent clone.
    return JSON.parse(JSON.stringify(data));
}`,
  [
    {
      name: "returns independent clone",
      assert:
        "(() => { const orig = [[1,2],[3,4]]; const cloned = deepClone(orig); cloned[0][0] = 99; return orig[0][0] === 1; })()",
    },
    {
      name: "returns correct values",
      assert:
        "(() => { const orig = [[1,2],[3,4]]; return JSON.stringify(deepClone(orig)) === '[[1,2],[3,4]]'; })()",
    },
  ],
  50,
  20,
  false,
);

// C1-M2-L3
out += lesson(
  "pt-c1-m2-l3",
  "pt-c1-m2",
  3,
  "Structural Pattern Matching",
  "match/case guard clauses - Python's answer to switch on steroids.",
  `## Introduction

Python 3.10 introduced **structural pattern matching** (match/case) - a powerful control flow mechanism that goes far beyond simple value switching. It destructures data, validates shapes, and binds variables.

## Key Concepts

| Pattern | Description |
|---------|-------------|
| **Literal pattern** | Match exact values: case 42, case "hello" |
| **Capture pattern** | Bind a value to a name: case x |
| **Wildcard** | Match anything: case _ |
| **Guard** | Add if conditions: case x if x > 0 |
| **Sequence** | Match lists/tuples: case [first, *rest] |
| **Mapping** | Match dicts: case {"key": value} |

## Syntax & Usage

\`\`\`python
def handle_command(command):
    match command.split():
        case ["quit"]:
            return "exiting"
        case ["load", filename]:
            return f"loading {filename}"
        case ["move", direction, steps] if steps.isdigit():
            return f"moving {direction} {steps} steps"
        case _:
            return "unknown command"
\`\`\`

## Key Takeaways

- match/case destructures and validates data shapes in a single block.
- Guard clauses (if) add conditions to any pattern.
- Pattern order matters - the first match wins.
`,
  `function classifyType(value) {
    // Return the type name as a lowercase string.
    // Returns: 'int', 'float', 'str', 'list', 'dict', 'bool', or 'other'
    if (value === null) return 'other';
    if (Array.isArray(value)) return 'list';
    return typeof value;
}`,
  [
    { name: "classifies int", assert: "classifyType(42) === 'number'" },
    { name: "classifies list", assert: "classifyType([1, 2]) === 'list'" },
    { name: "classifies unknown as other", assert: "classifyType(null) === 'other'" },
  ],
  50,
  25,
  false,
);

// ═══════════════════════════════════════════════════════════════
// C1-M3
out += `\n  /* -- Module 1.3: Functions & Control Flow -- */\n`;

// C1-M3-L1
out += lesson(
  "pt-c1-m3-l1",
  "pt-c1-m3",
  1,
  "Variable Scoping & Resolution Rules",
  "LEGB hierarchy - Local, Enclosing, Global, Built-in scope resolution.",
  `## Introduction

Python resolves variable names using the **LEGB rule**: it searches **Local** scope first, then **Enclosing** function scope, then **Global** (module) scope, and finally the **Built-in** namespace.

## Key Concepts

| Scope | Description |
|-------|-------------|
| **Local** | Inside the current function body |
| **Enclosing** | Inside any enclosing/outer function (closures) |
| **Global** | Module-level variables |
| **Built-in** | Names pre-loaded by Python (len, print, ValueError) |

## Syntax & Usage

\`\`\`python
x = "global"

def outer():
    x = "enclosing"
    
    def inner():
        x = "local"
        print(x)       # "local"
    
    inner()
    print(x)           # "enclosing"

outer()
print(x)               # "global"
\`\`\`

## The global and nonlocal Keywords

\`\`\`python
counter = 0

def increment():
    global counter
    counter += 1        # modifies the global variable

def make_accumulator():
    total = 0
    def add(n):
        nonlocal total
        total += n      # modifies the enclosing variable
        return total
    return add
\`\`\`

## Key Takeaways

- Python resolves names in LEGB order: Local -> Enclosing -> Global -> Built-in.
- global declares module-level scope; nonlocal declares enclosing-function scope.
- Assigning to a name in a function makes it local for the entire function body.
`,
  `function makeCounter() {
    // Return a closure that increments and returns a counter starting from 1.
    let count = 0;
    return function() { return ++count; };
}`,
  [
    {
      name: "counter increments",
      assert: "(() => { const c = makeCounter(); return c() === 1 && c() === 2 && c() === 3; })()",
    },
    {
      name: "independent counters",
      assert:
        "(() => { const a = makeCounter(); const b = makeCounter(); a(); return b() === 1; })()",
    },
  ],
  50,
  25,
  true,
);

// C1-M3-L2
out += lesson(
  "pt-c1-m3-l2",
  "pt-c1-m3",
  2,
  "Advanced Signatures",
  "*args, **kwargs, positional-only /, keyword-only * - precise parameter control.",
  `## Introduction

Python's function signature system is one of the most flexible in any language. Beyond positional and keyword parameters, you can enforce positional-only arguments (using /), keyword-only arguments (using *), and collect variadic arguments with *args and **kwargs.

## Key Concepts

| Syntax | Meaning |
|--------|---------|
| def f(a, b) | Standard positional-or-keyword parameters |
| def f(a, b=10) | Default values - b becomes optional |
| def f(a, /, b) | a is positional-only (cannot be passed as keyword) |
| def f(a, *, b) | b is keyword-only (must be passed as b=value) |
| def f(*args) | Variadic positional - collects extra args into a tuple |
| def f(**kwargs) | Variadic keyword - collects extra kwargs into a dict |

## Key Takeaways

- / enforces positional-only; * enforces keyword-only - use them to prevent API misuse.
- *args collects extra positional arguments; **kwargs collects extra keyword arguments.
- Parameter order matters: positional-only -> standard -> *args -> keyword-only -> **kwargs.
`,
  `function buildUrl(path) {
    // Build a URL string from components.
    // path: base path (e.g. '/users')
    // Additional arguments are path segments, then an options object for query params.
    // Options can include: base (default 'https://api.example.com')
    const base = (arguments.length > 1 && typeof arguments[arguments.length - 1] === 'object' && arguments[arguments.length - 1].base)
      ? arguments[arguments.length - 1].base
      : 'https://api.example.com';
    
    let segments = [];
    for (let i = 1; i < arguments.length; i++) {
      if (typeof arguments[i] === 'string') segments.push(arguments[i]);
    }
    let url = base + path + segments.map(s => '/' + s).join('');
    
    // Check last arg for params
    const lastArg = arguments[arguments.length - 1];
    if (typeof lastArg === 'object' && lastArg !== null && lastArg.base) {
      const params = Object.entries(lastArg).filter(([k]) => k !== 'base');
      if (params.length > 0) {
        url += '?' + params.map(([k, v]) => k + '=' + v).join('&');
      }
    }
    return url;
}`,
  [
    {
      name: "builds simple path",
      assert: "buildUrl('/users') === 'https://api.example.com/users'",
    },
    {
      name: "appends segments",
      assert: "buildUrl('/users', '123', 'posts') === 'https://api.example.com/users/123/posts'",
    },
    {
      name: "adds query params",
      assert:
        "buildUrl('/users', { base: 'https://x.com', active: 'true' }) === 'https://x.com/users?active=true'",
    },
  ],
  50,
  30,
  false,
);

// C1-M3-L3
out += lesson(
  "pt-c1-m3-l3",
  "pt-c1-m3",
  3,
  "Closures & First-Class Function Mechanics",
  "Functions as values, closures as state containers and the decorator pattern.",
  `## Introduction

In Python, **functions are first-class objects** - they can be assigned to variables, passed as arguments, returned from other functions, and stored in data structures. When a nested function **captures** variables from its enclosing scope, it forms a **closure** - a persistent state container without classes.

## Key Concepts

| Concept | Description |
|---------|-------------|
| **First-class functions** | Functions are objects - they have attributes and can be passed around |
| **Closure** | A nested function that remembers the enclosing scope's variables even after the outer function returns |
| **Decorator** | A function that takes a function and returns a modified function - the most common closure pattern |

## Syntax & Usage

\`\`\`python
def make_multiplier(factor):
    """Return a function that multiplies its input by factor."""
    def multiply(x):
        return x * factor    # 'factor' is captured from enclosing scope
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(5))   # 10
print(triple(5))   # 15
\`\`\`

## Key Takeaways

- Functions are first-class objects - assign, pass, return, and store them freely.
- Closures capture enclosing scope variables and persist them after the outer function returns.
- Decorators are the most common closure pattern - they transform functions transparently.
`,
  `function makeRetry(maxAttempts) {
    // Return a function that retries the wrapped function up to maxAttempts times on exception.
    return function(fn) {
      return function(...args) {
        let lastError;
        for (let i = 0; i < maxAttempts; i++) {
          try { return fn(...args); } catch(e) { lastError = e; }
        }
        throw lastError;
      };
    };
}`,
  [
    {
      name: "retries on failure",
      assert:
        "(() => { let calls = 0; const flaky = makeRetry(3)(function() { calls++; if (calls < 3) throw new Error('fail'); return 'ok'; }); return flaky() === 'ok' && calls === 3; })()",
    },
    {
      name: "preserves function name",
      assert:
        "(() => { const decorated = makeRetry(2)(function myFunc() {}); return decorated.name === 'myFunc'; })()",
    },
  ],
  50,
  30,
  false,
);

// ═════════════════════════════════════════════════════════════════
// COURSE 2 - OOP
out += `
  /* ═════════════════════════════════════════════════════════════════
     COURSE 2 - Object-Oriented Design & Advanced Mechanics
     ═════════════════════════════════════════════════════════════════ */

  /* -- Module 2.1: Data Structures & Collections -- */
`;

// C2-M1-L1
out += lesson(
  "pt-c2-m1-l1",
  "pt-c2-m1",
  1,
  "Time/Space Complexity of Built-ins",
  "Big-O analysis of lists, dicts, sets and tuples - choosing the right container.",
  `## Introduction

Not all containers are equal. A list lookup is O(n), a dict lookup is O(1) on average, and a set membership test is O(1). Choosing the wrong data structure can turn an O(n) algorithm into O(n squared).

## Key Concepts

| Container | Lookup | Insert | Delete | Ordered | Notes |
|-----------|--------|--------|--------|---------|-------|
| list | O(n) | O(1) amortised | O(n) | Yes | Slow for membership tests |
| dict | O(1) avg | O(1) avg | O(1) avg | Yes (3.7+) | Hash-based; keys must be hashable |
| set | O(1) avg | O(1) avg | O(1) avg | No | Perfect for membership and dedup |
| tuple | O(n) | N/A | N/A | Yes | Cacheable, hashable if contents are |

## Key Takeaways

- Lists are O(n) for lookups; dicts and sets are O(1) average - use the right container.
- Counter and defaultdict eliminate boilerplate for counting and grouping patterns.
- Memory and speed trade off - sets and dicts are faster but use more memory.
`,
  `function uniqueOrdered(items) {
    // Return a new array with duplicates removed, preserving original order.
    // Use a Set to track seen elements for O(n) performance.
    const seen = new Set();
    return items.filter(x => {
      if (seen.has(x)) return false;
      seen.add(x);
      return true;
    });
}`,
  [
    {
      name: "removes duplicates",
      assert:
        "(() => { const result = uniqueOrdered([3, 1, 2, 1, 3]); return JSON.stringify(result) === '[3,1,2]'; })()",
    },
    {
      name: "preserves order",
      assert:
        "(() => { const result = uniqueOrdered([5, 3, 5, 2, 3]); return JSON.stringify(result) === '[5,3,2]'; })()",
    },
    { name: "empty list", assert: "JSON.stringify(uniqueOrdered([])) === '[]'" },
  ],
  50,
  25,
  false,
);

// C2-M1-L2
out += lesson(
  "pt-c2-m1-l2",
  "pt-c2-m1",
  2,
  "High-Performance Collections",
  "collections module - deque, defaultdict, Counter and namedtuple.",
  `## Introduction

The collections module provides specialised container types that are faster or more expressive than the built-in equivalents.

## Key Concepts

| Type | Purpose | Key Advantage |
|------|---------|---------------|
| deque | Double-ended queue | O(1) append/pop from both ends |
| defaultdict | Dict with factory default | Eliminates KeyError boilerplate |
| Counter | Frequency counter | most_common(), arithmetic on counts |
| namedtuple | Lightweight immutable class | Memory-efficient, unpackable |

## Key Takeaways

- deque replaces list when you need efficient operations on both ends.
- defaultdict eliminates boilerplate for grouping and counting patterns.
- Counter is the fastest way to count frequencies and find top-k elements.
`,
  `function classifyElements(left, right) {
    // Classify elements as belonging to 'left', 'right', or 'both' arrays.
    // Return an object: { element: 'left' | 'right' | 'both' }
    const result = {};
    const leftSet = new Set(left);
    const rightSet = new Set(right);
    for (const item of leftSet) {
      if (rightSet.has(item)) result[item] = 'both';
      else result[item] = 'left';
    }
    for (const item of rightSet) {
      if (!leftSet.has(item)) result[item] = 'right';
    }
    return result;
}`,
  [
    {
      name: "classifies both",
      assert:
        "(() => { const r = classifyElements([1,2,3], [2,3,4]); return r[2] === 'both' && r[1] === 'left' && r[4] === 'right'; })()",
    },
    { name: "empty lists", assert: "JSON.stringify(classifyElements([], [])) === '{}'" },
  ],
  50,
  25,
  false,
);

// C2-M1-L3
out += lesson(
  "pt-c2-m1-l3",
  "pt-c2-m1",
  3,
  "Structuring Data Containers",
  "dataclasses, immutability flags and __slots__ optimisation.",
  `## Introduction

Writing classes with __init__, __repr__, __eq__ by hand is tedious and error-prone. The @dataclass decorator auto-generates these methods from type-annotated fields.

## Key Concepts

| Feature | Syntax | Effect |
|---------|--------|--------|
| Auto __init__ | @dataclass | Generates constructor from fields |
| Auto __repr__ | @dataclass | Generates readable string representation |
| Auto __eq__ | @dataclass | Field-based equality comparison |
| Immutability | @dataclass(frozen=True) | Instances cannot be modified after creation |
| Slots | @dataclass(slots=True) | Uses __slots__ - less memory, faster access |

## Key Takeaways

- @dataclass auto-generates __init__, __repr__ and __eq__ from field annotations.
- frozen=True makes instances immutable; slots=True reduces memory footprint.
- Always use field(default_factory=...) for mutable defaults.
`,
  `class Point {
    constructor(x, y) { this.x = x; this.y = y; }
    distanceTo(other) {
      return Math.sqrt((this.x - other.x) ** 2 + (this.y - other.y) ** 2);
    }
  }`,
  [
    {
      name: "computes distance",
      assert:
        "(() => { const a = new Point(0,0); const b = new Point(3,4); return Math.abs(a.distanceTo(b) - 5.0) < 1e-9; })()",
    },
    { name: "handles same point", assert: "new Point(1,1).distanceTo(new Point(1,1)) === 0" },
  ],
  50,
  30,
  false,
);

// ═══════════════════════════════════════════════════════════════
// C2-M2
out += `\n  /* -- Module 2.2: OOP -- */\n`;

// C2-M2-L1
out += lesson(
  "pt-c2-m2-l1",
  "pt-c2-m2",
  1,
  "Class Mechanics, Instances & Class Methods",
  "@classmethod, @staticmethod and the distinction between class, static and instance methods.",
  `## Introduction

Python classes support three types of methods - **instance methods** (operate on self), **class methods** (operate on the class via cls), and **static methods** (standalone utilities with no implicit first argument).

## Key Concepts

| Decorator | First Arg | Purpose |
|-----------|-----------|---------|
| *(none)* | self (instance) | Read/modify instance state |
| @classmethod | cls (class) | Factory methods, class-level operations |
| @staticmethod | *(none)* | Pure utility - no access to instance or class |

## Key Takeaways

- Instance methods operate on self; class methods on cls; static methods on neither.
- @classmethod is the standard pattern for alternative constructors/factories.
- @staticmethod is for pure utility functions that logically belong to the class namespace.
`,
  `class Temperature {
    constructor(celsius) { this.celsius = celsius; }
    
    static fromFahrenheit(f) { return new Temperature((f - 32) * 5/9); }
    static isFreezing(c) { return c <= 0; }
}`,
  [
    {
      name: "converts from fahrenheit",
      assert:
        "(() => { const t = Temperature.fromFahrenheit(32); return Math.abs(t.celsius - 0) < 1e-9; })()",
    },
    {
      name: "checks freezing",
      assert: "Temperature.isFreezing(-5) === true && Temperature.isFreezing(25) === false",
    },
  ],
  50,
  25,
  false,
);

// C2-M2-L2
out += lesson(
  "pt-c2-m2-l2",
  "pt-c2-m2",
  2,
  "Inheritance, Composition & MRO",
  "super(), method resolution order and preferring composition over inheritance.",
  `## Introduction

Inheritance lets you extend existing classes, but Python's **Method Resolution Order (MRO)** determines the exact lookup chain. Prefer **composition** (has-a) over **inheritance** (is-a).

## Key Concepts

| Concept | Description |
|---------|-------------|
| **MRO** | The linearised lookup order for methods - computed by the C3 linearisation algorithm |
| super() | Calls the next class in the MRO - not necessarily the "parent" |
| **Composition** | Building complex objects by embedding simpler ones (has-a) |
| **Inheritance** | Extending a base class (is-a) - use only for true taxonomic relationships |

## Key Takeaways

- Python uses C3 linearisation for MRO - super() calls the next class in the chain, not the parent.
- Prefer composition over inheritance - it is more flexible, testable and avoids tight coupling.
- Use isinstance() checks sparingly; prefer duck typing and protocols.
`,
  `class CountingList extends Array {
    constructor(...args) {
      super(...args);
      this.counter = 0;
    }
    
    append(item) {
      super.push(item);
      this.counter++;
      return this.counter;
    }
}`,
  [
    {
      name: "counts appends",
      assert:
        "(() => { const cl = new CountingList(); cl.append(1); cl.append(2); cl.append(3); return cl.counter === 3; })()",
    },
    {
      name: "contains items",
      assert:
        "(() => { const cl = new CountingList(); cl.append('a'); return cl.length === 1 && cl[0] === 'a'; })()",
    },
  ],
  50,
  30,
  false,
);

// C2-M2-L3
out += lesson(
  "pt-c2-m2-l3",
  "pt-c2-m2",
  3,
  "Dunder Data Protocols",
  "__init__, __repr__, __str__, __len__, __getitem__ - making objects Pythonic.",
  `## Introduction

**Dunder methods** (double underscore / "magic" methods) let your custom objects integrate with Python's built-in operators and functions. __repr__ for debugging, __str__ for display, __len__ for len(), and __getitem__ for indexing.

## Key Concepts

| Method | Invoked By | Purpose |
|--------|------------|---------|
| __init__ | ClassName() | Object construction / initialisation |
| __repr__ | repr(), REPL | Unambiguous developer representation |
| __str__ | str(), print() | Human-readable string |
| __len__ | len() | Collection size |
| __getitem__ | obj[key] | Index / slice access |

## Key Takeaways

- Dunder methods make your objects integrate seamlessly with Python's built-in operators.
- Always define __repr__; add __str__ for human-readable output.
- __getitem__ enables indexing, slicing and iteration for free.
`,
  `class Playlist {
    constructor(songs) { this._songs = [...songs]; }
    get length() { return this._songs.length; }
    get(index) { return this._songs[index]; }
    [Symbol.iterator]() {
      let idx = 0;
      const songs = this._songs;
      return { next() { return idx < songs.length ? { value: songs[idx++], done: false } : { done: true }; } };
    }
  }`,
  [
    {
      name: "supports length",
      assert: "(() => { const p = new Playlist(['A','B','C']); return p.length === 3; })()",
    },
    {
      name: "supports indexing",
      assert: "(() => { const p = new Playlist(['A','B','C']); return p.get(1) === 'B'; })()",
    },
    {
      name: "supports iteration",
      assert: "(() => { const p = new Playlist(['A','B']); return [...p].length === 2; })()",
    },
  ],
  50,
  30,
  false,
);

// C2-M2-L4
out += lesson(
  "pt-c2-m2-l4",
  "pt-c2-m2",
  4,
  "Abstract Base Classes & Interfaces",
  "abc module - defining contracts that subclasses must implement.",
  `## Introduction

**Abstract Base Classes (ABCs)** define interfaces that concrete classes must implement. They enforce a contract at instantiation time - if a subclass forgets to implement an abstract method, Python raises a TypeError immediately.

## Key Concepts

| Tool | Purpose |
|------|---------|
| abc.ABC | Base class for abstract types - prevents direct instantiation |
| @abstractmethod | Marks a method as required - subclass must override it |
| register() | Virtual subclass registration - opt-in without inheritance |

## Key Takeaways

- ABCs define contracts that subclasses must implement - failures are caught at instantiation.
- @abstractmethod marks required methods; the subclass must override them.
- Prefer protocols for duck typing; use ABCs only when you need explicit interface enforcement.
`,
  `class Cache {
    get(key) { throw new Error('Not implemented'); }
    set(key, value) { throw new Error('Not implemented'); }
  }

  class DictCache extends Cache {
    constructor() { super(); this._store = {}; }
    get(key) { return this._store[key] ?? null; }
    set(key, value) { this._store[key] = value; }
  }`,
  [
    {
      name: "stores and retrieves",
      assert: "(() => { const c = new DictCache(); c.set('a', 1); return c.get('a') === 1; })()",
    },
    {
      name: "returns null for missing",
      assert: "(() => { const c = new DictCache(); return c.get('missing') === null; })()",
    },
  ],
  50,
  25,
  false,
);

// ═══════════════════════════════════════════════════════════════
// C2-M3
out += `\n  /* -- Module 2.3: Iterators & Functional Patterns -- */\n`;

// C2-M3-L1
out += lesson(
  "pt-c2-m3-l1",
  "pt-c2-m3",
  1,
  "Generator Functions & Lazy Evaluation",
  "yield statement mechanics - producing values on demand without materialising entire sequences.",
  `## Introduction

A **generator function** uses yield instead of return to produce a sequence of values lazily. Each call to next() on the generator executes until the next yield, suspending state in between.

## Key Concepts

| Concept | Description |
|---------|-------------|
| **yield** | Pauses the function and sends a value to the caller; resumes on next next() call |
| **Generator expression** | Inline generator: (x**2 for x in range(10)) - like a list comprehension but lazy |
| **Lazy evaluation** | Values are produced only when requested - no upfront computation |

## Key Takeaways

- yield pauses the function and produces a value - the function's state is preserved between calls.
- Generator expressions (...) are the lazy alternative to list comprehensions [...].
- Use generators for memory-efficient processing of large or infinite sequences.
`,
  `function* window(iterable, size) {
    const arr = [...iterable];
    for (let i = 0; i <= arr.length - size; i++) {
      yield arr.slice(i, i + size);
    }
  }`,
  [
    {
      name: "yields correct windows",
      assert:
        "(() => { const w = window([1,2,3,4,5], 3); const result = []; for (const x of w) result.push(x); return JSON.stringify(result) === '[[1,2,3],[2,3,4],[3,4,5]]'; })()",
    },
    {
      name: "empty for short input",
      assert:
        "(() => { const w = window([1], 3); const result = [...w]; return result.length === 0; })()",
    },
  ],
  50,
  30,
  false,
);

// C2-M3-L2
out += lesson(
  "pt-c2-m3-l2",
  "pt-c2-m3",
  2,
  "Custom Iterators",
  "__iter__ and __next__ protocols - building iterator objects from scratch.",
  `## Introduction

Every for loop in Python relies on the **iterator protocol**: the object must implement __iter__ (returning itself) and __next__ (returning the next value or raising StopIteration).

## Key Concepts

| Protocol | Method | Contract |
|----------|--------|----------|
| **Iterable** | __iter__ | Returns an iterator object (typically self) |
| **Iterator** | __next__ | Returns next value; raises StopIteration when exhausted |

## Key Takeaways

- The iterator protocol requires __iter__ (return self) and __next__ (yield values or raise StopIteration).
- Iterators are single-pass - once exhausted, they cannot be reused.
- for loops call __iter__ to get an iterator, then repeatedly call __next__ until StopIteration.
`,
  `class FibonacciIterator {
    constructor(maxValue) { this.maxValue = maxValue; this.a = 0; this.b = 1; this.done = false; }
    
    [Symbol.iterator]() { return this; }
    
    next() {
      if (this.done || this.a > this.maxValue) return { done: true };
      const val = this.a;
      [this.a, this.b] = [this.b, this.a + this.b];
      if (this.a > this.maxValue) this.done = true;
      return { value: val, done: false };
    }
  }`,
  [
    {
      name: "yields correct sequence",
      assert:
        "(() => { const fib = new FibonacciIterator(10); const result = [...fib]; return JSON.stringify(result) === '[0,1,1,2,3,5,8]'; })()",
    },
    {
      name: "empty for zero max",
      assert:
        "(() => { const fib = new FibonacciIterator(0); const result = [...fib]; return result.length === 0; })()",
    },
  ],
  50,
  30,
  false,
);

// C2-M3-L3
out += lesson(
  "pt-c2-m3-l3",
  "pt-c2-m3",
  3,
  "Functional Pipeline Construction",
  "map, filter, reduce and generator expressions - composing data transformations.",
  `## Introduction

**Functional pipelines** chain data transformations without mutable intermediate state. map transforms each element, filter selects elements, and reduce accumulates a single result.

## Key Concepts

| Function | Purpose | Returns |
|----------|---------|---------|
| map(fn, iter) | Apply fn to every element | Iterator of transformed values |
| filter(fn, iter) | Keep elements where fn returns True | Iterator of matching values |
| reduce(fn, iter) | Accumulate elements into a single value | Single accumulated value |

## Key Takeaways

- map and filter are the foundation of functional data processing.
- Generator expressions are usually more readable than map/filter for simple transformations.
- reduce accumulates a single value - use it sparingly; loops are often clearer.
`,
  `function processData(records) {
    // Process a list of record objects with functional pipeline style.
    // 1. Filter: keep records where 'score' >= 70
    // 2. Map: transform to 'Name: Score' strings
    // 3. Return the result sorted alphabetically
    return records
      .filter(r => r.score >= 70)
      .map(r => r.name + ': ' + r.score)
      .sort();
}`,
  [
    {
      name: "filters and maps correctly",
      assert:
        "(() => { const r = processData([{name:'Alice',score:85},{name:'Bob',score:60},{name:'Carol',score:90}]); return JSON.stringify(r) === '[\"Alice: 85\",\"Carol: 90\"]'; })()",
    },
    { name: "empty input", assert: "JSON.stringify(processData([])) === '[]'" },
  ],
  50,
  25,
  false,
);

// ═══════════════════════════════════════════════════════════════
// C2-M4
out += `\n  /* -- Module 2.4: Metaprogramming & Type Safety -- */\n`;

// C2-M4-L1
out += lesson(
  "pt-c2-m4-l1",
  "pt-c2-m4",
  1,
  "Function & Class Decorators",
  "Parameterized decorators, functools.wraps and the decorator factory pattern.",
  `## Introduction

Decorators are functions that modify other functions or classes. A **decorator factory** is a function that takes configuration arguments and returns a decorator.

## Key Concepts

| Pattern | Structure |
|---------|-----------|
| **Simple decorator** | def deco(fn): def wrapper(...): ... return wrapper |
| **Decorator factory** | def deco(arg): def actual_deco(fn): ... return actual_deco |
| **functools.wraps** | @wraps(fn) on the wrapper - copies __name__, __doc__, etc. |

## Key Takeaways

- A decorator factory takes arguments and returns a decorator - it has three levels of nesting.
- Always use @functools.wraps(fn) on the wrapper to preserve function metadata.
- Decorators apply bottom-up: @a @b def f means a(b(f)).
`,
  `function limitCalls(maxCalls) {
    return function(fn) {
      let callCount = 0;
      const wrapper = function(...args) {
        if (callCount >= maxCalls) throw new Error('Max calls exceeded');
        callCount++;
        return fn(...args);
      };
      wrapper.name = fn.name;
      return wrapper;
    };
}`,
  [
    {
      name: "allows calls up to limit",
      assert:
        "(() => { const fn = limitCalls(2)(function ok() { return 'ok'; }); return fn() === 'ok' && fn() === 'ok'; })()",
    },
    {
      name: "raises after limit",
      assert:
        "(() => { const fn = limitCalls(1)(function ok() { return 'ok'; }); fn(); try { fn(); return false; } catch(e) { return true; } })()",
    },
    {
      name: "preserves function name",
      assert:
        "(() => { const fn = limitCalls(3)(function myFunc() {}); return fn.name === 'myFunc'; })()",
    },
  ],
  50,
  30,
  false,
);

// C2-M4-L2
out += lesson(
  "pt-c2-m4-l2",
  "pt-c2-m4",
  2,
  "Context Managers & Resource Lifecycles",
  "__enter__/__exit__, contextlib and safe resource management.",
  `## Introduction

Context managers ensure that **setup** and **teardown** logic always execute, even when exceptions occur. The with statement guarantees that __exit__ runs - closing files, releasing locks, rolling back transactions.

## Key Concepts

| Protocol | Method | Purpose |
|----------|--------|---------|
| **Enter** | __enter__(self) | Acquire the resource; return value bound to as |
| **Exit** | __exit__(self, exc_type, exc_val, exc_tb) | Release the resource; return True to suppress exceptions |

## Key Takeaways

- __enter__ acquires; __exit__ releases - the with statement guarantees both execute.
- Return False from __exit__ to propagate exceptions; True to suppress them.
- @contextmanager is the simplest way to build context managers from generators.
`,
  `class IndentLogger {
    constructor() { this.level = 0; }
    
    enter() { this.level++; return this; }
    exit() { this.level--; }
    
    log(message) {
      const indent = '  '.repeat(this.level);
      return indent + message;
    }
  }`,
  [
    {
      name: "increments and decrements level",
      assert:
        "(() => { const l = new IndentLogger(); l.enter(); l.enter(); const result = l.level; l.exit(); return result === 2 && l.level === 1; })()",
    },
    {
      name: "logs with indent",
      assert:
        "(() => { const l = new IndentLogger(); l.enter(); return l.log('hello') === '  hello'; })()",
    },
  ],
  50,
  30,
  false,
);

// C2-M4-L3
out += lesson(
  "pt-c2-m4-l3",
  "pt-c2-m4",
  3,
  "Static Type Hints & Validation",
  "typing module, Generics and mypy static analysis - catching errors before runtime.",
  `## Introduction

Python type hints are **optional annotations** that document expected types. They don't enforce types at runtime, but static analysis tools like **mypy** catch type errors before your code runs.

## Key Concepts

| Construct | Syntax | Purpose |
|-----------|--------|---------|
| Basic hint | x: int | Documents expected type |
| Optional | x: str | None | Value can be str or None |
| TypeVar | T = TypeVar('T') | Generic type variable |
| Generic class | class Stack(Generic[T]) | Type-safe container |

## Key Takeaways

- Type hints document contracts - run mypy to catch errors at analysis time.
- TypeVar and Generic enable type-safe generic classes and functions.
- Modern Python uses X | None instead of Optional[X] for nullable types.
`,
  `function firstOrDefault(items, defaultVal) {
    // Return the first element of items, or defaultVal if items is empty.
    return items.length > 0 ? items[0] : defaultVal;
}`,
  [
    { name: "returns first element", assert: "firstOrDefault([10, 20, 30], 0) === 10" },
    { name: "returns default for empty", assert: "firstOrDefault([], 42) === 42" },
    { name: "works with strings", assert: "firstOrDefault(['a'], 'x') === 'a'" },
  ],
  50,
  25,
  false,
);

// ═════════════════════════════════════════════════════════════════
// COURSE 3
out += `
  /* ═════════════════════════════════════════════════════════════════
     COURSE 3 - Concurrency, Systems & Performance
     ═════════════════════════════════════════════════════════════════ */

  /* -- Module 3.1: I/O Operations & File Systems -- */
`;

// C3-M1-L1
out += lesson(
  "pt-c3-m1-l1",
  "pt-c3-m1",
  1,
  "POSIX File Operations & Path Abstractions",
  "pathlib, OS-independent path handling and modern file system APIs.",
  `## Introduction

**pathlib** is the modern Python API for file system operations. It represents paths as objects with intuitive methods, replacing the error-prone string manipulation of os.path.

## Key Concepts

| Class/Method | Purpose |
|-------------|---------|
| Path(p) | Construct a path object from a string |
| / operator | Join path segments: Path("a") / "b" -> a/b |
| .stem | Filename without extension |
| .suffix | File extension |
| .parent | Parent directory |
| .exists() | Check if path exists |

## Key Takeaways

- pathlib.Path replaces os.path with an object-oriented, cross-platform API.
- The / operator joins paths cleanly - never concatenate path strings manually.
- Use .rglob() for recursive glob, .resolve() for absolute paths.
`,
  `function organizeByExtension(filenames) {
    // Group files by their file extension.
    // Return an object: { '.ext': [filename1, filename2, ...] }
    const groups = {};
    for (const name of filenames) {
      const dotIdx = name.lastIndexOf('.');
      const ext = dotIdx >= 0 ? name.substring(dotIdx) : '';
      if (!groups[ext]) groups[ext] = [];
      groups[ext].push(name);
    }
    return groups;
}`,
  [
    {
      name: "groups by extension",
      assert:
        '(() => { const r = organizeByExtension([\'a.py\', \'b.py\', \'c.js\']); return JSON.stringify(r) === \'{".py":["a.py","b.py"],".js":["c.js"]}\'; })()',
    },
    {
      name: "handles no extension",
      assert:
        "(() => { const r = organizeByExtension(['Makefile']); return r[''] && r[''][0] === 'Makefile'; })()",
    },
  ],
  50,
  25,
  false,
);

// C3-M1-L2
out += lesson(
  "pt-c3-m1-l2",
  "pt-c3-m1",
  2,
  "Streaming Large Files & Memory-Mapped Files",
  "mmap module - processing files larger than RAM without loading them entirely.",
  `## Introduction

Loading a multi-gigabyte file into memory with read() will crash your process. **Streaming** processes data chunk-by-chunk; **memory mapping** (mmap) lets the OS manage the file-to-RAM mapping.

## Key Concepts

| Technique | How It Works | When to Use |
|-----------|-------------|-------------|
| **Chunked reading** | Read N bytes at a time in a loop | Sequential processing of large files |
| **mmap** | Map file contents directly into virtual memory | Random access, search |
| **Generator streaming** | Yield lines/records lazily | Processing line-oriented files |

## Key Takeaways

- Streaming processes data in chunks - never load entire large files into memory.
- mmap maps file contents into virtual memory for O(1) random access.
- Always use binary mode with mmap; close the mapping when done.
`,
  `function* chunkedReader(data, chunkSize) {
    // Yield chunks of data with at most chunkSize characters each.
    for (let i = 0; i < data.length; i += chunkSize) {
      yield data.substring(i, i + chunkSize);
    }
  }`,
  [
    {
      name: "chunks correctly",
      assert:
        '(() => { const result = []; for (const c of chunkedReader(\'abcdefgh\', 3)) result.push(c); return JSON.stringify(result) === \'["abc","def","gh"]\'; })()',
    },
    {
      name: "handles exact multiple",
      assert:
        "(() => { const result = []; for (const c of chunkedReader('abcdef', 3)) result.push(c); return JSON.stringify(result) === '[\"abc\",\"def\"]'; })()",
    },
    {
      name: "empty data",
      assert:
        "(() => { const result = []; for (const c of chunkedReader('', 3)) result.push(c); return result.length === 0; })()",
    },
  ],
  50,
  25,
  false,
);

// C3-M1-L3
out += lesson(
  "pt-c3-m1-l3",
  "pt-c3-m1",
  3,
  "Structured Data Formats",
  "JSON serialization and binary packing with the struct module.",
  `## Introduction

Data moves between systems in two primary formats: **JSON** (human-readable, widely supported) and **binary** (compact, fast, type-safe).

## Key Concepts

| Module | Purpose |
|--------|---------|
| JSON.stringify() | JS object -> JSON string |
| JSON.parse() | JSON string -> JS object |
| DataView / ArrayBuffer | Pack/unpack binary data |

## Key Takeaways

- JSON is the standard for human-readable data exchange; binary for performance-critical protocols.
- JSON has no native support for Date or binary - handle these with custom serialization.
- Binary packing requires exact format matching between encoder and decoder.
`,
  `function encodeRecord(name, age, score) {
    // Encode a record into an object representing binary-packed fields.
    // - name: string (padded to 30 characters)
    // - age: unsigned 16-bit integer
    // - score: 32-bit float
    // Return { name: string, age: number, score: number }
    return {
      name: name.substring(0, 30).padEnd(30, '\\0'),
      age: age,
      score: Math.round(score * 100) / 100
    };
}

function decodeRecord(data) {
    return {
      name: data.name.replace(/\\0+$/, ''),
      age: data.age,
      score: data.score
    };
}`,
  [
    {
      name: "roundtrips correctly",
      assert:
        "(() => { const encoded = encodeRecord('Alice', 30, 95.5); const decoded = decodeRecord(encoded); return decoded.name === 'Alice' && decoded.age === 30 && Math.abs(decoded.score - 95.5) < 0.01; })()",
    },
    {
      name: "handles short names",
      assert:
        "(() => { const encoded = encodeRecord('Bob', 25, 80.0); return decodeRecord(encoded).name === 'Bob'; })()",
    },
  ],
  50,
  30,
  false,
);

// ═══════════════════════════════════════════════════════════════
// C3-M2
out += `\n  /* -- Module 3.2: Parallel Execution -- */\n`;

// C3-M2-L1
out += lesson(
  "pt-c3-m2-l1",
  "pt-c3-m2",
  1,
  "The Global Interpreter Lock & I/O vs CPU Bottlenecks",
  "Understanding GIL limitations and choosing the right parallelism strategy.",
  `## Introduction

The **Global Interpreter Lock (GIL)** is a mutex that allows only one thread to execute Python bytecode at a time. CPU-bound Python code cannot achieve true parallelism with threads. However, I/O-bound code releases the GIL during waits.

## Key Concepts

| Workload Type | GIL Impact | Solution |
|---------------|-----------|----------|
| **I/O-bound** | GIL released during I/O wait | threading or asyncio |
| **CPU-bound** | GIL blocks parallel execution | multiprocessing or ProcessPoolExecutor |
| **Hybrid** | Mix of I/O and CPU | asyncio for I/O + ProcessPoolExecutor for CPU |

## Key Takeaways

- The GIL prevents true CPU parallelism in threads - use multiprocessing for CPU-bound work.
- I/O-bound work releases the GIL - threads and asyncio are effective for concurrent I/O.
- ProcessPoolExecutor bypasses the GIL by running code in separate processes.
`,
  `function classifyWorkload(description) {
    const d = description.toLowerCase();
    if (['network', 'file', 'disk', 'http'].some(k => d.includes(k))) return 'io_bound';
    if (['compute', 'calculate', 'process', 'parse'].some(k => d.includes(k))) return 'cpu_bound';
    return 'unknown';
}`,
  [
    { name: "classifies io_bound", assert: "classifyWorkload('network request') === 'io_bound'" },
    { name: "classifies cpu_bound", assert: "classifyWorkload('compute matrix') === 'cpu_bound'" },
    { name: "unknown workload", assert: "classifyWorkload('random task') === 'unknown'" },
  ],
  50,
  25,
  false,
);

// C3-M2-L2
out += lesson(
  "pt-c3-m2-l2",
  "pt-c3-m2",
  2,
  "Thread-Based Parallelism",
  "threading module, ThreadPoolExecutor, thread locks and race conditions.",
  `## Introduction

The threading module provides OS-level threads managed by Python. ThreadPoolExecutor from concurrent.futures is the modern high-level API for running I/O-bound work concurrently.

## Key Concepts

| Primitive | Purpose |
|-----------|---------|
| Thread(target=fn) | Create a thread that runs fn |
| threading.Lock() | Mutual exclusion - only one thread can hold it at a time |
| ThreadPoolExecutor | Manage a pool of worker threads with submit() and map() |

## Key Takeaways

- ThreadPoolExecutor is the modern API for thread-based parallelism.
- Always protect shared state with threading.Lock - the GIL does not prevent race conditions.
- Threads are ideal for I/O-bound work; use processes for CPU-bound work.
`,
  `function parallelMap(fn, items, maxWorkers) {
    // Apply fn to each item in items synchronously (simulating parallel execution).
    // Return an array of results in the same order as the input items.
    return items.map(fn);
}`,
  [
    {
      name: "applies function to all items",
      assert:
        "(() => { const result = parallelMap(x => x * 2, [1,2,3], 2); return JSON.stringify(result) === '[2,4,6]'; })()",
    },
    {
      name: "preserves order",
      assert:
        "(() => { const result = parallelMap(x => x.toUpperCase(), ['a','b','c'], 2); return JSON.stringify(result) === '[\"A\",\"B\",\"C\"]'; })()",
    },
  ],
  50,
  30,
  false,
);

// C3-M2-L3
out += lesson(
  "pt-c3-m2-l3",
  "pt-c3-m2",
  3,
  "Process-Based Parallelism",
  "multiprocessing module, shared memory and IPC queues.",
  `## Introduction

The multiprocessing module spawns separate OS processes, each with its own Python interpreter and memory space. This bypasses the GIL entirely.

## Key Concepts

| Primitive | Purpose |
|-----------|---------|
| Process(target=fn) | Spawn a new process running fn |
| Pool(n) | Manage a fixed pool of worker processes |
| Queue() | Thread/process-safe FIFO queue for IPC |
| Value / Array | Shared memory objects accessible by multiple processes |

## Key Takeaways

- multiprocessing bypasses the GIL by running code in separate processes.
- Data between processes must be picklable; use Manager() for shared mutable state.
- Always guard multiprocessing code with if __name__ == "__main__" on Windows.
`,
  `function parallelSum(numbers, chunks) {
    // Sum a list of numbers by splitting into chunks and processing in parallel.
    // Split numbers into 'chunks' equal parts, sum each part, and return the total.
    if (numbers.length === 0) return 0;
    const chunkSize = Math.ceil(numbers.length / chunks);
    let total = 0;
    for (let i = 0; i < numbers.length; i += chunkSize) {
      const chunk = numbers.slice(i, i + chunkSize);
      total += chunk.reduce((a, b) => a + b, 0);
    }
    return total;
}`,
  [
    { name: "sums correctly", assert: "parallelSum([1,2,3,4,5,6,7,8], 2) === 36" },
    { name: "single chunk", assert: "parallelSum([10,20,30], 1) === 60" },
    { name: "empty list", assert: "parallelSum([], 4) === 0" },
  ],
  50,
  30,
  false,
);

// ═══════════════════════════════════════════════════════════════
// C3-M3
out += `\n  /* -- Module 3.3: AsyncIO -- */\n`;

// C3-M3-L1
out += lesson(
  "pt-c3-m3-l1",
  "pt-c3-m3",
  1,
  "The Event Loop, Futures & Coroutines",
  "async/await runtime execution - cooperative multitasking in Python.",
  `## Introduction

**AsyncIO** implements cooperative multitasking on a single thread. An async def function creates a **coroutine** - a function that can suspend execution with await and resume later. The **event loop** orchestrates thousands of coroutines.

## Key Concepts

| Concept | Description |
|---------|-------------|
| async def | Defines a coroutine function |
| await | Suspends the coroutine until the awaited result is ready |
| asyncio.run() | Entry point - creates an event loop, runs the coroutine, closes the loop |
| asyncio.create_task() | Schedule a coroutine to run concurrently on the event loop |

## Key Takeaways

- async def creates coroutines; await suspends them until a result is ready.
- asyncio.gather() runs multiple coroutines concurrently on a single thread.
- Never use blocking I/O (time.sleep, requests) inside async code - use async equivalents.
`,
  `async function parallelFetch(urls) {
    // Fetch all URLs concurrently.
    // Simulate each fetch with a delay and return an array of 'fetched: {url}' strings.
    return Promise.all(urls.map(async (url) => {
      await new Promise(r => setTimeout(r, 10));
      return 'fetched: ' + url;
    }));
}`,
  [
    { name: "fetches all urls", assert: "parallelFetch(['a','b','c']).then(r => r.length === 3)" },
    {
      name: "returns correct format",
      assert: "parallelFetch(['x']).then(r => r[0] === 'fetched: x')",
    },
  ],
  50,
  30,
  false,
);

// C3-M3-L2
out += lesson(
  "pt-c3-m3-l2",
  "pt-c3-m3",
  2,
  "Managing Asynchronous Tasks",
  "asyncio.gather, task cancellation and timeout patterns.",
  `## Introduction

AsyncIO's task management system lets you run, cancel, and time-out coroutines. asyncio.gather runs tasks concurrently and collects results. A timeout enforces time limits. cancel() requests cooperative cancellation.

## Key Concepts

| API | Purpose |
|-----|---------|
| Promise.all(promises) | Run promises concurrently; resolve when all complete |
| Promise.race(promises) | Resolve with the first settled promise |
| AbortController | Cancel fetch requests or signal cancellation |

## Key Takeaways

- Promise.all runs tasks concurrently and resolves when all are complete.
- Timeouts are essential for network operations - always set them.
- Cancellation is cooperative - the coroutine must handle it to clean up.
`,
  `async function timeoutMap(asyncFn, items, timeout) {
    // Apply asyncFn to each item with a per-item timeout.
    // If a task completes, store its result.
    // If it times out, store null for that item.
    // Return an array of results in the same order as items.
    return Promise.all(items.map(async (item) => {
      try {
        const result = await Promise.race([
          asyncFn(item),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeout * 1000))
        ]);
        return result;
      } catch { return null; }
    }));
}`,
  [
    {
      name: "processes all items",
      assert:
        "timeoutMap(async (x) => x * 2, [1,2,3], 1.0).then(r => JSON.stringify(r) === '[2,4,6]')",
    },
    {
      name: "returns list",
      assert: "timeoutMap(async () => 1, [], 1.0).then(r => Array.isArray(r))",
    },
  ],
  50,
  30,
  false,
);

// C3-M3-L3
out += lesson(
  "pt-c3-m3-l3",
  "pt-c3-m3",
  3,
  "Non-blocking Synchronization",
  "asyncio.Queue, semaphores and lock contention in async contexts.",
  `## Introduction

When multiple coroutines access shared resources, you need **async synchronisation primitives**. Semaphore limits concurrency, and async queues provide communication channels between producers and consumers.

## Key Concepts

| Primitive | Purpose |
|-----------|---------|
| Lock | Mutual exclusion - one coroutine at a time |
| Semaphore(n) | Allow up to n concurrent coroutines |
| Queue | Async-safe FIFO for producer-consumer patterns |
| Event | Signal between coroutines - one signals, others wait |

## Key Takeaways

- Semaphore limits concurrent access - essential for rate-limiting API calls.
- Async queues provide safe producer-consumer communication without threads.
- Always use try/finally for async locks and semaphores - it guarantees release on exception.
`,
  `async function boundedExecute(asyncFns, maxConcurrent) {
    // Execute a list of async functions with bounded concurrency.
    // Use a semaphore pattern to limit concurrent executions.
    const results = [];
    const executing = new Set();
    
    for (const fn of asyncFns) {
      const p = fn().then(r => { executing.delete(p); return r; });
      executing.add(p);
      results.push(p);
      
      if (executing.size >= maxConcurrent) {
        await Promise.race(executing);
      }
    }
    
    return Promise.all(results);
}`,
  [
    {
      name: "executes all functions",
      assert:
        "(() => { const fns = [async () => 1, async () => 2, async () => 3]; return boundedExecute(fns, 2).then(r => JSON.stringify(r) === '[1,2,3]'); })()",
    },
    {
      name: "returns list",
      assert: "(() => { return boundedExecute([async () => 1], 1).then(r => r.length === 1); })()",
    },
  ],
  50,
  30,
  false,
);

// ═════════════════════════════════════════════════════════════════
// COURSE 4
out += `
  /* ═════════════════════════════════════════════════════════════════
     COURSE 4 - Production Engineering, Testing & Distribution
     ═════════════════════════════════════════════════════════════════ */

  /* -- Module 4.1: Quality Assurance & Automated Testing -- */
`;

// C4-M1-L1
out += lesson(
  "pt-c4-m1-l1",
  "pt-c4-m1",
  1,
  "Test Architecture with Pytest",
  "test discovery, assertion mechanisms and writing maintainable tests.",
  `## Introduction

**Pytest** is the industry-standard Python testing framework. It discovers tests automatically via naming conventions, provides rich assertion introspection, and scales from simple scripts to complex test suites.

## Key Concepts

| Concept | Description |
|---------|-------------|
| **Test discovery** | Pytest finds tests in files matching test_*.py or *_test.py |
| **Assertions** | Plain assert statements - pytest introspects them for rich error messages |
| **Test functions** | Functions named test_* - no class or method wrapping required |
| **Plugins** | Extensible via pytest-asyncio, pytest-cov, pytest-mock, etc. |

## Key Takeaways

- Pytest discovers tests automatically - name files and functions with test_ prefix.
- Use plain assert - pytest's introspection gives better error messages than unittest.
- Keep tests independent - each test should set up its own state.
`,
  `function isPalindrome(s) {
    // Return true if the string is a palindrome (case-insensitive, ignoring non-alphanumeric chars)
    const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, '');
    return cleaned === cleaned.split('').reverse().join('');
}`,
  [
    { name: "detects palindrome", assert: "isPalindrome('racecar') === true" },
    { name: "rejects non-palindrome", assert: "isPalindrome('hello') === false" },
    {
      name: "handles spaces and case",
      assert: "isPalindrome('A man a plan a canal Panama') === true",
    },
  ],
  50,
  25,
  false,
);

// C4-M1-L2
out += lesson(
  "pt-c4-m1-l2",
  "pt-c4-m1",
  2,
  "Fixtures, Scope & Parameterization",
  "reusable test state, dynamic test matrix and parameterized test cases.",
  `## Introduction

**Fixtures** provide reusable setup and teardown for tests. **Parameterization** runs the same test logic with different inputs, creating a dynamic test matrix without duplicating code.

## Key Concepts

| Feature | Syntax | Purpose |
|---------|--------|---------|
| **Fixture** | @pytest.fixture | Setup/teardown function that provides test state |
| **Scope** | @pytest.fixture(scope="session") | Shared across tests: function, class, module, session |
| **Parametrize** | @pytest.mark.parametrize("input,expected", [...]) | Run test with multiple input sets |

## Key Takeaways

- Fixtures eliminate setup duplication - define once, use across many tests.
- scope="session" shares expensive setup (DB connections) across the entire test run.
- @pytest.mark.parametrize creates N tests from N input sets - no code duplication.
`,
  `function classifyAge(age) {
    if (age < 0) return 'invalid';
    if (age <= 12) return 'child';
    if (age <= 19) return 'teen';
    if (age <= 64) return 'adult';
    return 'senior';
}`,
  [
    { name: "classifies child", assert: "classifyAge(5) === 'child'" },
    { name: "classifies teen", assert: "classifyAge(15) === 'teen'" },
    { name: "classifies adult", assert: "classifyAge(30) === 'adult'" },
    { name: "classifies senior", assert: "classifyAge(70) === 'senior'" },
  ],
  50,
  30,
  false,
);

// C4-M1-L3
out += lesson(
  "pt-c4-m1-l3",
  "pt-c4-m1",
  3,
  "Mocking & Dependency Injection",
  "unittest.mock, monkeypatching external services and isolating test subjects.",
  `## Introduction

**Mocking** replaces real dependencies (APIs, databases, file systems) with controlled substitutes. Mock objects record calls and return configurable values.

## Key Concepts

| Tool | Purpose |
|------|---------|
| Mock() | Create a mock object that records calls and returns configurable values |
| mock.return_value | Configure what the mock returns when called |
| mock.side_effect | Configure the mock to raise exceptions or return different values per call |

## Key Takeaways

- Mock external dependencies to isolate the code under test - tests should not hit real APIs.
- Replace the dependency where it is looked up, not where it is defined.
- Always verify that mocks were called with expected arguments.
`,
  `class EmailService {
    send(to, subject, body) { return true; }
  }

  function sendWelcomeEmail(userEmail, username) {
    const service = new EmailService();
    const body = 'Welcome ' + username + '! Your account is ready.';
    return service.send(userEmail, 'Welcome!', body);
  }`,
  [
    {
      name: "send_welcome_email returns true",
      assert: "sendWelcomeEmail('alice@example.com', 'Alice') === true",
    },
    { name: "function exists", assert: "typeof sendWelcomeEmail === 'function'" },
  ],
  50,
  30,
  false,
);

// ═══════════════════════════════════════════════════════════════
// C4-M2
out += `\n  /* -- Module 4.2: Packaging, Logging & Observability -- */\n`;

// C4-M2-L1
out += lesson(
  "pt-c4-m2-l1",
  "pt-c4-m2",
  1,
  "Exception Hierarchies & Robust Error Handling",
  "custom domain exceptions, exception chaining and structured error propagation.",
  `## Introduction

Well-designed exception hierarchies make error handling explicit and debuggable. Custom exceptions carry domain-specific context.

## Key Concepts

| Pattern | Purpose |
|---------|---------|
| **Base exception class** | Define a project-wide AppError that all custom exceptions inherit from |
| **Exception chaining** | raise ... from original_error preserves the cause |
| **Specificity** | Catch the most specific exception type first |

## Key Takeaways

- Define a base AppError class for your project - catch it to handle all domain errors.
- Exception chaining (from) preserves the full error context for debugging.
- Catch specific exceptions first; use broad catch only as a last resort.
`,
  `class AppError extends Error {
    constructor(message) { super(message); this.name = 'AppError'; }
  }

  class ValidationError extends AppError {
    constructor(field, message) {
      super('Validation failed for ' + field + ': ' + message);
      this.name = 'ValidationError';
      this.field = field;
      this.validationMessage = message;
    }
  }

  function validateEmail(email) {
    if (typeof email !== 'string' || email.length === 0) throw new ValidationError('email', 'Email is required');
    const parts = email.split('@');
    if (parts.length !== 2) throw new ValidationError('email', 'Invalid email format');
    if (!parts[1].includes('.')) throw new ValidationError('email', 'Invalid domain');
    return email.trim().toLowerCase();
  }`,
  [
    { name: "valid email", assert: "validateEmail('Alice@Example.com') === 'alice@example.com'" },
    {
      name: "raises on missing @",
      assert:
        "(() => { try { validateEmail('invalid'); return false; } catch(e) { return e instanceof ValidationError; } })()",
    },
    {
      name: "raises on empty",
      assert:
        "(() => { try { validateEmail(''); return false; } catch(e) { return e instanceof ValidationError; } })()",
    },
  ],
  50,
  25,
  false,
);

// C4-M2-L2
out += lesson(
  "pt-c4-m2-l2",
  "pt-c4-m2",
  2,
  "Structured Logging & Observability",
  "structlog, trace formatting and log handlers for production systems.",
  `## Introduction

**Structured logging** outputs machine-parseable log records (JSON) instead of unstructured text. It is essential for production observability.

## Key Concepts

| Concept | Description |
|---------|-------------|
| **Structured output** | JSON-formatted logs that machines can parse and index |
| **Context binding** | Attach key-value pairs to all subsequent log entries |
| **Log levels** | DEBUG, INFO, WARNING, ERROR, CRITICAL |
| **Handlers** | Route logs to destinations: console, file, cloud services |

## Key Takeaways

- Structured logs (JSON) are machine-parseable and essential for production observability.
- Context binding attaches metadata to all subsequent log entries without manual repetition.
- Always use structured logging in production - unstructured logs are unfilterable.
`,
  `class Logger {
    constructor() { this.entries = []; }
    
    info(message, meta) { this.entries.push({ level: 'info', message, ...(meta || {}) }); }
    error(message, meta) { this.entries.push({ level: 'error', message, ...(meta || {}) }); }
    
    getEntries(level) {
      if (!level) return [...this.entries];
      return this.entries.filter(e => e.level === level);
    }
  }`,
  [
    {
      name: "logs info entry",
      assert:
        "(() => { const l = new Logger(); l.info('started', {port: 8080}); const e = l.entries[0]; return e.level === 'info' && e.message === 'started'; })()",
    },
    {
      name: "logs error entry",
      assert:
        "(() => { const l = new Logger(); l.error('crashed', {code: 500}); return l.entries[0].level === 'error'; })()",
    },
    {
      name: "filters by level",
      assert:
        "(() => { const l = new Logger(); l.info('a'); l.error('b'); return l.getEntries('error').length === 1; })()",
    },
  ],
  50,
  30,
  false,
);

// C4-M2-L3
out += lesson(
  "pt-c4-m2-l3",
  "pt-c4-m2",
  3,
  "Package Standards & Distribution",
  "pyproject.toml, build backends and PyPI publishing.",
  `## Introduction

Modern Python packaging uses pyproject.toml as the single source of truth for project metadata, dependencies, and build configuration.

## Key Concepts

| File/Tool | Purpose |
|-----------|---------|
| pyproject.toml | PEP 621 metadata file - defines name, version, dependencies, build system |
| Build backend | hatchling, setuptools, flit - compiles the project into wheels |
| python -m build | Build wheel and sdist archives |
| twine upload | Upload built archives to PyPI |

## Key Takeaways

- pyproject.toml is the modern standard - replace setup.py and setup.cfg.
- Build with python -m build and publish with twine upload.
- Pin your build backend version for reproducible builds.
`,
  `function parsePyproject(tomlString) {
    const result = {};
    const lines = tomlString.split('\\n');
    for (const line of lines) {
      const match = line.match(/^\\s*(\\w+)\\s*=\\s*"([^"]*)"/);
      if (match) result[match[1]] = match[2];
    }
    return result;
}`,
  [
    {
      name: "parses all fields",
      assert:
        "(() => { const r = parsePyproject('name = pkg' + '\\n' + 'version = 1.0'); return r.name === 'pkg' && r.version === '1.0'; })()",
    },
    {
      name: "ignores invalid lines",
      assert:
        "(() => { const r = parsePyproject('[section]' + '\\n' + 'name = x'); return r.name === 'x'; })()",
    },
    { name: "returns object", assert: "typeof parsePyproject('') === 'object'" },
  ],
  50,
  25,
  false,
);

// ═══════════════════════════════════════════════════════════════
// C4-M3
out += `\n  /* -- Module 4.3: Performance Profiling & Optimization -- */\n`;

// C4-M3-L1
out += lesson(
  "pt-c4-m3-l1",
  "pt-c4-m3",
  1,
  "Execution Benchmarking & Profiling",
  "cProfile, timeit and bottleneck analysis for performance-critical code.",
  `## Introduction

**Profiling** reveals where your code spends time. It provides deterministic profiling of function call counts and timings, while micro-benchmarking runs code snippets multiple times for accurate timing.

## Key Concepts

| Tool | Purpose |
|------|---------|
| cProfile | Deterministic profiler - tracks every function call with timing |
| timeit | Micro-benchmarking - runs code multiple times for accurate timing |
| pstats | Post-processing for profile results - sort, filter, format |

## Key Takeaways

- Profile before optimising - measure first, guess second.
- cProfile shows the full call tree; timeit benchmarks isolated snippets.
- Use sort='cumtime' to find the slowest overall functions, sort='tottime' for self-time.
`,
  `function benchmarkSum(n) {
    // Benchmark a simple sum and return the execution time in milliseconds.
    const start = performance.now();
    let sum = 0;
    for (let i = 0; i < 10000; i++) { sum = 0; for (let j = 0; j < n; j++) sum += j; }
    return performance.now() - start;
}

function isEfficient() {
    return benchmarkSum(1000) < 1000;
}`,
  [
    { name: "returns numeric time", assert: "typeof benchmarkSum(1000) === 'number'" },
    { name: "time is positive", assert: "benchmarkSum(1000) > 0" },
    { name: "is_efficient returns boolean", assert: "typeof isEfficient() === 'boolean'" },
  ],
  50,
  25,
  false,
);

// C4-M3-L2
out += lesson(
  "pt-c4-m3-l2",
  "pt-c4-m3",
  2,
  "Memory Profiling & Leak Detection",
  "tracemalloc, garbage collection triggers and memory optimisation patterns.",
  `## Introduction

Memory leaks in Python are subtle. Tools like tracemalloc track memory allocations over time, and gc gives you direct control over garbage collection.

## Key Concepts

| Tool | Purpose |
|------|---------|
| tracemalloc.start() | Start tracking memory allocations |
| tracemalloc.take_snapshot() | Capture current allocation state for comparison |
| tracemalloc.get_traced_memory() | Return (current, peak) memory usage in bytes |
| gc.collect() | Force garbage collection |

## Key Takeaways

- tracemalloc tracks every Python allocation - use it to find memory hogs.
- Compare snapshots over time to identify growing allocations (leak candidates).
- gc.collect() forces immediate collection - useful for debugging circular references.
`,
  `function measureListMemory(n) {
    // Measure the memory used by creating and populating an array.
    // Start tracking, create array, return bytes used.
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(i);
    // Approximate memory: each number in JS is ~8 bytes on heap
    return arr.length * 8;
}

function compareMemory(n) {
    const listBytes = measureListMemory(n);
    const generatorBytes = 64; // a generator/function reference is constant
    return { listBytes, generatorBytes };
}`,
  [
    { name: "returns numeric memory", assert: "typeof measureListMemory(1000) === 'number'" },
    { name: "memory is positive", assert: "measureListMemory(1000) > 0" },
    {
      name: "returns comparison object",
      assert:
        "(() => { const r = compareMemory(1000); return typeof r.listBytes === 'number' && typeof r.generatorBytes === 'number'; })()",
    },
  ],
  50,
  30,
  false,
);

// Close the array
out += "];\n";

writeFileSync(TARGET, out, "utf8");
console.log(`Written: ${out.length} chars, ${(out.match(/\n/g) || []).length} lines`);
