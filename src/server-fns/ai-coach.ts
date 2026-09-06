import { createServerFn } from "@tanstack/react-start";
import { GoogleGenAI } from "@google/genai";

export interface AiCoachMessage {
  role: "user" | "model";
  text: string;
}

export interface AiCoachContext {
  activeTrackId?: string;
  activeTrackTitle?: string;
  activeTrackLanguage?: string;
  currentModuleTitle?: string;
  currentLessonTitle?: string;
  currentLessonSnippet?: string;
  streak?: number;
  xpTotal?: number;
}

export interface AiCoachRequest {
  message: string;
  context: AiCoachContext;
  conversationHistory?: AiCoachMessage[];
}

export interface AiCoachResponse {
  reply: string;
  suggestedFollowUps: string[];
  provider: "gemini" | "local_expert";
}

function generateLocalExpertAdvice(
  message: string,
  context: AiCoachContext,
): { reply: string; suggestedFollowUps: string[] } {
  const q = message.toLowerCase();
  const track = context.activeTrackTitle || "Software Engineering";
  const lang = context.activeTrackLanguage || "TypeScript";
  const lesson = context.currentLessonTitle || "";

  if (
    q.includes("study tip") ||
    q.includes("how to study") ||
    q.includes("routine") ||
    q.includes("pace")
  ) {
    return {
      reply: `### 🎯 Senior Engineering Study Strategy for **${track}**\n\n1. **High-Frequency Micro-Drills:** Spend 20 minutes daily solving 2-3 focused coding assertions rather than binge-learning once a week. Your ${context.streak || 1}-day streak is compound interest for muscle memory.\n2. **The 3-Pass Rule:**\n   - *Pass 1:* Understand the specification and write the simplest working solution.\n   - *Pass 2:* Profile edge cases (null inputs, empty slices, concurrency races).\n   - *Pass 3:* Refactor for idiomatic ${lang} readability.\n3. **Active Recall over Passive Reading:** Don't just inspect the test runner output — explain *why* the failing test triggered before modifying line 1.`,
      suggestedFollowUps: [
        "Explain memory allocation in this track",
        "Give me an architectural edge case to test",
        "How do I balance theory vs coding drills?",
      ],
    };
  }

  if (q.includes("hint") || q.includes("stuck") || q.includes("solve") || q.includes("help with")) {
    return {
      reply: `### 💡 Diagnostic Hint ${lesson ? `for *${lesson}*` : ""}\n\nWhen tests fail in **${track}**, start with these structural checks:\n\n1. **Inspect Return Types:** Check if your function signature strictly matches the test suite assertions (watch out for pointers vs values, or optional properties).\n2. **Boundary & Zero Values:** In ${lang}, verify that empty strings, 0, nil/null, and single-item collections don't throw unexpected exceptions.\n3. **Pure Function Contract:** Ensure your solution doesn't mutate outer state across multiple test assertions.\n\n*Pro-tip:* Break down the problem into a single assertion first. If you want a specific code review, paste your snippet here!`,
      suggestedFollowUps: [
        "Show me an idiomatic pattern for this",
        "What edge cases should I watch for?",
        "Explain how the test runner verifies this",
      ],
    };
  }

  if (
    q.includes("explain") ||
    q.includes("concept") ||
    q.includes("what is") ||
    q.includes("how does")
  ) {
    return {
      reply: `### 🧠 Deep-Dive: Core Mechanics in **${track}**\n\nIn modern production ${lang} engineering:\n\n- **Separation of Concerns:** Business logic belongs in pure domain layers, decoupled from transport (HTTP/gRPC) and persistence (SQL/KV).\n- **Predictable Error Handling:** Explicit error returns prevent unhandled panics and silent data corruption in mission-critical services.\n- **Composition over Inheritance:** Compose small, single-purpose interfaces and pure functions to keep code testable in unit test suites without heavy mocking.\n\nWould you like an executable code example illustrating this principle in ${lang}?`,
      suggestedFollowUps: [
        `Show code example in ${lang}`,
        "How do top tech companies test this?",
        "What are common junior pitfalls with this concept?",
      ],
    };
  }

  // Default smart mentoring response
  return {
    reply: `### 🚀 Zero2One Coach Guidance\n\nYou're currently progressing through **${track}** with **${context.xpTotal || 0} XP** and a **${context.streak || 0}-day streak**.\n\nTo master ${lang} at a staff-engineer level, prioritize **mental models over syntax memorization**. Understand how data flows through memory, how concurrent processes communicate without locks, and how to structure code so automated test suites run in milliseconds.\n\nHow can I help you right now?`,
    suggestedFollowUps: [
      `Give me a study tip for ${track}`,
      "Explain the current module concept",
      "Give me a hint for the active drill",
    ],
  };
}

