import { useMemo, useState } from "react";
import {
  Check,
  ImagePlus,
  Loader2,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { PRODUCTS_CATALOG } from "../data/catalog.ts";
import { analyzeReviewWithEngine } from "../lib/aiClient.ts";
import { getProductImageUrl, ProductThumb, STUDIO_BANNER_URL } from "./ProductVisual.tsx";
import type {
  CustomerOrder,
  CustomerReview,
  EngineMode,
  Product,
  ProductCategory,
} from "../types.ts";

interface ShopViewProps {
  reviews: CustomerReview[];
  orders: CustomerOrder[];
  engineMode: EngineMode;
  onAddToCart: (product: Product) => void;
  onAddReview: (review: CustomerReview) => void;
  onOpenRoutineAdvisor: () => void;
  onOpenChatbot: () => void;
}

const CATEGORIES: Array<"All" | ProductCategory> = [
  "All",
  "Serums",
  "Moisturizers",
  "Sun Care",
  "Hair & Scalp",
];

export function ShopView({
  reviews,
  orders,
  engineMode,
  onAddToCart,
  onAddReview,
  onOpenRoutineAdvisor,
  onOpenChatbot,
}: ShopViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | ProductCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [addedId, setAddedId] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState(false);

  // Product detail + review modal state
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSavedMsg, setReviewSavedMsg] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS_CATALOG.filter((p) => {
      const catMatch = selectedCategory === "All" || p.category === selectedCategory;
      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.keyIngredient.toLowerCase().includes(q) ||
        p.bestFor.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [selectedCategory, searchQuery]);

  function handleQuickAdd(product: Product) {
    onAddToCart(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1400);
  }

  function hasBoughtProduct(productName: string): boolean {
    return orders.some((order) =>
      order.items.some((item) => item.productName === productName)
    );
  }

  const activeProductReviews = useMemo(() => {
    if (!activeProduct) return [];
    return reviews.filter((r) => r.productName === activeProduct.name);
  }, [activeProduct, reviews]);

  async function handleSubmitProductReview(e: React.FormEvent) {
    e.preventDefault();
    if (!activeProduct || !reviewText.trim() || submittingReview) return;

    setSubmittingReview(true);
    const result = await analyzeReviewWithEngine(
      engineMode,
      reviewText.trim(),
      activeProduct.name
    );
    setSubmittingReview(false);

    const handle =
      reviewerName.trim().toLowerCase().replace(/\s+/g, "_") || "verified_buyer";

    onAddReview({
      id: `rev-${Date.now()}`,
      customerHandle: handle,
      productName: activeProduct.name,
      channel: "D2C Store",
      timestamp: "Just now",
      rating: reviewRating,
      reviewText: reviewText.trim(),
      verifiedBuyer: hasBoughtProduct(activeProduct.name),
      analysis: result.data,
    });

    setReviewText("");
    setReviewerName("");
    setReviewSavedMsg("Thank you! Your review has been posted on this product.");
    setTimeout(() => setReviewSavedMsg(null), 3500);
  }

  return (
    <div className="space-y-8">
      {/* Storefront Hero Banner */}
      <section className="glass-surface relative overflow-hidden rounded-2xl">
        <div className="relative min-h-[240px] sm:min-h-[280px] w-full flex items-center">
          {bannerError ? (
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900" />
          ) : (
            <img
              src={STUDIO_BANNER_URL}
              alt="AuraPulse Care skincare and haircare essentials"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#070b14]/95 via-[#070b14]/80 to-[#070b14]/25" />

          <div className="relative z-10 px-6 py-8 sm:px-10 max-w-xl space-y-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Skincare &amp; Haircare Built for Humid Weather
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Shop lightweight serums, barrier creams, and scalp tonics. Not sure what fits your skin or hair? Build a personalized routine in seconds.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenChatbot}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-indigo-500 transition-colors cursor-pointer"
              >
                <ImagePlus className="h-4 w-4" />
                Upload Photo &amp; Ask Chat
              </button>
              <button
                type="button"
                onClick={onOpenRoutineAdvisor}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900/90 border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-500 transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Find My Routine
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Search + Category Filter Bar */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-900/80 p-1.5 border border-slate-800">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search serums, SPF, hair fall..."
            className="w-full sm:w-64 rounded-xl bg-slate-900/90 border border-slate-800 pl-9 pr-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          />
        </div>
      </section>

      {/* 3-Column Product Catalog Grid */}
      {filteredProducts.length === 0 ? (
        <div className="glass-surface rounded-xl py-12 text-center">
          <p className="text-sm text-slate-300">No products match your search.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
            }}
            className="mt-3 rounded-lg bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <section
          aria-label="Product Catalog"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredProducts.map((product) => {
            const productReviewsCount =
              product.reviewCount +
              reviews.filter((r) => r.productName === product.name).length;
            const justAdded = addedId === product.id;

            return (
              <article
                key={product.id}
                className="glass-surface rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                {/* Product Photography */}
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProduct(product);
                      setReviewSavedMsg(null);
                    }}
                    className="block w-full aspect-square bg-slate-950 overflow-hidden cursor-pointer text-left"
                  >
                    <img
                      src={getProductImageUrl(product.name)}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span>{product.category}</span>
                      <span className="inline-flex items-center gap-1 text-amber-300 font-mono tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-amber-300" />
                        {product.rating}
                        <span className="text-slate-400">({productReviewsCount})</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveProduct(product);
                        setReviewSavedMsg(null);
                      }}
                      className="text-left block w-full cursor-pointer"
                    >
                      <h2 className="text-base font-semibold text-slate-100 hover:text-indigo-300 transition-colors">
                        {product.name}
                      </h2>
                    </button>

                    <p className="text-xs text-indigo-300">{product.keyIngredient}</p>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                      {product.tagline}
                    </p>
                  </div>
                </div>

                {/* Price + Actions */}
                <div className="px-5 pb-5 pt-3 border-t border-slate-800/70 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-lg font-semibold text-white tabular-nums">
                      ₹{product.priceInr}
                    </span>
                    <span className="text-xs text-slate-400 ml-1.5">{product.size}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProduct(product);
                        setReviewSavedMsg(null);
                      }}
                      className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 transition-colors cursor-pointer"
                    >
                      Reviews
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(product)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        justAdded
                          ? "bg-emerald-600 text-white"
                          : "bg-indigo-600 text-white hover:bg-indigo-500"
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Add to Bag
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Product Detail & Buyer Reviews Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeProduct.name}
        >
          <div className="glass-surface-elevated rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-4">
                <ProductThumb productName={activeProduct.name} sizeClass="h-16 w-16" />
                <div>
                  <p className="text-xs text-indigo-300 font-medium">
                    {activeProduct.category} · {activeProduct.size}
                  </p>
                  <h2 className="text-xl font-bold text-white mt-0.5">
                    {activeProduct.name}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {activeProduct.keyIngredient} · Best for {activeProduct.bestFor}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                aria-label="Close product details"
                className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Product Description & Buy CTA */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-slate-900/70 border border-slate-800 p-4">
              <div className="space-y-1.5 text-xs text-slate-300">
                <p>{activeProduct.tagline}</p>
                <p className="text-slate-400">
                  <strong className="text-slate-200">How to use:</strong>{" "}
                  {activeProduct.howToUse}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-xl font-semibold text-white tabular-nums">
                  ₹{activeProduct.priceInr}
                </span>
                <button
                  type="button"
                  onClick={() => handleQuickAdd(activeProduct)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 cursor-pointer"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Add to Bag
                </button>
              </div>
            </div>

            {/* Write a Review on this Product */}
            <form
              onSubmit={handleSubmitProductReview}
              className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-100">
                  Write a Review for This Product
                </h3>
                {hasBoughtProduct(activeProduct.name) ? (
                  <span className="text-xs text-emerald-400 font-medium">
                    Verified Buyer
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">
                    Buy in Shop or review below
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="Your name (e.g. Ananya)"
                  className="rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span>Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 cursor-pointer"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          star <= reviewRating
                            ? "text-amber-300 fill-amber-300"
                            : "text-slate-600"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={2}
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your honest experience in English or Hinglish..."
                className="w-full rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              />

              <div className="flex items-center justify-between gap-3">
                {reviewSavedMsg ? (
                  <span className="text-xs text-emerald-400">{reviewSavedMsg}</span>
                ) : (
                  <span className="text-xs text-slate-400">
                    Appears on this product &amp; updates Brand Insights
                  </span>
                )}
                <button
                  type="submit"
                  disabled={submittingReview || !reviewText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
                >
                  {submittingReview && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {submittingReview ? "Posting..." : "Post Review"}
                </button>
              </div>
            </form>

            {/* Existing Product Reviews */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-100">
                Customer Reviews ({activeProductReviews.length})
              </h3>
              {activeProductReviews.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No written reviews yet for this product. Be the first to share your experience!
                </p>
              ) : (
                <div className="divide-y divide-slate-800/80">
                  {activeProductReviews.map((rev) => (
                    <div key={rev.id} className="py-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 text-slate-300">
                          <span className="font-semibold">@{rev.customerHandle}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-400">{rev.timestamp}</span>
                          {rev.verifiedBuyer && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-400">Verified Buyer</span>
                            </>
                          )}
                        </div>
                        <span className="text-amber-300 font-mono">
                          {"★".repeat(rev.rating)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-200">“{rev.reviewText}”</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
