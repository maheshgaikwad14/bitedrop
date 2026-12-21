"use client";

import { useState } from "react";
import { RefreshCw, Lock, AlertCircle } from "lucide-react";
import {
  getAdminOrdersAction,
  updateOrderStatusAction,
  type LiveOrder,
  type OrderStatus,
} from "@/app/order-actions";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
];

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [orders, setOrders] = useState<LiveOrder[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadOrders = async (pass: string) => {
    setLoading(true);
    setError("");
    const res = await getAdminOrdersAction(pass);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Could not load orders.");
      return;
    }
    setUnlocked(true);
    setOrders(res.orders || []);
  };

  const changeStatus = async (orderCode: string, status: OrderStatus) => {
    const res = await updateOrderStatusAction(pin, orderCode, status);
    if (!res.ok) {
      setError(res.error || "Failed to update order status.");
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.order_code === orderCode ? { ...o, status } : o))
    );
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-[#262633] bg-[#121218] p-6 sm:p-8">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-extrabold text-white">Kitchen Dispatch Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Enter your <code>ADMIN_PIN</code> to manage live incoming orders.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadOrders(pin);
            }}
            className="mt-5 space-y-3"
          >
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Admin passcode"
              className="w-full rounded-xl border border-[#2a2a38] bg-[#0b0b0f] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading ? "Checking..." : "Open Kitchen Queue"}
            </button>
          </form>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Live Kitchen Queue</h1>
          <p className="text-sm text-zinc-400">{orders.length} recent orders</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadOrders(pin)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#262633] bg-[#121218] px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-emerald-500/40"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setUnlocked(false);
              setPin("");
              setOrders([]);
              setError("");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <Lock className="h-3.5 w-3.5" />
            Lock
          </button>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[#262633] bg-[#121218] p-12 text-center text-sm text-zinc-400">
          No orders yet. New customer orders will appear here live.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.order_code}
              className="rounded-2xl border border-[#262633] bg-[#121218] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-white">
                      #{order.order_code}
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
                      {order.status.replaceAll("_", " ").toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-300">
                    {order.customer_name} · {order.customer_phone}
                  </p>
                  <p className="text-xs text-zinc-400">{order.delivery_address}</p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-extrabold text-white">₹{order.total}</p>
                  <p className="text-xs text-zinc-400">{order.payment_method}</p>
                </div>
              </div>

              {order.order_items && order.order_items.length > 0 && (
                <p className="mt-3 border-t border-[#22222e] pt-3 text-xs text-zinc-300">
                  {order.order_items
                    .map((i) => `${i.quantity}× ${i.dish_name}`)
                    .join(" · ")}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => void changeStatus(order.order_code, opt.value)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      order.status === opt.value
                        ? "border-emerald-500 bg-emerald-500 text-zinc-950"
                        : "border-[#2a2a38] bg-[#0b0b0f] text-zinc-300 hover:border-emerald-500/50"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
