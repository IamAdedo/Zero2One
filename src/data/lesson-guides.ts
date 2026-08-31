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

const htmlGuide: Omit<LessonGuide, "duration"> = {
  whyItMatters:
    "HTML is the foundation of every web application. Correct document structure ensures cross-browser compatibility, proper SEO indexing, and screen reader accessibility from the very first line of markup.",
  explain: [
    "Every HTML document starts with a DOCTYPE declaration that triggers standards mode in the browser.",
    "The lang attribute on <html> tells screen readers which language to use for pronunciation.",
    "Charset must be the first tag in <head> to prevent encoding-based security issues.",
  ],
  exampleTitle: "A minimal valid HTML document",
  exampleCode: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>My Page</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>`,
  walkthrough: [
    "Start with <!DOCTYPE html> — no leading spaces, no quotes around html.",
    "Set lang='en' (or appropriate BCP 47 language tag).",
    "Place charset before title to prevent charset-switching attacks.",
  ],
  checkpoint: {
    question: "What happens if you omit the DOCTYPE declaration?",
    options: [
      "Nothing, browsers handle it fine",
      "Browser enters quirks mode",
      "Page won't load at all",
      "JavaScript stops working",
    ],
    answer: 1,
    explanation:
      "Without DOCTYPE, browsers use quirks mode which applies legacy rendering rules and breaks modern CSS layouts.",
  },
};

const semanticGuide: Omit<LessonGuide, "duration"> = {
  whyItMatters:
    "Semantic elements communicate content meaning to browsers, search engines, and assistive technologies — enabling better SEO rankings and screen reader navigation without any extra JavaScript.",
  explain: [
    "<header> wraps introductory content or navigational aids for its nearest sectioning ancestor.",
    "<main> represents the dominant content — there should be exactly one per page.",
    "<article> holds self-contained content that could be independently syndicated (blog post, news story).",
  ],
  exampleTitle: "A semantic blog layout",
  exampleCode: `<article>\n  <header>\n    <h1>Understanding Semantic HTML</h1>\n    <time datetime="2025-01-15">Jan 15, 2025</time>\n  </header>\n  <section>\n    <p>Semantic elements describe meaning, not appearance.</p>\n  </section>\n  <footer>\n    <p>Written by Ada Lovelace</p>\n  </footer>\n</article>`,
  walkthrough: [
    "Wrap the headline and date in <header> inside the article.",
    "Each thematic section gets its own <section> with a heading.",
    "The author byline goes in <footer> scoped to the article.",
  ],
  checkpoint: {
    question: "How many <main> elements should a page have?",
    options: [
      "As many as needed",
      "Exactly one",
      "Two: desktop and mobile",
      "Zero, use div instead",
    ],
    answer: 1,
    explanation:
      "The spec mandates a single <main> element per page so screen readers can jump directly to primary content.",
  },
};

const formsGuide: Omit<LessonGuide, "duration"> = {
  whyItMatters:
    "Forms are the primary data collection interface on the web. Built-in HTML5 validation reduces JavaScript, proper labelling enables accessibility, and correct input types improve mobile UX.",
  explain: [
    "Every input must be associated with a <label> using the for/id pattern or by wrapping the input inside the label.",
    "Use input type='email' to trigger native email validation and mobile keyboard layout.",
    "The required attribute provides immediate validation without JavaScript.",
  ],
  exampleTitle: "A properly labelled form field",
  exampleCode: `<form>\n  <fieldset>\n    <legend>Account Details</legend>\n    <label for="email">Email Address</label>\n    <input id="email" type="email" required\n           placeholder="you@example.com">\n  </fieldset>\n</form>`,
  walkthrough: [
    "<fieldset> groups related inputs; <legend> provides the group label.",
    "The for attribute on <label> must match the id on <input>.",
    "type='email' and required work together for native validation.",
  ],
  checkpoint: {
    question: "Why should placeholder text never replace a label?",
    options: [
      "It looks unprofessional",
      "It disappears when the user starts typing",
      "It slows down the page",
      "Browsers don't support it",
    ],
    answer: 1,
    explanation:
      "Placeholders vanish on input, leaving no visible label for the field. Labels must always be visible and associated.",
  },
};

const a11yGuide: Omit<LessonGuide, "duration"> = {
  whyItMatters:
    "Over 1 billion people live with disabilities. Accessible HTML ensures your application works for everyone — screen reader users, keyboard navigators, and people with motor or cognitive impairments.",
  explain: [
    "ARIA attributes supplement native HTML when semantics are insufficient — but native elements always come first.",
    "aria-label provides an accessible name when visible text is insufficient (e.g., icon-only buttons).",
    "tabindex values greater than 0 disrupt natural keyboard flow — only use 0 or -1.",
  ],
  exampleTitle: "An icon-only button with proper ARIA",
  exampleCode: `<button aria-label="Close dialog" type="button">\n  <svg aria-hidden="true" focusable="false">\n    <path d="M18 6L6 18M6 6l12 12"/>\n  </svg>\n</button>`,
  walkthrough: [
    "The button gets aria-label so screen readers announce its purpose.",
    "The SVG icon is marked aria-hidden='true' because it is decorative.",
    "focusable='false' prevents the SVG from receiving keyboard focus in IE.",
  ],
  checkpoint: {
    question: "What is the first rule of ARIA?",
    options: [
      "Use ARIA on every element",
      "Don't use ARIA if a native HTML element works",
      "ARIA is only for screen readers",
      "ARIA replaces semantic HTML",
    ],
    answer: 1,
    explanation:
      "Native HTML elements provide semantics and keyboard behavior for free. ARIA should only supplement when native elements cannot express the required role.",
  },
};

const guides: Record<string, Omit<LessonGuide, "duration"> & { duration?: string }> = {
  "t8-m1-l1": { duration: "7 min", ...htmlGuide },
  "t8-m2-l1": { duration: "7 min", ...semanticGuide },
  "t8-m6-l1": { duration: "7 min", ...formsGuide },
  "t8-m8-l1": { duration: "8 min", ...a11yGuide },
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
