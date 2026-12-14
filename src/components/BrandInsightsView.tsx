import { useState } from "react";
import { BarChart3, Download, Inbox } from "lucide-react";
import { CxPulseView } from "./CxPulseView.tsx";
import { SupportTriageView } from "./SupportTriageView.tsx";
import type {
  CustomerOrder,
  CustomerReview,
  EngineMode,
  SupportTicket,
} from "../types.ts";

interface BrandInsightsViewProps {
  reviews: CustomerReview[];
  tickets: SupportTicket[];
  orders: CustomerOrder[];
  engineMode: EngineMode;
  onAddReview: (review: CustomerReview) => void;
  onUpdateTicket: (ticketId: string, updates: Partial<SupportTicket>) => void;
  onAddTicket: (ticket: SupportTicket) => void;
  onExportJson: () => void;
}

export function BrandInsightsView({
  reviews,
  tickets,
  orders,
  engineMode,
  onAddReview,
  onUpdateTicket,
  onAddTicket,
  onExportJson,
}: BrandInsightsViewProps) {
  const [activeTab, setActiveTab] = useState<"reviews" | "inbox">("reviews");

  const openTicketCount = tickets.filter((t) => t.status !== "Sent").length;

  return (
    <div className="space-y-6">
      {/* Team Workspace Switcher */}
      <section className="glass-surface rounded-xl p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-lg font-bold text-white">
            Brand Insights &amp; Support Team View
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Every product review and order help request from customers appears here automatically ({orders.length} active orders tracked).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab("reviews")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "reviews"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Customer Reviews ({reviews.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("inbox")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "inbox"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <Inbox className="h-3.5 w-3.5" />
              Support Inbox ({openTicketCount} open)
            </button>
          </div>

          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-indigo-400/60 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Download Report
          </button>
        </div>
      </section>

      {activeTab === "reviews" ? (
        <CxPulseView
          reviews={reviews}
          onAddReview={onAddReview}
          engineMode={engineMode}
          onExportJson={onExportJson}
        />
      ) : (
        <SupportTriageView
          tickets={tickets}
          onUpdateTicket={onUpdateTicket}
          onAddTicket={onAddTicket}
          engineMode={engineMode}
        />
      )}
    </div>
  );
}
