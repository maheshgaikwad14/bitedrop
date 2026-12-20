import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How BiteDrop collects, uses, and protects your personal information.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:py-16">
      <h1 className="text-3xl font-extrabold text-white">Privacy Policy</h1>
      <p className="text-sm text-zinc-400">Last updated: December 2026</p>
      <section className="space-y-3 text-sm leading-relaxed text-zinc-300">
        <h2 className="text-lg font-bold text-white">1. Information We Collect</h2>
        <p>
          When you submit our contact or partner inquiry form, we collect your name, email address,
          and message solely to respond to your request. Cart items and demo order tracking data
          are stored locally in your browser via <code>localStorage</code>.
        </p>
        <h2 className="text-lg font-bold text-white">2. How We Use Information</h2>
        <p>
          Contact form submissions are stored securely in Supabase with Row Level Security enabled
          so only authorized staff can view them. We never sell or rent your personal data.
        </p>
        <h2 className="text-lg font-bold text-white">3. Analytics</h2>
        <p>
          We use privacy-friendly Vercel Analytics and Speed Insights to monitor site reliability
          and page performance without cross-site tracking cookies.
        </p>
      </section>
    </article>
  );
}
