import { useState } from "react";
import {
  CheckCircle2,
  HelpCircle,
  Loader2,
  Package,
  Send,
  ShoppingBag,
  Star,
} from "lucide-react";
import { createTicketFromMessage } from "../data/demoIntelligence.ts";
import {
  analyzeReviewWithEngine,
  draftSupportReplyWithEngine,
} from "../lib/aiClient.ts";
import { ProductThumb } from "./ProductVisual.tsx";
import type {
  CustomerOrder,
  CustomerReview,
  EngineMode,
  SupportTicket,
} from "../types.ts";

interface OrdersAndHelpViewProps {
  orders: CustomerOrder[];
  engineMode: EngineMode;
  onAddReview: (review: CustomerReview) => void;
  onMarkProductReviewed: (orderId: string, productName: string) => void;
  onAddTicket: (ticket: SupportTicket) => void;
  onOpenShop: () => void;
}

export function OrdersAndHelpView({
  orders,
  engineMode,
  onAddReview,
  onMarkProductReviewed,
  onAddTicket,
  onOpenShop,
}: OrdersAndHelpViewProps) {
  // Active review form keyed by `${orderId}::${productName}`
  const [reviewKey, setReviewKey] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Active support help form keyed by orderId
  const [helpOrderId, setHelpOrderId] = useState<string | null>(null);
  const [helpProduct, setHelpProduct] = useState("");
  const [helpMessage, setHelpMessage] = useState("");
  const [submittingHelp, setSubmittingHelp] = useState(false);
  const [helpConfirmationByOrder, setHelpConfirmationByOrder] = useState<
    Record<string, { ticketId: string; instantReply: string }>
  >({});

  async function handleSubmitOrderReview(
    e: React.FormEvent,
    order: CustomerOrder,
    productName: string
  ) {
    e.preventDefault();
    const trimmed = reviewText.trim();
    if (!trimmed || submittingReview) return;

    setSubmittingReview(true);
    const analysisRes = await analyzeReviewWithEngine(
      engineMode,
      trimmed,
      productName
    );
    setSubmittingReview(false);

    const handle = order.customerName.toLowerCase().replace(/\s+/g, "_");
    onAddReview({
      id: `rev-${Date.now()}`,
      customerHandle: handle,
      productName,
      channel: "D2C Store",
      timestamp: "Just now",
      rating: reviewRating,
      reviewText: trimmed,
      verifiedBuyer: true,
      analysis: analysisRes.data,
    });
    onMarkProductReviewed(order.orderId, productName);

    setReviewKey(null);
    setReviewText("");
    setReviewRating(5);
  }

  async function handleSubmitHelpRequest(e: React.FormEvent, order: CustomerOrder) {
    e.preventDefault();
    const trimmed = helpMessage.trim();
    if (!trimmed || submittingHelp) return;

    const targetProduct =
      helpProduct || order.items[0]?.productName || "AuraPulse Care Order";

    setSubmittingHelp(true);
    const baseTicket = createTicketFromMessage({
      customerName: order.customerName,
      productName: targetProduct,
      channel: "WhatsApp",
      message: trimmed,
    });
    const ticket: SupportTicket = {
      ...baseTicket,
      orderId: order.orderId,
      customerCity: order.city,
    };

    const replyRes = await draftSupportReplyWithEngine(
      engineMode,
      ticket,
      "Warm & Empathetic"
    );
    setSubmittingHelp(false);

    onAddTicket({
      ...ticket,
      draftedReply: replyRes.data,
    });

    setHelpConfirmationByOrder((prev) => ({
      ...prev,
      [order.orderId]: {
        ticketId: ticket.id,
        instantReply: replyRes.data,
      },
    }));
    setHelpOrderId(null);
    setHelpMessage("");
  }

  return (
    <div className="space-y-6">
      {/* Page Intro */}
      <section className="glass-surface rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">My Orders &amp; Help</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Review products you bought or report any delivery, payment, or usage question directly from your order.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenShop}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Shop More Products
        </button>
      </section>

      {orders.length === 0 ? (
        <section className="glass-surface rounded-xl p-12 text-center space-y-3">
          <Package className="h-10 w-10 text-slate-500 mx-auto" />
          <p className="text-sm font-medium text-slate-200">No orders placed yet</p>
          <p className="text-xs text-slate-400">
            Buy any product from the Shop tab to see your order here, leave a verified review, or ask for help.
          </p>
        </section>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const helpConfirmation = helpConfirmationByOrder[order.orderId];
            const isHelping = helpOrderId === order.orderId;

            return (
              <section
                key={order.orderId}
                className="glass-surface rounded-xl p-6 space-y-5"
              >
                {/* Order Summary Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                      <span className="font-mono font-semibold text-white">
                        Order #{order.orderId}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span
                        className={`font-medium ${
                          order.status === "Delivered"
                            ? "text-emerald-400"
                            : "text-indigo-300"
                        }`}
                      >
                        {order.status}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-slate-400">{order.placedAt}</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {order.customerName} · {order.city} · Paid via {order.paymentMethod}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-[11px] text-slate-400">Order Total</p>
                      <p className="font-mono text-base font-semibold text-white tabular-nums">
                        ₹{order.totalInr.toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setHelpOrderId(isHelping ? null : order.orderId);
                        setHelpProduct(order.items[0]?.productName ?? "");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-indigo-400/60 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <HelpCircle className="h-3.5 w-3.5 text-indigo-400" />
                      {isHelping ? "Close Help Form" : "Need Help with Order"}
                    </button>
                  </div>
                </div>

                {/* Ordered Items List + Verified Review Action */}
                <div className="divide-y divide-slate-800/70">
                  {order.items.map((item) => {
                    const key = `${order.orderId}::${item.productName}`;
                    const alreadyReviewed = order.reviewedProducts?.includes(
                      item.productName
                    );
                    const isWritingReview = reviewKey === key;

                    return (
                      <div key={key} className="py-3.5 first:pt-1 last:pb-1 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <ProductThumb
                              productName={item.productName}
                              sizeClass="h-12 w-12"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-100 truncate">
                                {item.productName}
                              </p>
                              <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                                Qty {item.quantity} · ₹{item.priceInr} each
                              </p>
                            </div>
                          </div>

                          {alreadyReviewed ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Review Posted
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setReviewKey(isWritingReview ? null : key);
                                setReviewText("");
                                setReviewRating(5);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600/20 border border-indigo-500/40 px-3 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-600/30 transition-colors cursor-pointer"
                            >
                              <Star className="h-3.5 w-3.5" />
                              {isWritingReview ? "Cancel" : "Write Product Review"}
                            </button>
                          )}
                        </div>

                        {isWritingReview && (
                          <form
                            onSubmit={(e) =>
                              handleSubmitOrderReview(e, order, item.productName)
                            }
                            className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-medium text-slate-200">
                                Verified Buyer Review for {item.productName}
                              </span>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setReviewRating(star)}
                                    aria-label={`Rate ${star} stars`}
                                    className="p-0.5 cursor-pointer"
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
                              placeholder="How did this product feel on your skin or hair? You can write in English or Hinglish..."
                              className="w-full rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                            />

                            <div className="flex items-center justify-between gap-3">
                              <span className="text-xs text-slate-400">
                                Updates the product page &amp; Brand Insights automatically
                              </span>
                              <button
                                type="submit"
                                disabled={submittingReview || !reviewText.trim()}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
                              >
                                {submittingReview && (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                )}
                                {submittingReview ? "Posting..." : "Post Verified Review"}
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Inline Order Help Form */}
                {isHelping && (
                  <form
                    onSubmit={(e) => handleSubmitHelpRequest(e, order)}
                    className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-3"
                  >
                    <p className="text-xs font-semibold text-slate-100">
                      Report an Issue or Ask About Order #{order.orderId}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <select
                        value={helpProduct}
                        onChange={(e) => setHelpProduct(e.target.value)}
                        className="rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2 text-xs text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        {order.items.map((item) => (
                          <option key={item.productName} value={item.productName}>
                            {item.productName}
                          </option>
                        ))}
                      </select>
                      <span className="text-xs text-slate-400 flex items-center">
                        Leaking bottle, late tracking, or usage question
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={helpMessage}
                      onChange={(e) => setHelpMessage(e.target.value)}
                      placeholder="Describe your issue or question (English or Hinglish)..."
                      className="w-full rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={submittingHelp || !helpMessage.trim()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
                      >
                        {submittingHelp ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        {submittingHelp ? "Sending..." : "Send to Customer Support"}
                      </button>
                    </div>
                  </form>
                )}

                {/* Instant Confirmation + First Response */}
                {helpConfirmation && (
                  <div className="rounded-xl bg-emerald-950/25 border border-emerald-500/30 p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Support Ticket #{helpConfirmation.ticketId} Logged
                      </span>
                      <span className="text-slate-400">Added to Support Inbox</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {helpConfirmation.instantReply}
                    </p>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
