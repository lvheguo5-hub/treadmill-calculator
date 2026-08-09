function normalizeUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

export const siteConfig = {
  name: "Treadmill Lab",
  description:
    "Free browser-based treadmill calculators for pace, distance, incline effort, and estimated calories.",
  url: normalizeUrl(
    process.env.NEXT_PUBLIC_SITE_URL ??
      "https://treadmill-calculator-free.vercel.app",
  ),
  themeColor: "#1c3028",
  backgroundColor: "#f5f6ed",
};

export const productRoutes = [
  { href: "/", label: "Calculator" },
  { href: "/treadmill-calorie-calculator", label: "Calories" },
  { href: "/treadmill-pace-calculator", label: "Pace" },
  { href: "/treadmill-incline-calculator", label: "Incline" },
] as const;

export const trustRoutes = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/disclaimer", label: "Disclaimer" },
] as const;

export const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null;
