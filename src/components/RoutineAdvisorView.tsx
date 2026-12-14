import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Loader2,
  MessageSquare,
  Moon,
  Send,
  ShoppingBag,
  Sparkles,
  Sun,
} from "lucide-react";
import { runDemoRoutineGenerator } from "../data/demoIntelligence.ts";
import {
  askRoutineChatWithEngine,
  generateRoutineWithEngine,
} from "../lib/aiClient.ts";
import { ProductThumb } from "./ProductVisual.tsx";
import type {
  ClimateType,
  EngineMode,
  GeneratedRoutine,
  PrimaryConcern,
  RoutineChatMessage,
  RoutineProfile,
  SkinOrHairType,
} from "../types.ts";

interface RoutineAdvisorViewProps {
  engineMode: EngineMode;
  onAddRoutineToCart?: (productNames: string[]) => void;
}

const SKIN_HAIR_TYPES: SkinOrHairType[] = [
  "Oily / Acne-Prone Skin",
  "Dry / Dehydrated Skin",
  "Combination / Sensitive Skin",
  "Fine / Oily Scalp & Frizz-Prone Hair",
  "Dry Scalp / Hair Fall-Prone",
];

const CONCERNS: PrimaryConcern[] = [
  "Acne & Oil Control",
  "Dullness & Pigmentation",
  "Hair Fall & Frizz",
  "Barrier Hydration",
];

const CLIMATES: ClimateType[] = [
  "Humid / Monsoon",
  "Balanced / Mild",
  "Dry / Air-Conditioned",
];

const QUICK_FOLLOWUP_QUESTIONS = [
  "How do I avoid stickiness in humid weather?",
  "Can I use Vitamin C and BHA together?",
  "How can I keep this routine within my budget?",
];

