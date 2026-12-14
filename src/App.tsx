import { useEffect, useState } from "react";
import {
  BarChart3,
  Menu,
  Package,
  ShoppingBag,
  Store,
  Wand2,
  X,
} from "lucide-react";
import { INITIAL_ORDERS, PRODUCTS_CATALOG } from "./data/catalog.ts";
import { INITIAL_REVIEWS, INITIAL_TICKETS } from "./data/demoIntelligence.ts";
import { checkServerGeminiReady } from "./lib/aiClient.ts";
import { BrandInsightsView } from "./components/BrandInsightsView.tsx";
import { CartDrawer } from "./components/CartDrawer.tsx";
import { OrdersAndHelpView } from "./components/OrdersAndHelpView.tsx";
import { RoutineAdvisorView } from "./components/RoutineAdvisorView.tsx";
import { ShopView } from "./components/ShopView.tsx";
import { SkinCareChatbot } from "./components/SkinCareChatbot.tsx";
import type {
  CartItem,
  CustomerOrder,
  CustomerReview,
  EngineMode,
  Product,
  SectionId,
  SupportTicket,
} from "./types.ts";

interface NavItem {
  id: SectionId;
  label: string;
  shortDesc: string;
  icon: typeof Store;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "shop",
    label: "Shop Products",
    shortDesc: "Browse & buy essentials",
    icon: Store,
  },
  {
    id: "routine",
    label: "Routine Advisor",
    shortDesc: "Daily skin & hair plan",
    icon: Wand2,
  },
  {
    id: "orders",
    label: "My Orders & Help",
    shortDesc: "Review buys & get support",
    icon: Package,
  },
  {
    id: "brand-insights",
    label: "Brand Insights",
    shortDesc: "Reviews & support inbox",
    icon: BarChart3,
  },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>("shop");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [engineMode, setEngineMode] = useState<EngineMode>("demo");

  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [orders, setOrders] = useState<CustomerOrder[]>(INITIAL_ORDERS);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    checkServerGeminiReady().then((ready) => {
      if (ready) {
        setEngineMode("live");
      }
    });
  }, []);

  function handleAddToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function handleAddRoutineToCart(productNames: string[]) {
    setCart((prev) => {
      let next = [...prev];
      for (const name of productNames) {
        const matched = PRODUCTS_CATALOG.find(
          (p) => p.name.toLowerCase() === name.toLowerCase()
        );
        if (!matched) continue;
        const existing = next.find((item) => item.product.id === matched.id);
        if (existing) {
          next = next.map((item) =>
            item.product.id === matched.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          next.push({ product: matched, quantity: 1 });
        }
      }
      return next;
    });
    setBagOpen(true);
  }

  function handleUpdateCartQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function handleRemoveCartItem(productId: string) {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }

  function handlePlaceOrder(newOrder: CustomerOrder) {
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
  }

  function handleMarkProductReviewed(orderId: string, productName: string) {
    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId
          ? {
              ...order,
              reviewedProducts: [
                ...(order.reviewedProducts ?? []),
                productName,
              ],
            }
          : order
      )
    );
  }

  function handleAddReview(newReview: CustomerReview) {
    setReviews((prev) => [newReview, ...prev]);
  }

  function handleUpdateTicket(ticketId: string, updates: Partial<SupportTicket>) {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, ...updates } : t))
    );
  }

  function handleAddTicket(newTicket: SupportTicket) {
    setTickets((prev) => [newTicket, ...prev]);
  }

  function handleDownloadSummary() {
    const report = {
      brand: "AuraPulse Care",
      downloadedAt: new Date().toISOString(),
      totalOrders: orders.length,
      totalReviews: reviews.length,
      happyCustomersPercent: Math.round(
        (reviews.filter((r) => r.analysis.sentiment === "Positive").length /
          Math.max(1, reviews.length)) *
          100
      ),
      reviews: reviews.map((r) => ({
        product: r.productName,
        customer: r.customerHandle,
        verifiedBuyer: Boolean(r.verifiedBuyer),
        channel: r.channel,
        feedback: r.reviewText,
        mood: r.analysis.sentiment,
        category: r.analysis.primaryCategory,
        summary: r.analysis.summary,
        nextStep: r.analysis.recommendedAction,
      })),
      supportMessages: tickets.map((t) => ({
        ticketId: t.id,
        orderId: t.orderId,
        customer: t.customerName,
        urgency: t.priority,
        status: t.status,
        subject: t.subject,
      })),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `aurapulse-summary-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const currentNav =
    NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-[#070b14] text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[256px] shrink-0 border-r border-slate-800/80 bg-[#090e1a]/95 backdrop-blur-md flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 space-y-7">
          <div className="flex items-center justify-between gap-2 px-2">
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                AuraPulse AI
              </span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Skincare &amp; Haircare Studio
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Main Menu" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    isActive
                      ? "bg-indigo-600/20 text-white border border-indigo-500/40"
                      : "text-slate-400 hover:bg-slate-900/70 hover:text-slate-100 border border-transparent"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? "text-indigo-400" : "text-slate-500"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate whitespace-nowrap">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {item.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-slate-800/80 space-y-1.5">
          <p className="text-xs font-medium text-slate-300">AuraPulse Care</p>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Shop skincare &amp; haircare, get custom routines, leave verified buyer reviews, and track support.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean 3-Zone Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-8 border-b border-slate-800/80 bg-[#070b14]/85 backdrop-blur-md px-6 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg p-1.5 text-slate-300 hover:bg-slate-800"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-slate-100 whitespace-nowrap truncate">
              {currentNav.label}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-4 text-xs font-medium text-slate-400">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeSection === item.id
                    ? "text-white bg-indigo-600/20 border border-indigo-500/40"
                    : "hover:text-slate-100 hover:bg-slate-900/60 border border-transparent"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag</span>
            <span className="font-mono tabular-nums">({totalCartItems})</span>
          </button>
        </header>

        {/* Active Section Viewport */}
        <main className="flex-1 p-6 max-w-[1380px] w-full mx-auto">
          {activeSection === "shop" && (
            <ShopView
              reviews={reviews}
              orders={orders}
              engineMode={engineMode}
              onAddToCart={handleAddToCart}
              onAddReview={handleAddReview}
              onOpenRoutineAdvisor={() => setActiveSection("routine")}
              onOpenChatbot={() => setChatOpen(true)}
            />
          )}

          {activeSection === "routine" && (
            <RoutineAdvisorView
              engineMode={engineMode}
              onAddRoutineToCart={handleAddRoutineToCart}
            />
          )}

          {activeSection === "orders" && (
            <OrdersAndHelpView
              orders={orders}
              engineMode={engineMode}
              onAddReview={handleAddReview}
              onMarkProductReviewed={handleMarkProductReviewed}
              onAddTicket={handleAddTicket}
              onOpenShop={() => setActiveSection("shop")}
            />
          )}

          {activeSection === "brand-insights" && (
            <BrandInsightsView
              reviews={reviews}
              tickets={tickets}
              orders={orders}
              engineMode={engineMode}
              onAddReview={handleAddReview}
              onUpdateTicket={handleUpdateTicket}
              onAddTicket={handleAddTicket}
              onExportJson={handleDownloadSummary}
            />
          )}
        </main>
      </div>

      {/* Slide-over Shopping Bag Drawer */}
      <CartDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        onGoToOrders={() => setActiveSection("orders")}
      />

      {/* Skin & Hair Multimodal Chatbot */}
      <SkinCareChatbot
        open={chatOpen}
        onOpen={() => setChatOpen(true)}
        onClose={() => setChatOpen(false)}
        engineMode={engineMode}
        onAddToCart={handleAddToCart}
        onOpenBag={() => setBagOpen(true)}
      />
    </div>
  );
}
