"use server";

import { createClient } from "@supabase/supabase-js";
import { DISHES } from "@/lib/data";

export type OrderStatus =
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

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

function getSupabaseServer(preferServiceRole = false) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    (preferServiceRole && process.env.SUPABASE_SERVICE_ROLE_KEY) ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;
  return createClient(url, key);
}

export async function isBackendConfigured(): Promise<boolean> {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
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
  const name = input.customerName.trim();
  const phone = input.customerPhone.replace(/[^\d+]/g, "").trim();
  const address = input.deliveryAddress.trim();

  if (name.length < 2) {
    return { ok: false, persisted: false, error: "Please enter your name." };
  }
  if (phone.length < 8) {
    return { ok: false, persisted: false, error: "Please enter a valid phone number." };
  }
  if (address.length < 5) {
    return { ok: false, persisted: false, error: "Please enter a delivery address." };
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    return { ok: false, persisted: false, error: "Your cart is empty." };
  }

  // Recompute authoritative prices server-side (never trust client totals)
  const resolvedItems: LiveOrderItem[] = [];
  let maxEta = 20;
  let allFree = true;

  for (const raw of input.items) {
    const qty = Math.max(1, Math.min(20, Math.floor(Number(raw.quantity) || 0)));
    const dish = DISHES.find((d) => d.id === raw.dishId);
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
  const order_code = `BD-${Math.floor(100000 + Math.random() * 900000)}`;

  const orderDraft: LiveOrder = {
    order_code,
    customer_name: name,
    customer_phone: phone,
    delivery_address: address,
    payment_method: input.paymentMethod,
    payment_status: "pending",
    status: "confirmed",
    subtotal,
    delivery_fee,
    total,
    eta_mins: maxEta,
    created_at: new Date().toISOString(),
    order_items: resolvedItems,
  };

  const supabase = getSupabaseServer(true);
  if (!supabase) {
    // Graceful local-demo fallback until Supabase keys are configured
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
          payment_method: input.paymentMethod,
          payment_status: "pending",
          status: "confirmed",
          subtotal,
          delivery_fee,
          total,
          eta_mins: maxEta,
        },
      ])
      .select("*")
      .single();

    if (orderErr || !inserted) {
      console.error("Order insert failed:", orderErr?.message);
      return {
        ok: false,
        persisted: false,
        error: "Could not save order to database. Check Supabase schema/keys.",
      };
    }

    const { error: itemsErr } = await supabase.from("order_items").insert(
      resolvedItems.map((i) => ({
        order_id: inserted.id,
        ...i,
      }))
    );

    if (itemsErr) {
      console.error("Order items insert failed:", itemsErr.message);
    }

    return {
      ok: true,
      persisted: true,
      order: { ...(inserted as LiveOrder), order_items: resolvedItems },
    };
  } catch (err) {
    console.error("createOrderAction error:", err);
    return { ok: false, persisted: false, error: "Server error placing order." };
  }
}

export async function getOrderByCodeAction(orderCode: string): Promise<{
  ok: boolean;
  persisted: boolean;
  order?: LiveOrder;
  error?: string;
}> {
  const code = orderCode.trim().toUpperCase();
  if (!code) return { ok: false, persisted: false, error: "Order ID required." };

  const supabase = getSupabaseServer(true);
  if (!supabase) return { ok: false, persisted: false, error: "Backend not connected." };

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("order_code", code)
    .maybeSingle();

  if (error) {
    return { ok: false, persisted: true, error: error.message };
  }
  if (!data) {
    return { ok: false, persisted: true, error: `Order ${code} not found.` };
  }
  return { ok: true, persisted: true, order: data as LiveOrder };
}

function checkAdminPin(pin: string): boolean {
  const expected = process.env.ADMIN_PIN || "";
  return expected.length > 0 && pin === expected;
}

export async function getAdminOrdersAction(pin: string): Promise<{
  ok: boolean;
  orders?: LiveOrder[];
  error?: string;
}> {
  if (!process.env.ADMIN_PIN) {
    return {
      ok: false,
      error: "ADMIN_PIN is not set in environment variables.",
    };
  }
  if (!checkAdminPin(pin)) {
    return { ok: false, error: "Invalid admin passcode." };
  }
  const supabase = getSupabaseServer(true);
  if (!supabase) {
    return {
      ok: false,
      error: "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    };
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return { ok: false, error: error.message };
  return { ok: true, orders: (data || []) as LiveOrder[] };
}

export async function updateOrderStatusAction(
  pin: string,
  orderCode: string,
  status: OrderStatus
): Promise<{ ok: boolean; error?: string }> {
  if (!checkAdminPin(pin)) return { ok: false, error: "Unauthorized." };
  const supabase = getSupabaseServer(true);
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("order_code", orderCode);

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
