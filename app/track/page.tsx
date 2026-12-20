"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChefHat,
  Bike,
  Home,
  Phone,
  ArrowLeft,
  Search,
  RefreshCw,
} from "lucide-react";
import {
  getOrderByCodeAction,
  type LiveOrder,
  type OrderStatus,
} from "@/app/order-actions";
import { useCart } from "../components/CartContext";

const STEPS: { key: OrderStatus; label: string; desc: string; icon: typeof Home }[] = [
  { key: "confirmed", label: "Order Confirmed", desc: "Kitchen received your order", icon: CheckCircle2 },
  { key: "preparing", label: "Preparing Fresh", desc: "Your meal is being cooked hot", icon: ChefHat },
  { key: "out_for_delivery", label: "Out for Delivery", desc: "Rider is heading to your doorstep", icon: Bike },
  { key: "delivered", label: "Delivered", desc: "Enjoy your ₹0-fee meal!", icon: Home },
];

function TrackContent() {
  const params = useSearchParams();
  const { activeOrder, location } = useCart();

  const initialCode = params.get("id") || activeOrder?.id || "";
  const [lookup, setLookup] = useState(initialCode);
  const [trackedCode, setTrackedCode] = useState(initialCode);
  const [liveOrder, setLiveOrder] = useState<LiveOrder | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [simStep, setSimStep] = useState(0);

  const fetchOrder = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setTrackedCode(clean);
    const res = await getOrderByCodeAction(clean);
    if (res.ok && res.order) {
      setLiveOrder(res.order);
      setLookupError("");
    } else if (res.persisted) {
      setLiveOrder(null);
      setLookupError(res.error || "Order not found.");
    }
  };

  // Poll live order status every 5s when looking up a persisted DB order
  useEffect(() => {
    if (!trackedCode) return;
    let active = true;
    const run = async () => {
      const res = await getOrderByCodeAction(trackedCode);
      if (!active) return;
      if (res.ok && res.order) {
        setLiveOrder(res.order);
        setLookupError("");
      }
    };
    void run();
    const poll = setInterval(() => void run(), 5000);
    return () => {
      active = false;
      clearInterval(poll);
    };
  }, [trackedCode]);

  // Smooth local preview progression when backend isn't connected yet
  useEffect(() => {
    if (liveOrder) return;
    const timer = setInterval(() => {
      setSimStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 6000);
    return () => clearInterval(timer);
  }, [liveOrder]);

  const currentIdx = liveOrder
    ? Math.max(0, STEPS.findIndex((s) => s.key === liveOrder.status))
    : simStep;

  const orderId = liveOrder?.order_code ?? activeOrder?.id ?? "BD-482910";
  const address = liveOrder?.delivery_address ?? activeOrder?.address ?? location;
  const eta = liveOrder?.eta_mins ?? activeOrder?.etaMins ?? 22;
  const total = liveOrder?.total ?? activeOrder?.total ?? 129;
  const payment = liveOrder?.payment_method ?? activeOrder?.paymentMethod ?? "UPI";
  const remainingEta = Math.max(2, eta - currentIdx * 6);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to menu
        </Link>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchOrder(lookup);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder="Track ID (BD-123456)"
              className="w-44 rounded-xl border border-[#262633] bg-[#121218] py-2 pl-8 pr-3 text-xs text-white placeholder-zinc-500 outline-none focus:border-emerald-500 sm:w-52"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
          >
            Track
          </button>
        </form>
      </div>

      {lookupError && (
        <p className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {lookupError}
        </p>
      )}

      <div className="rounded-2xl border border-[#262633] bg-[#121218] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#22222e] pb-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
              {liveOrder ? (
                <>
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Live Database Tracking
                </>
              ) : (
                "Live Order Preview"
              )}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white">Order #{orderId}</h1>
            <p className="mt-1 text-sm text-zinc-400">Delivering to {address}</p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-right">
            <p className="text-[11px] font-semibold uppercase text-emerald-300">ETA</p>
            <p className="text-xl font-extrabold text-emerald-400">
              {currentIdx === 3 ? "Arrived" : `${remainingEta} min`}
            </p>
          </div>
        </div>

        <ol className="mt-6 space-y-5">
          {STEPS.map((s, idx) => {
            const done = idx <= currentIdx;
            const current = idx === currentIdx;
            const Icon = s.icon;
            return (
              <li key={s.key} className="flex items-start gap-4">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                    done
                      ? "border-emerald-500 bg-emerald-500/20 text-emerald-400"
                      : "border-[#2a2a38] bg-[#0b0b0f] text-zinc-600"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 pt-0.5">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-bold ${done ? "text-white" : "text-zinc-500"}`}>
                      {s.label}
                    </p>
                    {current && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                        LIVE
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400">{s.desc}</p>
                </div>
              </li>
            );
          })}
        </ol>

        {liveOrder?.order_items && liveOrder.order_items.length > 0 && (
          <div className="mt-6 border-t border-[#22222e] pt-5">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
              Items in this order
            </p>
            <ul className="space-y-1.5 text-sm text-zinc-300">
              {liveOrder.order_items.map((item) => (
                <li key={item.dish_id} className="flex justify-between">
                  <span>
                    {item.quantity}× {item.dish_name}
                  </span>
                  <span>₹{item.unit_price * item.quantity}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 grid gap-4 border-t border-[#22222e] pt-6 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-xl border border-[#262633] bg-[#0b0b0f] p-4">
            <div>
              <p className="text-xs text-zinc-400">Delivery partner</p>
              <p className="text-sm font-bold text-white">Vikram R. · ★ 4.9</p>
            </div>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Phone className="h-4 w-4" />
            </span>
          </div>
          <div className="rounded-xl border border-[#262633] bg-[#0b0b0f] p-4">
            <p className="text-xs text-zinc-400">Total ({payment})</p>
            <p className="text-lg font-extrabold text-white">
              ₹{total}{" "}
              <span className="text-xs font-semibold text-emerald-400">(₹0 extra fees)</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-14 text-sm text-zinc-400">Loading tracker...</div>}>
      <TrackContent />
    </Suspense>
  );
}
