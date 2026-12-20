"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  X,
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { createOrderAction } from "@/app/order-actions";
import { useCart } from "./CartContext";

export function CartDrawer() {
  const router = useRouter();
  const {
    items,
    isOpen,
    setIsOpen,
    updateQty,
    subtotal,
    deliveryFee,
    grandTotal,
    location,
    saveLocalOrder,
  } = useCart();

  const [payment, setPayment] = useState<"UPI" | "Card" | "COD">("UPI");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await createOrderAction({
        items: items.map((i) => ({ dishId: i.dish.id, quantity: i.quantity })),
        customerName,
        customerPhone,
        deliveryAddress: address.trim() || location,
        paymentMethod: payment,
      });

      if (!res.ok || !res.order) {
        setError(res.error || "Could not place order.");
        return;
      }

      saveLocalOrder({
        id: res.order.order_code,
        items,
        subtotal: res.order.subtotal,
        deliveryFee: res.order.delivery_fee,
        total: res.order.total,
        paymentMethod: res.order.payment_method,
        address: res.order.delivery_address,
        placedAt: Date.now(),
        etaMins: res.order.eta_mins,
      });

      setIsOpen(false);
      router.push(`/track?id=${encodeURIComponent(res.order.order_code)}`);
    } catch {
      setError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#262633] bg-[#0e0e14] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#22222e] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-emerald-400" />
            <h2 className="text-base font-bold text-white">Your BiteDrop Cart</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/5 hover:text-white"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#262633] bg-[#121218] text-zinc-500">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <p className="text-base font-semibold text-white">Your cart is empty</p>
            <p className="mt-1 text-sm text-zinc-400">
              Add meals under ₹99 with ₹0 platform and packaging fees.
            </p>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="mt-5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {/* Items */}
              <div className="space-y-3">
                {items.map(({ dish, quantity }) => (
                  <div
                    key={dish.id}
                    className="flex items-center gap-3 rounded-xl border border-[#262633] bg-[#121218] p-3"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={dish.image}
                        alt={dish.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{dish.name}</p>
                      <p className="text-xs text-zinc-400">₹{dish.price} each</p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#1b1b26] px-1.5 py-1 text-xs font-bold text-white">
                      <button
                        type="button"
                        onClick={() => updateQty(dish.id, -1)}
                        className="p-0.5 text-zinc-300 hover:text-white"
                        aria-label={`Decrease ${dish.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[16px] text-center">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(dish.id, 1)}
                        className="p-0.5 text-zinc-300 hover:text-white"
                        aria-label={`Increase ${dish.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Customer Details */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cart-name" className="mb-1 block text-xs font-medium text-zinc-300">
                    Your name *
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Rahul Verma"
                    className="w-full rounded-xl border border-[#2a2a38] bg-[#121218] px-3 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label htmlFor="cart-phone" className="mb-1 block text-xs font-medium text-zinc-300">
                    Mobile number *
                  </label>
                  <input
                    id="cart-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-[#2a2a38] bg-[#121218] px-3 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <label htmlFor="cart-address" className="mb-1 block text-xs font-medium text-zinc-300">
                  Delivery address *
                </label>
                <input
                  id="cart-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={location}
                  className="w-full rounded-xl border border-[#2a2a38] bg-[#121218] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
                />
              </div>

              {/* Payment method */}
              <div>
                <p className="mb-1.5 text-xs font-medium text-zinc-300">Payment method</p>
                <div className="grid grid-cols-3 gap-2">
                  {(["UPI", "Card", "COD"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPayment(m)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition ${
                        payment === m
                          ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
                          : "border-[#262633] bg-[#121218] text-zinc-400 hover:text-white"
                      }`}
                    >
                      {m === "COD" ? "Cash" : m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transparent Bill */}
              <div className="space-y-2 rounded-xl border border-[#262633] bg-[#121218] p-4 text-sm">
                <div className="flex justify-between text-zinc-300">
                  <span>Item total</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>Platform fee</span>
                  <span className="font-semibold">₹0</span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>Packaging charges</span>
                  <span className="font-semibold">₹0</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Delivery fee</span>
                  <span className={deliveryFee === 0 ? "font-semibold text-emerald-400" : ""}>
                    {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#262633] pt-2.5 text-base font-extrabold text-white">
                  <span>To pay</span>
                  <span>₹{grandTotal}</span>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Offline menu pricing guaranteed. Zero hidden fees.</span>
              </div>
            </div>

            <div className="border-t border-[#22222e] p-5">
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-extrabold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Placing order...
                  </>
                ) : (
                  <>
                    Place Order · ₹{grandTotal}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
