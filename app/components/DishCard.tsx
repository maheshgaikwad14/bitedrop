"use client";

import Image from "next/image";
import { Minus, Plus, Star, Clock, Leaf } from "lucide-react";
import type { Dish } from "@/lib/data";
import { useCart } from "./CartContext";

export function DishCard({ dish }: { dish: Dish }) {
  const { items, addItem, updateQty } = useCart();
  const existing = items.find((i) => i.dish.id === dish.id);
  const qty = existing?.quantity ?? 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#262633] bg-[#121218] transition hover:border-emerald-500/40">
      <div className="relative aspect-square w-full overflow-hidden bg-[#181822]">
        <Image
          src={dish.image}
          alt={dish.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        {dish.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-[#ff6b35] px-2.5 py-1 text-[11px] font-bold text-white shadow">
            {dish.badge}
          </span>
        )}
        <span
          className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-md border bg-[#0b0b0f]/85 backdrop-blur-sm ${
            dish.isVeg ? "border-emerald-500 text-emerald-400" : "border-rose-500 text-rose-400"
          }`}
          title={dish.isVeg ? "Vegetarian" : "Non-Vegetarian"}
        >
          {dish.isVeg ? (
            <Leaf className="h-3.5 w-3.5" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-rose-400" />
          )}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-zinc-400">
          <span className="truncate font-medium text-emerald-400">{dish.restaurant}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-zinc-200">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {dish.rating}
          </span>
        </div>

        <h3 className="text-base font-bold leading-snug text-white">{dish.name}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
          {dish.description}
        </p>

        <div className="mt-3 flex items-center gap-3 text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 text-zinc-500" />
            {dish.etaMins} min
          </span>
          <span className={dish.deliveryFee === 0 ? "font-semibold text-emerald-400" : ""}>
            {dish.deliveryFee === 0 ? "Free delivery" : `₹${dish.deliveryFee} delivery`}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-white">₹{dish.price}</span>
            {dish.offlinePrice > dish.price ? (
              <span className="text-xs text-zinc-500 line-through">₹{dish.offlinePrice}</span>
            ) : (
              <span className="text-[11px] text-zinc-500">offline price</span>
            )}
          </div>

          {qty === 0 ? (
            <button
              type="button"
              onClick={() => addItem(dish)}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500 hover:text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" />
              ADD
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-2 py-1.5 text-xs font-bold text-zinc-950">
              <button
                type="button"
                onClick={() => updateQty(dish.id, -1)}
                className="rounded-md p-0.5 transition hover:bg-black/10"
                aria-label={`Remove one ${dish.name}`}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[16px] text-center">{qty}</span>
              <button
                type="button"
                onClick={() => updateQty(dish.id, 1)}
                className="rounded-md p-0.5 transition hover:bg-black/10"
                aria-label={`Add one more ${dish.name}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
