"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { Dish } from "@/lib/data";

export interface CartItem {
  dish: Dish;
  quantity: number;
}

export interface ActiveOrder {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: "UPI" | "Card" | "COD";
  address: string;
  placedAt: number;
  etaMins: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (dish: Dish) => void;
  updateQty: (dishId: string, delta: number) => void;
  clearCart: () => void;
  totalCount: number;
  subtotal: number;
  deliveryFee: number;
  grandTotal: number;
  activeOrder: ActiveOrder | null;
  placeOrder: (paymentMethod: "UPI" | "Card" | "COD", address: string) => ActiveOrder;
  saveLocalOrder: (order: ActiveOrder) => void;
  location: string;
  setLocation: (loc: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = "bitedrop_cart_v1";
const ORDER_KEY = "bitedrop_order_v1";
const STORE_EVENT = "bitedrop_store_change";

function subscribeStore(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

function getCartSnapshot(): string {
  try {
    return localStorage.getItem(CART_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getOrderSnapshot(): string {
  try {
    return localStorage.getItem(ORDER_KEY) ?? "null";
  } catch {
    return "null";
  }
}

function writeStore(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // Ignore storage quota issues
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const rawCart = useSyncExternalStore(subscribeStore, getCartSnapshot, () => "[]");
  const rawOrder = useSyncExternalStore(subscribeStore, getOrderSnapshot, () => "null");

  const [isOpen, setIsOpen] = useState(false);
  const [location, setLocation] = useState("Hinjewadi Phase 1, Pune");

  const items = useMemo<CartItem[]>(() => {
    try {
      const parsed = JSON.parse(rawCart);
      return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
    } catch {
      return [];
    }
  }, [rawCart]);

  const activeOrder = useMemo<ActiveOrder | null>(() => {
    try {
      const parsed = JSON.parse(rawOrder);
      return parsed && typeof parsed === "object" ? (parsed as ActiveOrder) : null;
    } catch {
      return null;
    }
  }, [rawOrder]);

  const addItem = (dish: Dish) => {
    const existing = items.find((i) => i.dish.id === dish.id);
    const next = existing
      ? items.map((i) =>
          i.dish.id === dish.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      : [...items, { dish, quantity: 1 }];
    writeStore(CART_KEY, next);
  };

  const updateQty = (dishId: string, delta: number) => {
    const next = items
      .map((i) =>
        i.dish.id === dishId ? { ...i, quantity: i.quantity + delta } : i
      )
      .filter((i) => i.quantity > 0);
    writeStore(CART_KEY, next);
  };

  const clearCart = () => writeStore(CART_KEY, []);

  const { totalCount, subtotal, deliveryFee, grandTotal } = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const sub = items.reduce((sum, i) => sum + i.dish.price * i.quantity, 0);
    const freeEligible =
      items.length === 0 ||
      sub >= 149 ||
      items.every((i) => i.dish.deliveryFee === 0);
    const del = freeEligible ? 0 : 15;
    return {
      totalCount: count,
      subtotal: sub,
      deliveryFee: del,
      grandTotal: sub + del,
    };
  }, [items]);

  const placeOrder = (
    paymentMethod: "UPI" | "Card" | "COD",
    address: string
  ): ActiveOrder => {
    const order: ActiveOrder = {
      id: `BD-${Math.floor(100000 + Math.random() * 900000)}`,
      items,
      subtotal,
      deliveryFee,
      total: grandTotal,
      paymentMethod,
      address: address.trim() || location,
      placedAt: Date.now(),
      etaMins: Math.max(...items.map((i) => i.dish.etaMins), 20),
    };
    writeStore(ORDER_KEY, order);
    writeStore(CART_KEY, []);
    setIsOpen(false);
    return order;
  };

  const saveLocalOrder = (order: ActiveOrder) => {
    writeStore(ORDER_KEY, order);
    writeStore(CART_KEY, []);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        updateQty,
        clearCart,
        totalCount,
        subtotal,
        deliveryFee,
        grandTotal,
        activeOrder,
        placeOrder,
        saveLocalOrder,
        location,
        setLocation,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
