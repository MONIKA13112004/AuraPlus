import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { SAMPLE_REVIEWS } from "../data/demoIntelligence.ts";
import { PRODUCTS_CATALOG } from "../data/catalog.ts";
import { analyzeReviewWithEngine } from "../lib/aiClient.ts";
import { ProductThumb } from "./ProductVisual.tsx";
import type {
  CustomerReview,
  EngineMode,
  IssueCategory,
  ReviewAnalysis,
  SentimentLabel,
} from "../types.ts";

interface CxPulseViewProps {
  reviews: CustomerReview[];
  onAddReview: (review: CustomerReview) => void;
  engineMode: EngineMode;
  onExportJson: () => void;
}

const PORTFOLIO_PRODUCTS = PRODUCTS_CATALOG.map((p) => p.name);

const CATEGORIES: IssueCategory[] = [
  "Product Efficacy",
  "Texture/Fragrance",
  "Delivery/Packaging",
  "Customer Support",
];

const CATEGORY_FRIENDLY_NAME: Record<IssueCategory, string> = {
  "Product Efficacy": "Product Results",
  "Texture/Fragrance": "Feel & Scent",
  "Delivery/Packaging": "Delivery & Packaging",
  "Customer Support": "Customer Care",
};

const SENTIMENT_FRIENDLY_NAME: Record<SentimentLabel, string> = {
  Positive: "Happy",
  "Neutral/Mixed": "Mixed",
  Negative: "Unhappy",
};

