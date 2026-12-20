import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for using BiteDrop.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:py-16">
      <h1 className="text-3xl font-extrabold text-white">Terms of Service</h1>
      <p className="text-sm text-zinc-400">Last updated: December 2026</p>
      <section className="space-y-3 text-sm leading-relaxed text-zinc-300">
        <h2 className="text-lg font-bold text-white">1. Service Overview</h2>
        <p>
          BiteDrop is a budget-first food delivery web application designed to showcase transparent
          offline-price ordering with zero platform and packaging fees. Demo checkout flows do not
          charge real payment methods.
        </p>
        <h2 className="text-lg font-bold text-white">2. Pricing &amp; Availability</h2>
        <p>
          Menu items, pricing, and estimated delivery times displayed on this site are
          illustrative and subject to local kitchen availability.
        </p>
        <h2 className="text-lg font-bold text-white">3. Contact</h2>
        <p>
          Questions regarding these terms can be submitted through the contact form on our homepage.
        </p>
      </section>
    </article>
  );
}
