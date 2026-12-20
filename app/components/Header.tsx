"use client";

import Link from "next/link";
import { useState } from "react";
import { MapPin, ShoppingBag, Menu, X, ChevronDown, Bike } from "lucide-react";
import { useCart } from "./CartContext";

const LOCATIONS = [
  "Hinjewadi Phase 1, Pune",
  "Koramangala 4th Block, Bengaluru",
  "Gachibowli, Hyderabad",
  "Powai, Mumbai",
  "Sector 62, Noida",
];

export function Header() {
  const { totalCount, setIsOpen, location, setLocation, activeOrder } = useCart();
  const [locOpen, setLocOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#22222e] bg-[#0b0b0f]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-base font-black text-zinc-950 shadow-sm shadow-emerald-500/30">
              B
            </span>
            <span className="text-lg font-extrabold tracking-tight text-white">
              Bite<span className="text-emerald-400">Drop</span>
            </span>
          </Link>

          {/* Location selector */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setLocOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-full border border-[#262633] bg-[#121218] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-emerald-500/50 hover:text-white"
            >
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              <span className="max-w-[180px] truncate">{location}</span>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
            </button>
            {locOpen && (
              <div className="absolute left-0 mt-2 w-64 rounded-xl border border-[#262633] bg-[#121218] p-1.5 shadow-xl">
                {LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setLocation(loc);
                      setLocOpen(false);
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition ${
                      location === loc
                        ? "bg-emerald-500/15 font-semibold text-emerald-400"
                        : "text-zinc-300 hover:bg-white/5"
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{loc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-300 md:flex">
          <Link href="/menu" className="transition hover:text-white">
            Menu
          </Link>
          <Link href="/#why" className="transition hover:text-white">
            Zero Fees
          </Link>
          <Link href="/track" className="inline-flex items-center gap-1.5 transition hover:text-white">
            <Bike className="h-4 w-4 text-emerald-400" />
            Track Order
            {activeOrder && (
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-label="Active order" />
            )}
          </Link>
          <Link href="/#contact" className="transition hover:text-white">
            Contact
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400 sm:text-sm"
            aria-label={`Open cart with ${totalCount} items`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-zinc-950 px-1.5 text-[11px] font-bold text-emerald-400">
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenu((m) => !m)}
            className="rounded-lg border border-[#262633] p-2 text-zinc-300 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="border-t border-[#22222e] bg-[#0e0e14] px-4 py-4 md:hidden">
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-[#262633] bg-[#121218] px-3 py-2 text-xs text-zinc-300">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" />
            <span className="truncate">{location}</span>
          </div>
          <nav className="flex flex-col gap-1 text-sm font-medium text-zinc-200">
            <Link href="/menu" onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2 hover:bg-white/5">
              Full Menu
            </Link>
            <Link href="/#why" onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2 hover:bg-white/5">
              Why Zero Fees
            </Link>
            <Link href="/track" onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2 hover:bg-white/5">
              Track Order
            </Link>
            <Link href="/#contact" onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2 hover:bg-white/5">
              Partner / Contact
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