export function CxPulseView({
  reviews,
  onAddReview,
  engineMode,
  onExportJson,
}: CxPulseViewProps) {
  const [reviewInput, setReviewInput] = useState(SAMPLE_REVIEWS[0].text);
  const [selectedProduct, setSelectedProduct] = useState(SAMPLE_REVIEWS[0].productName);
  const [analyzing, setAnalyzing] = useState(false);
  const [latestResult, setLatestResult] = useState<ReviewAnalysis | null>(null);

  const [sentimentFilter, setSentimentFilter] = useState<"All" | SentimentLabel>("All");
  const [categoryFilter, setCategoryFilter] = useState<"All" | IssueCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const metrics = useMemo(() => {
    const total = reviews.length;
    const positiveCount = reviews.filter((r) => r.analysis.sentiment === "Positive").length;
    const mixedCount = reviews.filter((r) => r.analysis.sentiment === "Neutral/Mixed").length;
    const negativeCount = reviews.filter((r) => r.analysis.sentiment === "Negative").length;
    const actionableCount = reviews.filter((r) => r.analysis.actionableFlag).length;
    const positivePct = total ? Math.round((positiveCount / total) * 100) : 0;

    const categoryCounts = CATEGORIES.map((cat) => {
      const count = reviews.filter((r) => r.analysis.primaryCategory === cat).length;
      const pct = total ? Math.round((count / total) * 100) : 0;
      return { category: cat, count, pct };
    });

    return {
      total,
      positiveCount,
      mixedCount,
      negativeCount,
      positivePct,
      actionableCount,
      avgTimeSavedMins: 4.2,
      categoryCounts,
    };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((rev) => {
      const matchesSentiment =
        sentimentFilter === "All" || rev.analysis.sentiment === sentimentFilter;
      const matchesCategory =
        categoryFilter === "All" || rev.analysis.primaryCategory === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        rev.reviewText.toLowerCase().includes(q) ||
        rev.productName.toLowerCase().includes(q) ||
        rev.customerHandle.toLowerCase().includes(q) ||
        rev.analysis.summary.toLowerCase().includes(q);
      return matchesSentiment && matchesCategory && matchesSearch;
    });
  }, [reviews, sentimentFilter, categoryFilter, searchQuery]);

  async function handleAnalyzeReview() {
    const trimmed = reviewInput.trim();
    if (!trimmed || analyzing) return;

    setAnalyzing(true);
    const result = await analyzeReviewWithEngine(engineMode, trimmed, selectedProduct);
    setAnalyzing(false);

    setLatestResult(result.data);

    const derivedRating =
      result.data.sentiment === "Positive"
        ? 5
        : result.data.sentiment === "Neutral/Mixed"
          ? 3
          : 2;

    onAddReview({
      id: `rev-${Date.now()}`,
      customerHandle: "customer_feedback",
      productName: selectedProduct,
      channel: "D2C Store",
      timestamp: "Just now",
      rating: derivedRating,
      reviewText: trimmed,
      analysis: result.data,
    });
  }

  return (
    <div className="space-y-6">
      {/* Top Summary Cards */}
      <section aria-label="Review Summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-surface rounded-xl p-5">
          <p className="text-xs font-medium text-slate-400">Reviews Checked</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-3xl font-semibold text-slate-100 tabular-nums">
              {(1240 + metrics.total).toLocaleString()}
            </span>
            <span className="text-xs font-medium text-emerald-400 tabular-nums">
              +{metrics.total} today
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            English &amp; Hinglish store reviews
          </p>
        </div>

        <div className="glass-surface rounded-xl p-5">
          <p className="text-xs font-medium text-slate-400">Happy Customers</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-3xl font-semibold text-slate-100 tabular-nums">
              {metrics.positivePct}%
            </span>
            <span className="text-xs font-medium text-indigo-300 tabular-nums">
              {metrics.positiveCount} of {metrics.total} recent
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Customers satisfied with product results
          </p>
        </div>

        <div className="glass-surface rounded-xl p-5">
          <p className="text-xs font-medium text-slate-400">Issues to Follow Up</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-3xl font-semibold text-amber-300 tabular-nums">
              {metrics.actionableCount}
            </span>
            <span className="text-xs font-medium text-amber-400 tabular-nums">
              Needs attention
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Leaking bottles, stickiness, or late orders
          </p>
        </div>

        <div className="glass-surface rounded-xl p-5">
          <p className="text-xs font-medium text-slate-400">Time Saved per Reply</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-3xl font-semibold text-slate-100 tabular-nums">
              {metrics.avgTimeSavedMins} min
            </span>
            <span className="text-xs font-medium text-emerald-400 tabular-nums">
              Faster support
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Quickly understands mixed reviews
          </p>
        </div>
      </section>

      {/* Main Grid: Check a Customer Review + Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Left: Check a Customer Review */}
        <section className="glass-surface rounded-xl p-6 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-slate-800/80">
              <h2 className="text-lg font-semibold text-slate-100">
                Understand a Customer Review
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Pick a sample review or type your own in English or Hinglish to see what the customer liked and what needs fixing
              </p>
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium text-slate-400 mb-2">
                Try a Sample Review
              </p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_REVIEWS.map((sample) => {
                  const isSelected = reviewInput === sample.text;
                  return (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => {
                        setReviewInput(sample.text);
                        setSelectedProduct(sample.productName);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/50"
                          : "bg-slate-900/70 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-slate-100"
                      }`}
                    >
                      {sample.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="sandbox-product"
                  className="block text-xs font-medium text-slate-400 mb-1.5"
                >
                  Product
                </label>
                <div className="flex items-center gap-3">
                  <ProductThumb productName={selectedProduct} sizeClass="h-10 w-10" />
                  <select
                    id="sandbox-product"
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    className="flex-1 rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    {PORTFOLIO_PRODUCTS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="sandbox-review-input"
                  className="block text-xs font-medium text-slate-400 mb-1.5"
                >
                  Customer Review
                </label>
                <textarea
                  id="sandbox-review-input"
                  rows={3}
                  value={reviewInput}
                  onChange={(e) => setReviewInput(e.target.value)}
                  placeholder='Example: "glow accha hai par humidity mein thoda sticky lagta hai"'
                  className="w-full rounded-lg bg-slate-900/90 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  Works smoothly with English and Hinglish reviews
                </span>
                <button
                  type="button"
                  onClick={handleAnalyzeReview}
                  disabled={analyzing || !reviewInput.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {analyzing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {analyzing ? "Checking..." : "Check Review"}
                </button>
              </div>
            </div>
          </div>

          {latestResult && (
            <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span className="font-semibold text-slate-100">
                    Mood: {SENTIMENT_FRIENDLY_NAME[latestResult.sentiment]}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono tabular-nums text-indigo-300">
                    Rating {latestResult.sentimentScore}/100
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span>{CATEGORY_FRIENDLY_NAME[latestResult.primaryCategory]}</span>
                </div>
                <span className="text-xs text-emerald-400">Added to list below</span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-lg bg-slate-900/70 p-3 border border-slate-800/80">
                  <p className="font-medium text-slate-200 mb-1">What They Liked</p>
                  <p className="text-slate-400 leading-relaxed">
                    {latestResult.efficacyNote}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-3 border border-slate-800/80">
                  <p className="font-medium text-slate-200 mb-1">
                    Feel, Packaging or Delivery Note
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    {latestResult.packagingOrDeliveryNote}
                  </p>
                </div>
              </div>

              <p className="text-xs text-indigo-200 flex items-start gap-2">
                <ArrowUpRight className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="font-medium text-slate-100">Suggested Next Step:</strong>{" "}
                  {latestResult.recommendedAction}
                </span>
              </p>
            </div>
          )}
        </section>

        {/* Right: Customer Mood & Topic Breakdown */}
        <section className="glass-surface rounded-xl p-6 lg:col-span-5 flex flex-col justify-between space-y-6">
          <div>
            <div className="pb-4 border-b border-slate-800/80">
              <h2 className="text-lg font-semibold text-slate-100">
                Feedback Overview
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                How customers feel and what they talk about most
              </p>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-slate-300">Customer Mood</span>
                <span className="font-mono text-slate-400 tabular-nums">
                  {metrics.total} reviews
                </span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className="bg-emerald-500 transition-all duration-300"
                  style={{
                    width: `${metrics.total ? (metrics.positiveCount / metrics.total) * 100 : 0}%`,
                  }}
                />
                <div
                  className="bg-amber-400 transition-all duration-300"
                  style={{
                    width: `${metrics.total ? (metrics.mixedCount / metrics.total) * 100 : 0}%`,
                  }}
                />
                <div
                  className="bg-rose-500 transition-all duration-300"
                  style={{
                    width: `${metrics.total ? (metrics.negativeCount / metrics.total) * 100 : 0}%`,
                  }}
                />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>Happy</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {metrics.positiveCount}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span>Mixed</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {metrics.mixedCount}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                  <span>Unhappy</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {metrics.negativeCount}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-7 space-y-4">
              <p className="text-xs font-medium text-slate-300">
                Main Topics Mentioned
              </p>
              {metrics.categoryCounts.map((item) => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">
                      {CATEGORY_FRIENDLY_NAME[item.category]}
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Save all reviews &amp; insights
            </span>
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download Summary
            </button>
          </div>
        </section>
      </div>

      {/* Recent Customer Reviews Feed */}
      <section className="glass-surface rounded-xl p-6">
        <div className="flex flex-col gap-4 pb-5 border-b border-slate-800/80 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">
              Recent Customer Reviews
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Search or filter reviews by customer mood and topic
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reviews or products..."
                className="w-56 rounded-lg bg-slate-900/90 border border-slate-800 pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-900/80 p-1 border border-slate-800">
              {(
                [
                  { id: "All", label: "All" },
                  { id: "Positive", label: "Happy" },
                  { id: "Neutral/Mixed", label: "Mixed" },
                  { id: "Negative", label: "Unhappy" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSentimentFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    sentimentFilter === tab.id
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by topic"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as "All" | IssueCategory)}
              className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <option value="All">All Topics</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_FRIENDLY_NAME[c]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-slate-300">No reviews match your current search.</p>
            <button
              type="button"
              onClick={() => {
                setSentimentFilter("All");
                setCategoryFilter("All");
                setSearchQuery("");
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              Show All Reviews
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {filteredReviews.map((review) => {
              const sentimentTone =
                review.analysis.sentiment === "Positive"
                  ? "text-emerald-400"
                  : review.analysis.sentiment === "Neutral/Mixed"
                    ? "text-amber-300"
                    : "text-rose-400";

              return (
                <article key={review.id} className="py-4 first:pt-5 last:pb-1 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <ProductThumb productName={review.productName} sizeClass="h-10 w-10" />
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="font-semibold text-slate-100">
                          {review.productName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>@{review.customerHandle}</span>
                        {review.verifiedBuyer && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-400 font-medium">Verified Buyer</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{review.channel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{review.timestamp}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`font-semibold ${sentimentTone}`}>
                        {SENTIMENT_FRIENDLY_NAME[review.analysis.sentiment]}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="font-mono text-slate-300 tabular-nums">
                        {review.analysis.sentimentScore}/100
                      </span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-slate-300">
                        {CATEGORY_FRIENDLY_NAME[review.analysis.primaryCategory]}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-200 leading-relaxed">
                    “{review.reviewText}”
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      <strong className="font-medium text-slate-300">Takeaway:</strong>{" "}
                      {review.analysis.summary}
                    </span>
                    <span className="text-indigo-300">
                      {review.analysis.recommendedAction}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
