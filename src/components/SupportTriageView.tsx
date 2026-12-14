import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import {
  createTicketFromMessage,
  runDemoSupportDraft,
} from "../data/demoIntelligence.ts";
import { PRODUCTS_CATALOG } from "../data/catalog.ts";
import { draftSupportReplyWithEngine } from "../lib/aiClient.ts";
import { ProductThumb } from "./ProductVisual.tsx";
import type {
  EngineMode,
  ReplyTone,
  SupportTicket,
  TicketPriority,
} from "../types.ts";

interface SupportTriageViewProps {
  tickets: SupportTicket[];
  onUpdateTicket: (ticketId: string, updates: Partial<SupportTicket>) => void;
  onAddTicket: (ticket: SupportTicket) => void;
  engineMode: EngineMode;
}

const TONES: Array<{ value: ReplyTone; label: string }> = [
  { value: "Warm & Empathetic", label: "Warm & Friendly" },
  { value: "Concise & Direct", label: "Short & Clear" },
  { value: "Hinglish Friendly", label: "Casual Hinglish" },
];

const PRIORITY_LABELS: Record<TicketPriority, string> = {
  "P1 Urgent": "Urgent",
  "P2 High": "High",
  "P3 Normal": "Normal",
};

const PORTFOLIO_PRODUCTS = PRODUCTS_CATALOG.map((p) => p.name);

function getPriorityStyle(priority: TicketPriority): string {
  switch (priority) {
    case "P1 Urgent":
      return "bg-rose-500/15 text-rose-300 border border-rose-500/40";
    case "P2 High":
      return "bg-amber-500/15 text-amber-300 border border-amber-500/40";
    case "P3 Normal":
      return "bg-slate-800 text-slate-300 border border-slate-700";
  }
}

