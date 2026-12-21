"use server";

import { randomInt } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { DISHES } from "@/lib/data";
import {
  checkRateLimit,
  ORDER_CODE_RE,
  PHONE_RE,
  safeEqualSecret,
  sanitizeText,
} from "@/lib/security";

export type OrderStatus =
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

const ALLOWED_STATUSES: readonly OrderStatus[] = [
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export interface LiveOrderItem {
  dish_id: string;
  dish_name: string;
  restaurant: string;
  unit_price: number;
  quantity: number;
}

export interface LiveOrder {
  id?: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  payment_method: "UPI" | "Card" | "COD";
  payment_status: "pending" | "paid" | "failed";
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total: number;
  eta_mins: number;
  created_at: string;
  order_items?: LiveOrderItem[];
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function isBackendConfigured(): Promise<boolean> {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export async function createOrderAction(input: {
  items: { dishId: string; quantity: number }[];
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  paymentMethod: "UPI" | "Card" | "COD";
}): Promise<{
  ok: boolean;
  persisted: boolean;
  order?: LiveOrder;
  error?: string;
}> {
  const rl = await checkRateLimit("create_order", 10, 60_000);
  if (!rl.allowed) {
    return {
      ok: false,
      persisted: false,
      error: `Too many order attempts. Please wait ${rl.retryAfterSec}s and try again.`,
    };
  }

  const name = sanitizeText(String(input.customerName || ""), 120);
  const phone = String(input.customerPhone || "").replace(/[^\d+]/g, "").slice(0, 16);
  const address = sanitizeText(String(input.deliveryAddress || ""), 500);
  const allowedMethods = new Set(["UPI", "Card", "COD"]);
  const paymentMethod = allowedMethods.has(input.paymentMethod)
    ? input.paymentMethod
    : "COD";

  if (name.length < 2) {
    return { ok: false, persisted: false, error: "Please enter your name." };
  }
  if (!PHONE_RE.test(phone)) {
    return { ok: false, persisted: false, error: "Please enter a valid mobile number." };
  }
  if (address.length < 5) {
    return { ok: false, persisted: false, error: "Please enter a delivery address." };
  }
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 30) {
    return { ok: false, persisted: false, error: "Your cart is empty or invalid." };
  }

  // Aggregate duplicate dishIds and recompute authoritative prices server-side
  const qtyByDish = new Map<string, number>();
  for (const raw of input.items) {
    if (!raw || typeof raw.dishId !== "string") continue;
    const rawQty = Math.floor(Number(raw.quantity) || 0);
    if (rawQty <= 0) continue;
    const prev = qtyByDish.get(raw.dishId) ?? 0;
    qtyByDish.set(raw.dishId, Math.min(20, prev + rawQty));
  }

  const resolvedItems: LiveOrderItem[] = [];
  let maxEta = 20;
  let allFree = true;

  for (const [dishId, qty] of qtyByDish.entries()) {
    const dish = DISHES.find((d) => d.id === dishId);
    if (!dish) continue;
    resolvedItems.push({
      dish_id: dish.id,
      dish_name: dish.name,
      restaurant: dish.restaurant,
      unit_price: dish.price,
      quantity: qty,
    });
    if (dish.etaMins > maxEta) maxEta = dish.etaMins;
    if (dish.deliveryFee > 0) allFree = false;
  }

  if (resolvedItems.length === 0) {
    return { ok: false, persisted: false, error: "No valid menu items found." };
  }

  const subtotal = resolvedItems.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const delivery_fee = subtotal >= 149 || allFree ? 0 : 15;
  const total = subtotal + delivery_fee;
  // Cryptographically secure 6-digit order code
  const order_code = `BD-${randomInt(100000, 1000000)}`;

  const orderDraft: LiveOrder = {
    order_code,
    customer_name: name,
    customer_phone: phone,
    delivery_address: address,
    payment_method: paymentMethod,
    payment_status: "pending",
    status: "confirmed",
    subtotal,
    delivery_fee,
    total,
    eta_mins: maxEta,
    created_at: new Date().toISOString(),
    order_items: resolvedItems,
  };

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { ok: true, persisted: false, order: orderDraft };
  }

  try {
    const { data: inserted, error: orderErr } = await supabase
      .from("orders")
      .insert([
        {
          order_code,
          customer_name: name,
          customer_phone: phone,
          delivery_address: address,
          payment_method: paymentMethod,
          payment_status: "pending",
          status: "confirmed",
          subtotal,
          delivery_fee,
          total,
          eta_mins: maxEta,
        },
      ])
      .select("id, order_code, status, subtotal, delivery_fee, total, eta_mins, payment_method, payment_status, created_at, delivery_address, customer_name")
      .single();

    if (orderErr || !inserted) {
      console.error("order_insert_failed", orderErr?.code ?? "unknown");
      return {
        ok: false,
        persisted: false,
        error: "Could not save order right now. Please try again.",
      };
    }

    const { error: itemsErr } = await supabase.from("order_items").insert(
      resolvedItems.map((i) => ({
        order_id: inserted.id,
        ...i,
      }))
    );

    if (itemsErr) {
      console.error("order_items_insert_failed", itemsErr.code ?? "unknown");
      // Clean up orphan order row so kitchen never receives an empty order
      await supabase.from("orders").delete().eq("id", inserted.id);
      return {
        ok: false,
        persisted: false,
        error: "Could not save order items. Please try again.",
      };
    }

    return {
      ok: true,
      persisted: true,
      order: {
        ...(inserted as LiveOrder),
        customer_phone: "",
        order_items: resolvedItems,
      },
    };
  } catch {
    console.error("order_create_exception");
    return { ok: false, persisted: false, error: "Server error placing order." };
  }
}

export async function getOrderByCodeAction(orderCode: string): Promise<{
  ok: boolean;
  persisted: boolean;
  order?: LiveOrder;
  error?: string;
}> {
  const rl = await checkRateLimit("track_order", 30, 60_000);
  if (!rl.allowed) {
    return { ok: false, persisted: true, error: "Too many requests. Please slow down." };
  }

  const code = sanitizeText(String(orderCode || ""), 20).toUpperCase();
  if (!ORDER_CODE_RE.test(code)) {
    return { ok: false, persisted: true, error: "Invalid Order ID format (expected BD-123456)." };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return { ok: false, persisted: false, error: "Backend not connected." };

  const { data, error } = await supabase
    .from("orders")
    .select(
      "order_code, status, subtotal, delivery_fee, total, eta_mins, payment_method, payment_status, created_at, delivery_address, order_items(dish_id, dish_name, restaurant, unit_price, quantity)"
    )
    .eq("order_code", code)
    .maybeSingle();

  if (error) {
    console.error("order_lookup_failed", error.code ?? "unknown");
    return { ok: false, persisted: true, error: "Could not fetch order status." };
  }
  if (!data) {
    return { ok: false, persisted: true, error: `Order ${code} not found.` };
  }
  const rawAddr = String((data as { delivery_address?: string }).delivery_address || "");
  const addrParts = rawAddr.split(",").map((p) => p.trim()).filter(Boolean);
  const maskedAddress =
    addrParts.length > 1 ? `••••, ${addrParts.slice(-2).join(", ")}` : "Verified address";

  return {
    ok: true,
    persisted: true,
    // Strip customer PII (name, phone, exact street/flat) on public tracking endpoint
    order: {
      ...(data as unknown as LiveOrder),
      customer_name: "",
      customer_phone: "",
      delivery_address: maskedAddress,
    },
  };
}

function checkAdminPin(pin: string): boolean {
  const expected = process.env.ADMIN_PIN || "";
  return safeEqualSecret(pin, expected);
}

export async function getAdminOrdersAction(pin: string): Promise<{
  ok: boolean;
  orders?: LiveOrder[];
  error?: string;
}> {
  const rl = await checkRateLimit("admin_auth", 8, 60_000);
  if (!rl.allowed) {
    return {
      ok: false,
      error: `Too many passcode attempts. Try again in ${rl.retryAfterSec}s.`,
    };
  }

  if (!process.env.ADMIN_PIN) {
    return { ok: false, error: "ADMIN_PIN is not configured on the server." };
  }
  if (!checkAdminPin(String(pin || ""))) {
    return { ok: false, error: "Invalid admin passcode." };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { ok: false, error: "Server database is not configured." };
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("admin_orders_load_failed", error.code ?? "unknown");
    return { ok: false, error: "Could not load orders." };
  }
  return { ok: true, orders: (data || []) as LiveOrder[] };
}

export async function updateOrderStatusAction(
  pin: string,
  orderCode: string,
  status: OrderStatus
): Promise<{ ok: boolean; error?: string }> {
  const rl = await checkRateLimit("admin_update", 20, 60_000);
  if (!rl.allowed) {
    return { ok: false, error: "Rate limit exceeded. Please wait." };
  }

  if (!checkAdminPin(String(pin || ""))) {
    return { ok: false, error: "Unauthorized." };
  }
  if (!ORDER_CODE_RE.test(orderCode)) {
    return { ok: false, error: "Invalid order code." };
  }
  if (!ALLOWED_STATUSES.includes(status)) {
    return { ok: false, error: "Invalid status." };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return { ok: false, error: "Server database is not configured." };

  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("order_code", orderCode);

  if (error) {
    console.error("admin_order_update_failed", error.code ?? "unknown");
    return { ok: false, error: "Could not update order status." };
  }
  return { ok: true };
}
