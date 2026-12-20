"use client";

import { useMemo, useState } from "react";
import { Search, Leaf } from "lucide-react";
import { BUDGET_BUCKETS, DISHES, type BudgetBucket } from "@/lib/data";
import { DishCard } from "./DishCard";

export function MenuExplorer({ showHeading = false }: { showHeading?: boolean }) {
  const [bucket, setBucket] = useState<BudgetBucket>("all");
  const [query, setQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"popular" | "price-asc" | "fastest">("popular");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = DISHES.filter((d) => {
      if (bucket !== "all" && !d.tags.includes(bucket)) return false;
      if (vegOnly && !d.isVeg) return false;
      if (
        q &&
        !`${d.name} ${d.restaurant} ${d.description}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "fastest") return [...list].sort((a, b) => a.etaMins - b.etaMins);
    return [...list].sort((a, b) => b.reviews - a.reviews);
  }, [bucket, query, vegOnly, sortBy]);

  return (
    <div className="space-y-6">
      {showHeading && (
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Budget Menu
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Everyday lowest prices matched to offline menus. Zero platform fee, zero packaging fee.
          </p>
        </div>
      )}

      {/* Search + Veg + Sort */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search biryani, kathi roll, dosa, fries..."
            aria-label="Search dishes"
            className="w-full rounded-xl border border-[#262633] bg-[#121218] py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
              vegOnly
                ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
                : "border-[#262633] bg-[#121218] text-zinc-300 hover:text-white"
            }`}
          >
            <Leaf className="h-3.5 w-3.5" />
            Veg Only
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort dishes"
            className="rounded-xl border border-[#262633] bg-[#121218] px-3 py-2.5 text-xs font-semibold text-zinc-200 outline-none focus:border-emerald-500"
          >
            <option value="popular">Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="fastest">Fastest Delivery</option>
          </select>
        </div>
      </div>

      {/* Cost-first Budget Buckets */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {BUDGET_BUCKETS.map((b) => {
          const active = bucket === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setBucket(b.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                active
                  ? "border-emerald-500 bg-emerald-500 text-zinc-950"
                  : "border-[#262633] bg-[#121218] text-zinc-300 hover:border-emerald-500/40 hover:text-white"
              }`}
            >
              {b.label}
              <span className={`ml-1.5 font-normal ${active ? "text-zinc-900" : "text-zinc-500"}`}>
                {b.hint}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#262633] bg-[#121218] p-12 text-center">
          <p className="text-base font-semibold text-white">No dishes match your filters</p>
          <button
            type="button"
            onClick={() => {
              setBucket("all");
              setQuery("");
              setVegOnly(false);
            }}
            className="mt-3 text-sm font-semibold text-emerald-400 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      )}
    </div>
  );
}