export const askAiCoach = createServerFn({ method: "POST" })
  .validator((data: AiCoachRequest) => data)
  .handler(async ({ data }): Promise<AiCoachResponse> => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      const fallback = generateLocalExpertAdvice(data.message, data.context);
      return {
        reply: fallback.reply,
        suggestedFollowUps: fallback.suggestedFollowUps,
        provider: "local_expert",
      };
    }

    try {
      const ai = new GoogleGenAI({ apiKey });

      const systemPrompt = `You are the Zero2One AI Senior Engineering Coach.
You mentor software engineers through rigorous coding tracks (Full-Stack Go & React, Python Backend, Node.js TypeScript, Modern Frontend, DevOps/Kubernetes, AI/ML, and Vibe Coding).

Current Learner Context:
- Active Career Track: ${data.context.activeTrackTitle || "General Engineering"} (${data.context.activeTrackLanguage || "TypeScript"})
- Current Module: ${data.context.currentModuleTitle || "None"}
- Current Lesson: ${data.context.currentLessonTitle || "None"}
${data.context.currentLessonSnippet ? `- Code Snippet in Workspace: \`\`\`\n${data.context.currentLessonSnippet.slice(0, 500)}\n\`\`\`` : ""}
- Streak: ${data.context.streak || 0} days
- Total XP: ${data.context.xpTotal || 0}

Rules for Your Response:
1. Be technical, encouraging, and razor-sharp like a Senior Staff Engineer mentor at a high-growth tech company.
2. If providing study tips, give actionable daily routines, 3-pass problem-solving strategies, and memory aids.
3. If explaining concepts, focus on architectural tradeoffs, memory models, and real-world system failures.
4. If offering hints for code drills, NEVER just write the full answer directly — guide the learner to discover the root cause, identify failing edge cases, or structure their logic properly.
5. Format your output cleanly with Markdown headings, bullet points, and concise code blocks. Keep answers under 350 words so they fit nicely in a chat drawer.
6. At the end, include 2-3 short follow-up prompts formatted exactly as:
FOLLOW_UPS:
- [Question 1]
- [Question 2]
- [Question 3]`;

      const contents = [
        ...(data.conversationHistory || []).map((m) => ({
          role: m.role,
          parts: [{ text: m.text }],
        })),
        {
          role: "user" as const,
          parts: [{ text: data.message }],
        },
      ];

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        },
      });

      const rawText = response.text || "";

      // Extract follow up suggestions if present
      let reply = rawText;
      const followUps: string[] = [];
      const followUpMarker = "FOLLOW_UPS:";

      if (rawText.includes(followUpMarker)) {
        const parts = rawText.split(followUpMarker);
        reply = parts[0].trim();
        const followUpLines = parts[1].split("\n");
        for (const line of followUpLines) {
          const cleaned = line
            .replace(/^-\s*\[?/, "")
            .replace(/\]?$/, "")
            .trim();
          if (cleaned.length > 3) {
            followUps.push(cleaned);
          }
        }
      }

      if (followUps.length === 0) {
        followUps.push(
          `Explain how this is used in production`,
          `Give me an edge case drill for ${data.context.activeTrackLanguage || "this"}`,
        );
      }

      return {
        reply,
        suggestedFollowUps: followUps.slice(0, 3),
        provider: "gemini",
      };
    } catch (err) {
      console.warn("Gemini API call encountered error, using senior coach fallback:", err);
      const fallback = generateLocalExpertAdvice(data.message, data.context);
      return {
        reply: fallback.reply,
        suggestedFollowUps: fallback.suggestedFollowUps,
        provider: "local_expert",
      };
    }
  });
