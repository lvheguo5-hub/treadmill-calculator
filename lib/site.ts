import { resolveSiteUrl } from "@/lib/release-config.mjs";

export const siteConfig = {
  name: "Treadmill Lab",
  description:
    "Free browser-based treadmill calculators for pace, distance, incline effort, and estimated calories.",
  url: resolveSiteUrl(),
  themeColor: "#1c3028",
  backgroundColor: "#f5f6ed",
};

export const productRoutes = [
  { href: "/", label: "Calculator" },
  { href: "/treadmill-calorie-calculator", label: "Calories" },
  { href: "/treadmill-pace-calculator", label: "Pace" },
  { href: "/treadmill-pace-conversion-chart", label: "Pace chart" },
  { href: "/treadmill-incline-calculator", label: "Incline" },
  { href: "/treadmill-steps-calculator", label: "Steps" },
] as const;

export const trustRoutes = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/disclaimer", label: "Disclaimer" },
] as const;

export const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null;