export function SupportTriageView({
  tickets,
  onUpdateTicket,
  onAddTicket,
  engineMode,
}: SupportTriageViewProps) {
  const [priorityFilter, setPriorityFilter] = useState<"All" | TicketPriority>("All");
  const [selectedId, setSelectedId] = useState<string>(tickets[0]?.id ?? "");
  const [tone, setTone] = useState<ReplyTone>("Warm & Empathetic");
  const [draftsByTicketId, setDraftsByTicketId] = useState<Record<string, string>>({});
  const [drafting, setDrafting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [justSentNotice, setJustSentNotice] = useState<string | null>(null);

  // New incoming customer message simulator form
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newProduct, setNewProduct] = useState(PORTFOLIO_PRODUCTS[0]);
  const [newChannel, setNewChannel] = useState<SupportTicket["channel"]>("WhatsApp");
  const [newMessage, setNewMessage] = useState("");

  const filteredTickets = useMemo(() => {
    if (priorityFilter === "All") return tickets;
    return tickets.filter((t) => t.priority === priorityFilter);
  }, [tickets, priorityFilter]);

  const activeTicket =
    filteredTickets.find((t) => t.id === selectedId) ?? filteredTickets[0] ?? null;

  // Always show a ready-to-edit suggested reply for the selected ticket
  const currentDraft = activeTicket
    ? (draftsByTicketId[activeTicket.id] ??
        activeTicket.draftedReply ??
        runDemoSupportDraft(activeTicket, tone))
    : "";

  function handleSelectTicket(ticket: SupportTicket) {
    setSelectedId(ticket.id);
    setCopied(false);
    setJustSentNotice(null);
  }

  function handleDraftChange(nextValue: string) {
    if (!activeTicket) return;
    setDraftsByTicketId((prev) => ({
      ...prev,
      [activeTicket.id]: nextValue,
    }));
  }

  async function handleDraftReply(chosenTone?: ReplyTone) {
    if (!activeTicket || drafting) return;
    const targetTone = chosenTone ?? tone;
    if (chosenTone) setTone(chosenTone);

    setJustSentNotice(null);
    setDrafting(true);
    const res = await draftSupportReplyWithEngine(engineMode, activeTicket, targetTone);
    setDrafting(false);

    setDraftsByTicketId((prev) => ({
      ...prev,
      [activeTicket.id]: res.data,
    }));
    onUpdateTicket(activeTicket.id, {
      draftedReply: res.data,
      status: activeTicket.status === "Sent" ? "Sent" : "Draft Ready",
    });
  }

  async function handleCopyReply() {
    if (!currentDraft.trim()) return;
    let didCopy = false;

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(currentDraft);
        didCopy = true;
      } catch {
        didCopy = false;
      }
    }

    if (!didCopy) {
      try {
        const helper = document.createElement("textarea");
        helper.value = currentDraft;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.focus();
        helper.select();
        didCopy = document.execCommand("copy");
        document.body.removeChild(helper);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  function handleSendReply() {
    if (!activeTicket || !currentDraft.trim()) return;
    const existingSent = activeTicket.sentReplies ?? [];
    const nextEntry = {
      id: `reply-${Date.now()}`,
      body: currentDraft.trim(),
      tone,
      sentAt: "Just now",
    };

    onUpdateTicket(activeTicket.id, {
      draftedReply: currentDraft.trim(),
      status: "Sent",
      sentReplies: [...existingSent, nextEntry],
    });

    setDraftsByTicketId((prev) => ({
      ...prev,
      [activeTicket.id]: "",
    }));
    setJustSentNotice(`Reply sent to ${activeTicket.customerName}`);
    setTimeout(() => setJustSentNotice(null), 3000);
  }

  function handleCreateCustomMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim()) return;
    const created = createTicketFromMessage({
      customerName: newName || "Priya Sharma",
      productName: newProduct,
      channel: newChannel,
      message: newMessage,
    });
    onAddTicket(created);
    setPriorityFilter("All");
    setSelectedId(created.id);
    setShowNewForm(false);
    setNewName("");
    setNewMessage("");
    setJustSentNotice(null);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
      {/* Left Messages List */}
      <section className="glass-surface rounded-xl p-5 lg:col-span-5 flex flex-col">
        <div className="pb-4 border-b border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-100">
                Customer Messages
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Sorted by urgency so important issues get answered first
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewForm((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600/20 border border-indigo-500/40 px-2.5 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-600/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showNewForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showNewForm ? "Close" : "New Message"}
            </button>
          </div>

          {showNewForm && (
            <form
              onSubmit={handleCreateCustomMessage}
              className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5"
            >
              <p className="text-xs font-medium text-slate-200">
                Add a Customer Message to Test
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Customer name"
                  className="rounded-lg bg-slate-950/80 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
                <select
                  value={newChannel}
                  onChange={(e) =>
                    setNewChannel(e.target.value as SupportTicket["channel"])
                  }
                  className="rounded-lg bg-slate-950/80 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Email">Email</option>
                  <option value="Instagram DM">Instagram DM</option>
                </select>
              </div>
              <select
                value={newProduct}
                onChange={(e) => setNewProduct(e.target.value)}
                className="w-full rounded-lg bg-slate-950/80 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                {PORTFOLIO_PRODUCTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                required
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type any customer question or complaint..."
                className="w-full rounded-lg bg-slate-950/80 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="w-full rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
              >
                Add to Inbox
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-900/80 p-1 border border-slate-800">
              {(
                [
                  { id: "All", label: "All" },
                  { id: "P1 Urgent", label: "Urgent" },
                  { id: "P2 High", label: "High" },
                  { id: "P3 Normal", label: "Normal" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setPriorityFilter(tab.id);
                    setCopied(false);
                    setJustSentNotice(null);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    priorityFilter === tab.id
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {filteredTickets.length} shown
            </span>
          </div>
        </div>

        <div className="mt-3 divide-y divide-slate-800/70">
          {filteredTickets.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No messages in this category.
            </div>
          ) : (
            filteredTickets.map((ticket) => {
              const isSelected = activeTicket?.id === ticket.id;
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => handleSelectTicket(ticket)}
                  className={`w-full text-left p-3.5 rounded-lg transition-colors cursor-pointer my-1 ${
                    isSelected
                      ? "bg-indigo-500/15 border border-indigo-400/40"
                      : "hover:bg-slate-900/60 border border-transparent"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap shrink-0 ${getPriorityStyle(
                        ticket.priority
                      )}`}
                    >
                      {ticket.priority === "P1 Urgent" && (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {PRIORITY_LABELS[ticket.priority]}
                    </span>

                    <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                      {ticket.status === "Sent" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-sans">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Replied
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Clock className="h-3 w-3" />
                          {ticket.slaMinutesLeft}m left
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-slate-100 line-clamp-1">
                    {ticket.subject}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                    <span className="text-slate-300">{ticket.customerName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ticket.channel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ticket.receivedAt}</span>
                  </div>

                  <p className="mt-2 text-xs text-indigo-300 truncate">
                    {ticket.tags.join(" · ")}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Right Message Detail & Quick Reply Writer */}
      <section className="glass-surface rounded-xl p-6 lg:col-span-7 flex flex-col justify-between">
        {!activeTicket ? (
          <div className="py-16 text-center text-sm text-slate-400">
            Select a customer message on the left to read it and write a reply.
          </div>
        ) : (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-800/80 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-semibold ${getPriorityStyle(
                      activeTicket.priority
                    )}`}
                  >
                    {PRIORITY_LABELS[activeTicket.priority]}
                  </span>
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    Order #{activeTicket.orderId}
                  </span>
                </div>

                <span
                  className={`text-xs font-medium ${
                    activeTicket.status === "Sent"
                      ? "text-emerald-400"
                      : "text-indigo-300"
                  }`}
                >
                  {activeTicket.status === "Sent" ? "Replied" : "Suggested Reply Ready"}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <ProductThumb productName={activeTicket.productName} sizeClass="h-12 w-12" />
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-slate-100">
                    {activeTicket.subject}
                  </h3>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="text-slate-200 font-medium">
                      {activeTicket.customerName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTicket.customerCity}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTicket.productName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTicket.channel}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Message */}
            <div className="rounded-xl bg-slate-900/75 border border-slate-800/90 p-4 space-y-2">
              <p className="text-xs font-medium text-slate-400">Customer Message</p>
              <p className="text-sm text-slate-200 leading-relaxed">
                {activeTicket.message}
              </p>
              <div className="pt-2 border-t border-slate-800/70 flex flex-wrap items-center gap-2 text-xs text-indigo-300">
                <span className="text-slate-400">Detected Topics:</span>
                <span>{activeTicket.tags.join(" · ")}</span>
              </div>
            </div>

            {/* Sent Replies Thread */}
            {activeTicket.sentReplies && activeTicket.sentReplies.length > 0 && (
              <div className="space-y-2">
                {activeTicket.sentReplies.map((reply) => (
                  <div
                    key={reply.id}
                    className="rounded-xl bg-emerald-950/25 border border-emerald-500/30 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Your Sent Reply
                      </span>
                      <span className="text-slate-400">{reply.sentAt}</span>
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {reply.body}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {justSentNotice && (
              <p className="text-xs text-emerald-300 bg-emerald-950/30 border border-emerald-700/40 rounded-lg px-3.5 py-2">
                {justSentNotice}
              </p>
            )}

            {/* Reply Composer */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-slate-400 mr-1">
                    Reply Style:
                  </span>
                  {TONES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => handleDraftReply(t.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        tone === t.value
                          ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/50"
                          : "bg-slate-900/70 text-slate-300 border border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleDraftReply()}
                  disabled={drafting}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {drafting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  {drafting ? "Writing..." : "Refresh Reply"}
                </button>
              </div>

              <textarea
                rows={5}
                value={currentDraft}
                onChange={(e) => handleDraftChange(e.target.value)}
                placeholder="Write your reply or pick a reply style above..."
                className="w-full rounded-xl bg-slate-900/90 border border-slate-800 p-4 text-sm text-slate-100 placeholder:text-slate-500 leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  Edit freely before sending · Reply within{" "}
                  {activeTicket.slaMinutesLeft} mins
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyReply}
                    disabled={!currentDraft.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-600 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? "Copied" : "Copy Reply"}
                  </button>

                  <button
                    type="button"
                    onClick={handleSendReply}
                    disabled={!currentDraft.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {activeTicket.status === "Sent" ? "Send Follow-up" : "Send Reply"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
