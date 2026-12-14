import { useState } from "react";
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { ProductThumb } from "./ProductVisual.tsx";
import type { CartItem, CustomerOrder } from "../types.ts";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onPlaceOrder: (order: CustomerOrder) => void;
  onGoToOrders: () => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onGoToOrders,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Cash on Delivery">("UPI");
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceInr * item.quantity,
    0
  );
  const deliveryFee = subtotal >= 999 || subtotal === 0 ? 0 : 49;
  const total = subtotal + deliveryFee;

  function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;

    const orderId = `AP-${Math.floor(41000 + Math.random() * 8900)}`;
    const newOrder: CustomerOrder = {
      orderId,
      placedAt: "Ordered just now",
      customerName: customerName.trim() || "Monika Sharma",
      city: city.trim() || "Mumbai",
      paymentMethod,
      status: "Confirmed",
      items: items.map((i) => ({
        productName: i.product.name,
        quantity: i.quantity,
        priceInr: i.product.priceInr,
      })),
      totalInr: total,
      reviewedProducts: [],
    };

    onPlaceOrder(newOrder);
    setConfirmedOrderId(orderId);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="w-full max-w-md bg-[#0a101d] border-l border-slate-800 h-full flex flex-col justify-between overflow-y-auto">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-indigo-400" />
            <h2 className="text-base font-semibold text-white">Your Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrderId(null);
              onClose();
            }}
            aria-label="Close bag"
            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmedOrderId ? (
          <div className="p-6 flex-1 flex flex-col items-center justify-center text-center space-y-4">
            <CheckCircle2 className="h-12 w-12 text-emerald-400" />
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-white">
                Order #{confirmedOrderId} Confirmed
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Your AuraPulse order is being packed! You can now write a product review or contact support anytime from <strong>My Orders &amp; Help</strong>.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrderId(null);
                  onClose();
                  onGoToOrders();
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 cursor-pointer"
              >
                Go to My Orders
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrderId(null);
                  onClose();
                }}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="p-6 flex-1 flex flex-col items-center justify-center text-center space-y-3">
            <ShoppingBag className="h-10 w-10 text-slate-600" />
            <p className="text-sm font-medium text-slate-300">Your bag is empty</p>
            <p className="text-xs text-slate-400">
              Add products from the Shop or build a custom Morning &amp; Night routine to add it in one click.
            </p>
          </div>
        ) : (
          <>
            <div className="p-5 flex-1 space-y-4">
              <div className="rounded-lg bg-indigo-950/35 border border-indigo-500/30 px-3 py-2 text-xs text-indigo-200">
                {subtotal >= 999
                  ? "Free express delivery unlocked on your order!"
                  : `Add ₹${999 - subtotal} more for free delivery (otherwise ₹49).`}
              </div>

              <div className="divide-y divide-slate-800/80">
                {items.map((item) => (
                  <div
                    key={item.product.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ProductThumb
                        productName={item.product.name}
                        sizeClass="h-12 w-12"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-100 truncate">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                          ₹{item.product.priceInr} each
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center rounded-lg bg-slate-900 border border-slate-800">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-xs font-mono tabular-nums text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id)}
                        aria-label="Remove item"
                        className="p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Checkout Form */}
            <form
              onSubmit={handleCheckout}
              className="p-5 border-t border-slate-800 bg-slate-950/60 space-y-3"
            >
              <p className="text-xs font-semibold text-slate-200">Delivery Details</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City & PIN"
                  className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Mobile number"
                  className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as "UPI" | "Cash on Delivery")
                  }
                  className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <option value="UPI">UPI Instant Pay</option>
                  <option value="Cash on Delivery">Cash on Delivery</option>
                </select>
              </div>

              <div className="pt-2 space-y-1 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Delivery</span>
                  <span className="font-mono tabular-nums">
                    {deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-white pt-1 border-t border-slate-800">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">₹{total}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 transition-colors cursor-pointer"
              >
                Place Order · ₹{total}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