export function RoutineAdvisorView({
  engineMode,
  onAddRoutineToCart,
}: RoutineAdvisorViewProps) {
  const [profile, setProfile] = useState<RoutineProfile>({
    skinOrHairType: "Oily / Acne-Prone Skin",
    primaryConcern: "Dullness & Pigmentation",
    climate: "Humid / Monsoon",
    budgetInr: 2500,
  });

  const [routine, setRoutine] = useState<GeneratedRoutine>(() =>
    runDemoRoutineGenerator({
      skinOrHairType: "Oily / Acne-Prone Skin",
      primaryConcern: "Dullness & Pigmentation",
      climate: "Humid / Monsoon",
      budgetInr: 2500,
    })
  );
  const [generating, setGenerating] = useState(false);
  const [addedRoutineToBag, setAddedRoutineToBag] = useState(false);

  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState<RoutineChatMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      content:
        "Have a question about when to apply a product or how to adjust for humid weather? Ask right here.",
    },
  ]);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  function updateProfile(updater: (prev: RoutineProfile) => RoutineProfile) {
    setProfile((prev) => {
      const next = updater(prev);
      setRoutine(runDemoRoutineGenerator(next));
      return next;
    });
  }

  async function handleGenerateRoutine() {
    setGenerating(true);
    const result = await generateRoutineWithEngine(engineMode, profile);
    setRoutine(result.data);
    setGenerating(false);
  }

  async function handleAskChat(questionText?: string) {
    const q = (questionText ?? chatInput).trim();
    if (!q || chatLoading) return;

    const userMsg: RoutineChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!questionText) setChatInput("");
    setChatLoading(true);

    const res = await askRoutineChatWithEngine(engineMode, q, profile, routine);
    setChatLoading(false);

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: res.data,
      },
    ]);
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
      {/* Left Column: Customer Preferences + Follow-up Chat */}
      <div className="space-y-6 xl:col-span-4">
        <section className="glass-surface rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-800/80">
            <h2 className="text-lg font-semibold text-slate-100">
              Your Skin &amp; Hair Details
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose your skin or hair type, main goal, weather, and budget
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="profile-type"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Skin or Hair Type
              </label>
              <select
                id="profile-type"
                value={profile.skinOrHairType}
                onChange={(e) =>
                  updateProfile((p) => ({
                    ...p,
                    skinOrHairType: e.target.value as SkinOrHairType,
                  }))
                }
                className="w-full rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                {SKIN_HAIR_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300 mb-1.5">
                Main Concern
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
                {CONCERNS.map((concern) => {
                  const active = profile.primaryConcern === concern;
                  return (
                    <button
                      key={concern}
                      type="button"
                      onClick={() =>
                        updateProfile((p) => ({ ...p, primaryConcern: concern }))
                      }
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/50"
                          : "bg-slate-900/70 text-slate-300 border border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      {concern}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300 mb-1.5">
                Weather / Humidity
              </span>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-900/80 p-1 border border-slate-800">
                {CLIMATES.map((clim) => {
                  const active = profile.climate === clim;
                  const shortLabel = clim.split(" / ")[0];
                  return (
                    <button
                      key={clim}
                      type="button"
                      onClick={() => updateProfile((p) => ({ ...p, climate: clim }))}
                      className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                        active
                          ? "bg-indigo-600 text-white"
                          : "text-slate-400 hover:text-slate-100"
                      }`}
                      title={clim}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="budget-slider" className="font-medium text-slate-300">
                  Your Budget
                </label>
                <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                  ₹{profile.budgetInr.toLocaleString()}
                </span>
              </div>
              <input
                id="budget-slider"
                type="range"
                min={1200}
                max={4000}
                step={100}
                value={profile.budgetInr}
                onChange={(e) =>
                  updateProfile((p) => ({ ...p, budgetInr: Number(e.target.value) }))
                }
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono tabular-nums mt-1">
                <span>₹1,200</span>
                <span>₹4,000</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateRoutine}
              disabled={generating}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {generating ? "Creating Routine..." : "Build My Routine"}
            </button>
          </div>
        </section>

        {/* Follow-Up Questions Box */}
        <section className="glass-surface rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-indigo-400" />
              <h3 className="text-sm font-semibold text-slate-100">
                Ask a Quick Question
              </h3>
            </div>
          </div>

          <div ref={chatScrollRef} className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-lg px-3.5 py-2.5 text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-indigo-600/25 border border-indigo-500/30 text-slate-100 ml-6"
                    : "bg-slate-900/80 border border-slate-800 text-slate-300 mr-4"
                }`}
              >
                {msg.content}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_FOLLOWUP_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleAskChat(q)}
                className="text-left text-[11px] text-indigo-300 bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 rounded-md px-2.5 py-1 transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskChat();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask anything about your routine..."
              className="flex-1 rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              aria-label="Send question"
              className="inline-flex items-center justify-center rounded-lg bg-indigo-600 p-2 text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {chatLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        </section>
      </div>

      {/* Right Column: Morning & Night Routine + Care Tips */}
      <div className="space-y-6 xl:col-span-8">
        <section className="glass-surface rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div>
              <h2 className="text-lg font-semibold text-slate-100">
                Your Daily Care Plan
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>{profile.skinOrHairType}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.primaryConcern}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.climate}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="text-right">
                <p className="text-xs text-slate-400">Estimated Total</p>
                <p className="font-mono text-2xl font-semibold text-slate-100 tabular-nums">
                  ₹{routine.totalEstimatedInr.toLocaleString()}
                </p>
                <p className="text-xs text-emerald-400">
                  {routine.totalEstimatedInr <= profile.budgetInr
                    ? `Fits within ₹${profile.budgetInr.toLocaleString()} budget`
                    : "Complete recommended set"}
                </p>
              </div>

              {onAddRoutineToCart && (
                <button
                  type="button"
                  onClick={() => {
                    const names = [
                      ...new Set([
                        ...routine.amRoutine.map((s) => s.productName),
                        ...routine.pmRoutine.map((s) => s.productName),
                      ]),
                    ];
                    onAddRoutineToCart(names);
                    setAddedRoutineToBag(true);
                    setTimeout(() => setAddedRoutineToBag(false), 2000);
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    addedRoutineToBag
                      ? "bg-emerald-600"
                      : "bg-indigo-600 hover:bg-indigo-500"
                  }`}
                >
                  {addedRoutineToBag ? (
                    <>
                      <Check className="h-4 w-4" />
                      Added Routine to Bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Add Complete Routine to Bag
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <p className="mt-4 text-xs text-indigo-200 leading-relaxed">
            <strong className="font-semibold text-slate-100">Weather Tip:</strong>{" "}
            {routine.climateAdjustment}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Morning Routine */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <Sun className="h-4 w-4 text-amber-300" />
                <h3 className="text-sm font-semibold text-slate-100">
                  Morning Routine
                </h3>
              </div>
              <div className="divide-y divide-slate-800/70">
                {routine.amRoutine.map((step) => (
                  <div key={`am-${step.step}-${step.productName}`} className="py-3.5 first:pt-1 flex items-start gap-3">
                    <ProductThumb productName={step.productName} sizeClass="h-12 w-12 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-indigo-300">
                          Step {step.step} · {step.category}
                        </span>
                        <span className="font-mono text-xs text-slate-300 tabular-nums">
                          ₹{step.priceInr}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-100">
                        {step.productName}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Key ingredient: {step.activeIngredient}
                      </p>
                      <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                        {step.usageNote}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Night Routine */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <Moon className="h-4 w-4 text-indigo-300" />
                <h3 className="text-sm font-semibold text-slate-100">
                  Night Routine
                </h3>
              </div>
              <div className="divide-y divide-slate-800/70">
                {routine.pmRoutine.map((step) => (
                  <div key={`pm-${step.step}-${step.productName}`} className="py-3.5 first:pt-1 flex items-start gap-3">
                    <ProductThumb productName={step.productName} sizeClass="h-12 w-12 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-indigo-300">
                          Step {step.step} · {step.category}
                        </span>
                        <span className="font-mono text-xs text-slate-300 tabular-nums">
                          ₹{step.priceInr}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-100">
                        {step.productName}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Key ingredient: {step.activeIngredient}
                      </p>
                      <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                        {step.usageNote}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Ingredient Tips & Safety Notes */}
        <section className="glass-surface rounded-xl p-6">
          <div className="pb-4 border-b border-slate-800/80">
            <h3 className="text-base font-semibold text-slate-100">
              Helpful Usage &amp; Mixing Tips
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Simple reminders so ingredients work gently without irritating your skin or scalp
            </p>
          </div>

          <div className="mt-4 divide-y divide-slate-800/70">
            {routine.synergyAndConflictNotes.map((note) => {
              const icon =
                note.severity === "Caution" ? (
                  <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                ) : note.severity === "Synergy" ? (
                  <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Sparkles className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                );

              const friendlySeverity =
                note.severity === "Caution"
                  ? "Use Carefully"
                  : note.severity === "Synergy"
                    ? "Works Well Together"
                    : "Weather Tip";

              return (
                <div key={note.title} className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3">
                  {icon}
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-100">{note.title}</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span
                        className={
                          note.severity === "Caution"
                            ? "text-amber-300"
                            : note.severity === "Synergy"
                              ? "text-emerald-400"
                              : "text-indigo-300"
                        }
                      >
                        {friendlySeverity}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                      {note.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
