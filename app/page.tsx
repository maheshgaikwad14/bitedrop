import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bike,
  Clock,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { TESTIMONIALS } from "@/lib/data";
import { MenuExplorer } from "./components/MenuExplorer";
import { ContactForm } from "./components/ContactForm";

export default function HomePage() {
  return (
    <div className="overflow-x-clip">
      {/* Hero */}
      <section className="relative border-b border-[#1c1c26]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              Everyday lowest prices · Zero hidden fees
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Meals under ₹99.{" "}
              <span className="text-emerald-400">No bill shock.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Order local favorites at real offline menu prices with{" "}
              <strong className="font-semibold text-zinc-200">₹0 platform fee</strong>,{" "}
              <strong className="font-semibold text-zinc-200">₹0 packaging charges</strong>, and
              fast doorstep delivery.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#menu"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-zinc-950 transition hover:bg-emerald-400"
              >
                Order Now
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2a2a38] bg-[#121218] px-6 py-3.5 text-sm font-semibold text-zinc-200 transition hover:border-emerald-500/40 hover:text-white"
              >
                <Bike className="h-4 w-4 text-emerald-400" />
                Live Tracker
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[#1e1e28] pt-6">
              <div>
                <p className="text-xl font-extrabold text-white sm:text-2xl">₹0</p>
                <p className="text-xs text-zinc-400">Platform fee</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-white sm:text-2xl">₹0</p>
                <p className="text-xs text-zinc-400">Packaging charge</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-white sm:text-2xl">22 min</p>
                <p className="text-xs text-zinc-400">Avg. drop time</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-[#262633] bg-[#121218] shadow-2xl shadow-emerald-950/20">
              <Image
                src="/images/hero_feast_1797787018152.jpg"
                alt="BiteDrop budget feast with biryani bowl, crispy paneer burger, masala fries, and iced tea"
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0b0f]/95 via-[#0b0b0f]/45 to-transparent p-5">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#0b0b0f]/80 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  BiteDrop Value Feast · ₹179 (Free Delivery)
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Budget Menu Explorer */}
      <section id="menu" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Shop by budget
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Pocket-friendly picks near you
            </h2>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
          >
            View full menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <MenuExplorer />
      </section>

      {/* Zero-Fee Bento Grid + Bill Comparison */}
      <section id="why" className="border-y border-[#1c1c26] bg-[#0e0e14]/60 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Why BiteDrop
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              See where your money actually goes
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Bill comparison card */}
            <div className="rounded-2xl border border-[#262633] bg-[#121218] p-6 lg:col-span-7">
              <h3 className="text-lg font-bold text-white">Typical Checkout Comparison</h3>
              <p className="mt-1 text-sm text-zinc-400">
                Same Chicken Biryani Bowl ordered on a regular delivery app vs BiteDrop.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#2a2a38] bg-[#0b0b0f] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Regular App
                  </p>
                  <div className="mt-3 space-y-2 text-sm text-zinc-300">
                    <div className="flex justify-between"><span>Item price (inflated)</span><span>₹179</span></div>
                    <div className="flex justify-between"><span>Packaging charge</span><span>₹25</span></div>
                    <div className="flex justify-between"><span>Platform fee</span><span>₹10</span></div>
                    <div className="flex justify-between"><span>Delivery fee</span><span>₹34</span></div>
                    <div className="flex justify-between border-t border-[#22222e] pt-2 text-base font-extrabold text-rose-400">
                      <span>Total</span><span>₹248</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    BiteDrop
                  </p>
                  <div className="mt-3 space-y-2 text-sm text-zinc-200">
                    <div className="flex justify-between"><span>Offline menu price</span><span>₹129</span></div>
                    <div className="flex justify-between text-emerald-400"><span>Packaging charge</span><span>₹0</span></div>
                    <div className="flex justify-between text-emerald-400"><span>Platform fee</span><span>₹0</span></div>
                    <div className="flex justify-between text-emerald-400"><span>Delivery fee</span><span>FREE</span></div>
                    <div className="flex justify-between border-t border-emerald-500/20 pt-2 text-base font-extrabold text-emerald-400">
                      <span>Total</span><span>₹129</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs font-semibold text-emerald-400">
                You save ₹119 on a single meal — every single day.
              </p>
            </div>

            {/* Side bento cards */}
            <div className="grid gap-5 lg:col-span-5">
              <div className="rounded-2xl border border-[#262633] bg-[#121218] p-6">
                <Wallet className="h-6 w-6 text-emerald-400" />
                <h3 className="mt-3 text-base font-bold text-white">Offline Price Match</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  No hidden 25–30% menu markups. What you pay at the counter is what you pay in-app.
                </p>
              </div>
              <div className="rounded-2xl border border-[#262633] bg-[#121218] p-6">
                <ShieldCheck className="h-6 w-6 text-[#ff6b35]" />
                <h3 className="mt-3 text-base font-bold text-white">Student &amp; Hostel Friendly</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Fast gate drops, UPI &amp; Cash on Delivery, and flat combos under ₹149 for late nights.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            How it works
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            From craving to doorstep in 3 taps
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: BadgeCheck,
              title: "Pick by budget",
              text: "Filter meals under ₹99, ₹149, or free delivery picks without endless coupon hunting.",
            },
            {
              step: "02",
              icon: Wallet,
              title: "Checkout transparently",
              text: "Pay via UPI, Card, or Cash on Delivery with ₹0 platform and packaging fees.",
            },
            {
              step: "03",
              icon: Clock,
              title: "Track live to your door",
              text: "Follow kitchen prep, pickup, and ETA in real time on our clean order tracker.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#262633] bg-[#121218] p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-emerald-400">STEP {item.step}</span>
                <item.icon className="h-5 w-5 text-zinc-400" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-white">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-[#1c1c26] bg-[#0e0e14]/50 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Loved by daily eaters
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-[#262633] bg-[#121218] p-6"
              >
                <p className="text-sm leading-relaxed text-zinc-200">&ldquo;{t.quote}&rdquo;</p>
                <footer className="mt-5 border-t border-[#22222e] pt-4">
                  <p className="text-sm font-bold text-white">{t.name}</p>
                  <p className="text-xs text-zinc-400">{t.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Contact / Partner Form */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Contact &amp; Partners
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              List your kitchen or reach out to us
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400">
              Run a local eatery, cloud kitchen, or campus canteen? Get zero-markup onboarding and
              more daily orders. Support inquiries get a reply within 24 hours.
            </p>
          </div>
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
