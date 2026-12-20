import Link from "next/link";
import { SITE_CONFIG } from "@/lib/data";

export function Footer() {
  return (
    <footer className="border-t border-[#22222e] bg-[#09090d]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-sm font-black text-zinc-950">
                B
              </span>
              <span className="text-lg font-extrabold text-white">
                Bite<span className="text-emerald-400">Drop</span>
              </span>
            </Link>
            <p className="text-sm text-zinc-400">
              {SITE_CONFIG.tagline}
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-300">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link href="/menu" className="hover:text-white">Full Menu</Link></li>
              <li><Link href="/track" className="hover:text-white">Track Order</Link></li>
              <li><Link href="/#why" className="hover:text-white">Bill Comparison</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-300">
              Company
            </h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link href="/#contact" className="hover:text-white">Partner With Us</Link></li>
              <li><Link href="/admin" className="hover:text-white">Kitchen Dashboard</Link></li>
              <li><Link href="/#contact" className="hover:text-white">Support</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-300">
              Legal
            </h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#1e1e28] pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.</p>
          <p>Demo budget food delivery web app built with Next.js &amp; Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  );
}
