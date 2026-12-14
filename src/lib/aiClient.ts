import {
  runDemoReviewAnalysis,
  runDemoRoutineChat,
  runDemoRoutineGenerator,
  runDemoSkinAdvisorChat,
  runDemoSupportDraft,
} from "../data/demoIntelligence.ts";
import type {
  EngineMode,
  GeneratedRoutine,
  ReplyTone,
  ReviewAnalysis,
  RoutineProfile,
  SkinChatRecommendation,
  SupportTicket,
} from "../types.ts";

export interface EngineResult<T> {
  data: T;
  usedSource: "gemini" | "demo";
}

let liveCooldownUntil = 0;

function shouldBypassLiveTemporarily(): boolean {
  return Date.now() < liveCooldownUntil;
}

function noteLiveErrorStatus(status: number) {
  if (status === 403 || status === 503 || status === 400) {
    liveCooldownUntil = Date.now() + 60_000;
  }
}

export async function checkServerGeminiReady(): Promise<boolean> {
  try {
    const res = await fetch("/api/health");
    if (!res.ok) return false;
    const json = (await res.json()) as { hasApiKey?: boolean };
    return Boolean(json.hasApiKey);
  } catch {
    return false;
  }
}

export async function analyzeReviewWithEngine(
  mode: EngineMode,
  reviewText: string,
  productName: string
): Promise<EngineResult<ReviewAnalysis>> {
  if (mode === "demo" || shouldBypassLiveTemporarily()) {
    return {
      data: runDemoReviewAnalysis(reviewText),
      usedSource: "demo",
    };
  }

  try {
    const res = await fetch("/api/analyze-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewText, productName }),
    });
    const payload = await res.json();
    if (!res.ok) {
      noteLiveErrorStatus(res.status);
      return {
        data: runDemoReviewAnalysis(reviewText),
        usedSource: "demo",
      };
    }
    return { data: payload.analysis as ReviewAnalysis, usedSource: "gemini" };
  } catch {
    return {
      data: runDemoReviewAnalysis(reviewText),
      usedSource: "demo",
    };
  }
}

export async function generateRoutineWithEngine(
  mode: EngineMode,
  profile: RoutineProfile
): Promise<EngineResult<GeneratedRoutine>> {
  if (mode === "demo" || shouldBypassLiveTemporarily()) {
    return {
      data: runDemoRoutineGenerator(profile),
      usedSource: "demo",
    };
  }

  try {
    const res = await fetch("/api/generate-routine", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    const payload = await res.json();
    if (!res.ok) {
      noteLiveErrorStatus(res.status);
      return {
        data: runDemoRoutineGenerator(profile),
        usedSource: "demo",
      };
    }
    return { data: payload.routine as GeneratedRoutine, usedSource: "gemini" };
  } catch {
    return {
      data: runDemoRoutineGenerator(profile),
      usedSource: "demo",
    };
  }
}

export async function askRoutineChatWithEngine(
  mode: EngineMode,
  question: string,
  profile: RoutineProfile,
  routineContext: GeneratedRoutine
): Promise<EngineResult<string>> {
  if (mode === "demo" || shouldBypassLiveTemporarily()) {
    return {
      data: runDemoRoutineChat(question, profile, routineContext),
      usedSource: "demo",
    };
  }

  try {
    const res = await fetch("/api/routine-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, profile, routineContext }),
    });
    const payload = await res.json();
    if (!res.ok) {
      noteLiveErrorStatus(res.status);
      return {
        data: runDemoRoutineChat(question, profile, routineContext),
        usedSource: "demo",
      };
    }
    return { data: String(payload.reply || ""), usedSource: "gemini" };
  } catch {
    return {
      data: runDemoRoutineChat(question, profile, routineContext),
      usedSource: "demo",
    };
  }
}

export async function draftSupportReplyWithEngine(
  mode: EngineMode,
  ticket: SupportTicket,
  tone: ReplyTone
): Promise<EngineResult<string>> {
  if (mode === "demo" || shouldBypassLiveTemporarily()) {
    return {
      data: runDemoSupportDraft(ticket, tone),
      usedSource: "demo",
    };
  }

  try {
    const res = await fetch("/api/draft-reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket, tone }),
    });
    const payload = await res.json();
    if (!res.ok) {
      noteLiveErrorStatus(res.status);
      return {
        data: runDemoSupportDraft(ticket, tone),
        usedSource: "demo",
      };
    }
    return { data: String(payload.draft || ""), usedSource: "gemini" };
  } catch {
    return {
      data: runDemoSupportDraft(ticket, tone),
      usedSource: "demo",
    };
  }
}

export async function askSkinAdvisorChatbotWithEngine(
  mode: EngineMode,
  input: {
    message: string;
    imageBase64?: string;
    imageMimeType?: string;
  }
): Promise<EngineResult<SkinChatRecommendation>> {
  const hasImage = Boolean(input.imageBase64);

  if (mode === "demo" || shouldBypassLiveTemporarily()) {
    return {
      data: runDemoSkinAdvisorChat(input.message, hasImage),
      usedSource: "demo",
    };
  }

  try {
    const res = await fetch("/api/skin-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const payload = await res.json();
    if (!res.ok) {
      noteLiveErrorStatus(res.status);
      return {
        data: runDemoSkinAdvisorChat(input.message, hasImage),
        usedSource: "demo",
      };
    }
    return {
      data: payload.recommendation as SkinChatRecommendation,
      usedSource: "gemini",
    };
  } catch {
    return {
      data: runDemoSkinAdvisorChat(input.message, hasImage),
      usedSource: "demo",
    };
  }
}
