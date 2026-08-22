import type { Lesson } from "@/data/curriculum";

export type LessonGuide = {
  duration: string;
  whyItMatters: string;
  explain: string[];
  exampleTitle: string;
  exampleCode: string;
  walkthrough: string[];
  checkpoint: { question: string; options: string[]; answer: number; explanation: string };
};

const javascript = {
  duration: "6 min",
  exampleCode: `function solve(input) {\n  // 1. Validate the contract and its edge cases\n  // 2. Apply one small, readable transformation\n  // 3. Return the result without mutating input\n}`,
};

const python = {
  duration: "6 min",
  exampleCode: `def solve(input):\n    # 1. Validate the contract and its edge cases\n    # 2. Apply one small, readable transformation\n    # 3. Return the result without mutating input\n    pass`,
};

const guides: Record<string, Omit<LessonGuide, "duration"> & { duration?: string }> = {
  "t1-m1-l1": {
    whyItMatters:
      "Every API, calculation, and concurrent worker starts with values flowing through functions. Clear types make those flows predictable before a bug reaches production.",
    explain: [
      "A function is a named recipe: it receives input, does one focused job, and returns an output.",
      "An accumulator starts with the identity value for an operation. For addition, that value is 0, so an empty list naturally returns 0.",
      "A pure function does not change its input or depend on hidden state. That makes it easier to test, reuse, and parallelise later in Go.",
    ],
    exampleTitle: "A safe sum has an honest starting value",
    exampleCode: `function total(numbers) {\n  let result = 0;\n  for (const number of numbers) result += number;\n  return result;\n}`,
    walkthrough: [
      "Start at 0 because adding 0 changes nothing.",
      "Visit each number exactly once.",
      "Return the accumulated value; do not mutate the input list.",
    ],
    checkpoint: {
      question: "What should a sum function return for an empty list?",
      options: ["undefined", "0", "An error"],
      answer: 1,
      explanation:
        "0 is the identity value for addition, so it is the predictable result for no numbers.",
    },
  },
  "t1-m1-l2": {
    whyItMatters:
      "Defensive bounds checks turn vague runtime failures into a clear contract that callers can rely on.",
    explain: [
      "An index identifies a position, beginning at 0.",
      "For a list of length n, valid indexes are 0 through n − 1.",
      "Check both sides of the range before reading; negative indexes are not valid in Go-style access.",
    ],
    exampleTitle: "Guard the boundary before accessing data",
    exampleCode: `function at(list, index) {\n  if (index < 0 || index >= list.length) return "out of range";\n  return list[index];\n}`,
    walkthrough: [
      "Reject negative positions first.",
      "Reject indexes equal to or larger than the list length.",
      "Only read from the list after both checks pass.",
    ],
    checkpoint: {
      question: "Which index is the last valid index of a three-item list?",
      options: ["3", "2", "1"],
      answer: 1,
      explanation: "Indexes begin at 0, so a list with three items ends at index 2.",
    },
  },
  "t1-m2-l1": {
    whyItMatters:
      "Sharing mutable data accidentally is a common source of production bugs, especially once work becomes concurrent.",
    explain: [
      "A shallow copy duplicates only the outer object; nested objects are still shared.",
      "A deep copy duplicates the nested data you plan to mutate.",
      "Choose copy versus share deliberately: copying protects isolation, while sharing can be useful when it is immutable.",
    ],
    exampleTitle: "Nested objects need independent nested copies",
    exampleCode: `const original = { settings: { theme: "dark" } };\nconst copied = structuredClone(original);\ncopied.settings.theme = "light";\n// original.settings.theme is still "dark"`,
    walkthrough: [
      "The outer object is copied.",
      "The nested settings object is also copied.",
      "Changing the copy cannot change the original.",
    ],
    checkpoint: {
      question: "Why is `{ ...original }` not enough for nested data?",
      options: ["It changes types", "It still shares nested objects", "It is slower"],
      answer: 1,
      explanation: "Spread syntax copies the outer level only; nested references remain shared.",
    },
  },
  "t2-m1-l1": {
    whyItMatters:
      "Python is dynamically typed, but reliable backend code still makes input and output expectations explicit through small, testable functions.",
    explain: [
      "A list is an ordered collection; a function can iterate through it one item at a time.",
      "Use 0 as the accumulator for addition, which also handles an empty list without a special case.",
      "Returning a value makes a function composable; printing is useful for inspection but is not its result.",
    ],
    exampleTitle: "Build a total one item at a time",
    exampleCode: `def total(numbers):\n    result = 0\n    for number in numbers:\n        result += number\n    return result`,
    walkthrough: [
      "Create result before the loop.",
      "Add every item to result.",
      "Return after the loop completes.",
    ],
    checkpoint: {
      question: "Why begin the accumulator at 0?",
      options: ["It is the identity for addition", "Python requires it", "Lists start at 0"],
      answer: 0,
      explanation: "Adding zero does not affect the result, including when there are no values.",
    },
  },
  "t2-m1-l2": {
    whyItMatters:
      "Python allows negative indexes, but APIs often need a stricter contract. Making that choice explicit avoids surprising callers.",
    explain: [
      "Python normally treats -1 as the last item.",
      "This exercise deliberately defines negatives as invalid, so check them before indexing.",
      "A clear sentinel result gives callers a stable response instead of an unexpected exception.",
    ],
    exampleTitle: "Implement the contract, not the language default",
    exampleCode: `def at(items, index):\n    if index < 0 or index >= len(items):\n        return "out of range"\n    return items[index]`,
    walkthrough: [
      "Guard negative indexes explicitly.",
      "Use len(items) for the upper bound.",
      "Return the item only within the accepted range.",
    ],
    checkpoint: {
      question: "What does Python normally return for items[-1]?",
      options: ["The first item", "The last item", "An error"],
      answer: 1,
      explanation:
        "Negative indexes count from the end in Python, which is why this drill must guard them.",
    },
  },
};

function defaultGuide(lesson: Lesson): LessonGuide {
  const language = lesson.language === "python" ? python : javascript;
  const task = lesson.contentMd.match(/Implement\s+`?([^`\s(]+)/i)?.[1] ?? "the required function";
  return {
    duration: language.duration,
    whyItMatters:
      "This is a production-shaped building block. Learn the contract first, then prove your implementation against examples and edge cases.",
    explain: [
      `Read ${task}'s inputs and output as a contract before choosing an implementation.`,
      "Start with the smallest correct version, then account for the boundary conditions in the specification.",
      "Use the visible cases to check understanding; the gated drill also tests whether your solution generalises.",
    ],
    exampleTitle: "A small, testable implementation pattern",
    exampleCode: language.exampleCode,
    walkthrough: [
      "Name the input and expected output.",
      "Keep one responsibility per function.",
      "Check boundary conditions before calling the work complete.",
    ],
    checkpoint: {
      question: "What should you establish before writing a solution?",
      options: ["The input/output contract", "The hidden tests", "The fastest syntax"],
      answer: 0,
      explanation:
        "A precise contract guides the implementation and makes edge cases easier to spot.",
    },
  };
}

export function getLessonGuide(lesson: Lesson): LessonGuide {
  const guide = guides[lesson.id];
  const fallback = defaultGuide(lesson);
  return guide
    ? { ...fallback, ...guide, duration: guide.duration ?? fallback.duration }
    : fallback;
}
