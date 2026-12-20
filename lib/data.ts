export type BudgetBucket =
  | "all"
  | "under-99"
  | "under-149"
  | "free-delivery"
  | "combos"
  | "late-night";

export interface Dish {
  id: string;
  name: string;
  restaurant: string;
  description: string;
  price: number;
  offlinePrice: number;
  deliveryFee: number;
  rating: number;
  reviews: number;
  etaMins: number;
  isVeg: boolean;
  tags: BudgetBucket[];
  image: string;
  badge?: string;
}

export const SITE_CONFIG = {
  name: "BiteDrop",
  tagline: "Everyday meals at offline prices. ₹0 platform fee.",
  description:
    "Order budget-friendly meals starting at ₹49 with ₹0 platform fees, ₹0 packaging charges, and transparent delivery. Built for students and everyday cravings.",
  email: "hello@bitedrop.app",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://bitedrop.vercel.app",
};

export const BUDGET_BUCKETS: { id: BudgetBucket; label: string; hint: string }[] = [
  { id: "all", label: "All Picks", hint: "Full menu" },
  { id: "under-99", label: "Under ₹99", hint: "Pocket meals" },
  { id: "under-149", label: "Under ₹149", hint: "Daily fuel" },
  { id: "free-delivery", label: "Free Delivery", hint: "₹0 drop fee" },
  { id: "combos", label: "Value Combos", hint: "Best savings" },
  { id: "late-night", label: "Late Night", hint: "Till 2 AM" },
];

export const DISHES: Dish[] = [
  {
    id: "chicken-biryani-bowl",
    name: "Hyderabadi Chicken Biryani Bowl",
    restaurant: "Deccan Handi",
    description: "Fragrant basmati rice, tender spiced chicken, caramelized onions & cool raita.",
    price: 129,
    offlinePrice: 129,
    deliveryFee: 0,
    rating: 4.6,
    reviews: 1280,
    etaMins: 24,
    isVeg: false,
    tags: ["under-149", "free-delivery", "late-night"],
    image: "/images/biryani_bowl_1797787027496.jpg",
    badge: "Bestseller",
  },
  {
    id: "tikka-kathi-roll",
    name: "Charred Chicken Tikka Kathi Roll",
    restaurant: "Roll Express",
    description: "Flaky paratha wrap loaded with smoky tikka, pickled onions & mint chutney.",
    price: 89,
    offlinePrice: 89,
    deliveryFee: 0,
    rating: 4.5,
    reviews: 842,
    etaMins: 19,
    isVeg: false,
    tags: ["under-99", "under-149", "free-delivery", "late-night"],
    image: "/images/kathi_roll_1797787005010.jpg",
    badge: "Under ₹99",
  },
  {
    id: "peri-peri-loaded-fries",
    name: "Peri-Peri Cheese Loaded Fries",
    restaurant: "Crisp Shack",
    description: "Double-fried golden fries drenched in warm cheddar sauce, jalapeños & spice dust.",
    price: 79,
    offlinePrice: 79,
    deliveryFee: 15,
    rating: 4.4,
    reviews: 615,
    etaMins: 17,
    isVeg: true,
    tags: ["under-99", "under-149", "late-night"],
    image: "/images/loaded_fries_1797787015224.jpg",
    badge: "Hot Pick",
  },
  {
    id: "student-feast-combo",
    name: "BiteDrop Value Feast Combo",
    restaurant: "Campus Kitchen",
    description: "Mini biryani bowl, half kathi roll & peri-peri fries — built to crush big hunger.",
    price: 179,
    offlinePrice: 210,
    deliveryFee: 0,
    rating: 4.8,
    reviews: 2140,
    etaMins: 28,
    isVeg: false,
    tags: ["combos", "free-delivery", "late-night"],
    image: "/images/hero_feast_1797787018152.jpg",
    badge: "Save ₹31",
  },
  {
    id: "mini-biryani-box",
    name: "Crispy Paneer Tikka Burger",
    restaurant: "Bun & Spice",
    description: "Golden spiced paneer patty, melted cheddar, crunchy slaw & mint mayo on brioche.",
    price: 95,
    offlinePrice: 95,
    deliveryFee: 0,
    rating: 4.6,
    reviews: 740,
    etaMins: 20,
    isVeg: true,
    tags: ["under-99", "under-149", "free-delivery", "late-night"],
    image: "/images/paneer_burger_1797787037850.jpg",
    badge: "Under ₹99",
  },
  {
    id: "masala-dosa-plate",
    name: "Golden Masala Dosa & Sambar",
    restaurant: "Dakshin Tiffin",
    description: "Crisp fermented crepe stuffed with spiced potato, coconut chutney & hot sambar.",
    price: 69,
    offlinePrice: 69,
    deliveryFee: 0,
    rating: 4.7,
    reviews: 1120,
    etaMins: 18,
    isVeg: true,
    tags: ["under-99", "under-149", "free-delivery"],
    image: "/images/masala_dosa_1797787048889.jpg",
    badge: "₹69 Deal",
  },
  {
    id: "double-roll-combo",
    name: "Double Kathi Roll Duo",
    restaurant: "Roll Express",
    description: "Two full charred kathi rolls with extra mint dip — ideal for sharing or meal prep.",
    price: 159,
    offlinePrice: 178,
    deliveryFee: 0,
    rating: 4.7,
    reviews: 930,
    etaMins: 21,
    isVeg: false,
    tags: ["combos", "free-delivery", "late-night"],
    image: "/images/kathi_roll_1797787005010.jpg",
    badge: "2x Value",
  },
  {
    id: "masala-fries-bucket",
    name: "Late-Night Masala Fries Bucket",
    restaurant: "Crisp Shack",
    description: "Jumbo bucket of crispy masala fries with cheese & garlic dips.",
    price: 119,
    offlinePrice: 119,
    deliveryFee: 15,
    rating: 4.5,
    reviews: 512,
    etaMins: 18,
    isVeg: true,
    tags: ["under-149", "combos", "late-night"],
    image: "/images/loaded_fries_1797787015224.jpg",
  },
  {
    id: "classic-hostel-combo",
    name: "Hostel Survival Meal Box",
    restaurant: "Campus Kitchen",
    description: "Single roll, salted fries & chilled spiced lemonade at a flat student price.",
    price: 139,
    offlinePrice: 165,
    deliveryFee: 0,
    rating: 4.6,
    reviews: 1084,
    etaMins: 25,
    isVeg: true,
    tags: ["under-149", "free-delivery", "combos"],
    image: "/images/hero_feast_1797787018152.jpg",
    badge: "Student Fav",
  },
];

export const TESTIMONIALS = [
  {
    name: "Rohan K.",
    role: "CS Student, Pune",
    quote: "Finally an app where a ₹99 meal actually costs ₹99 at checkout. Zero surprise fees.",
  },
  {
    name: "Ananya S.",
    role: "Product Designer, Bengaluru",
    quote: "The bill comparison alone sold me. I switched my daily lunch order to BiteDrop last month.",
  },
  {
    name: "Kabir M.",
    role: "Software Engineer, Hyderabad",
    quote: "Fast late-night drops, honest offline menu prices, and clean live order tracking.",
  },
];
