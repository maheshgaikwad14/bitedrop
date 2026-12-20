import type { Metadata } from "next";
import { MenuExplorer } from "../components/MenuExplorer";

export const metadata: Metadata = {
  title: "Budget Menu",
  description: "Browse meals under ₹99, ₹149, value combos, and free delivery picks on BiteDrop.",
};

export default function MenuPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <MenuExplorer showHeading />
    </div>
  );
}
