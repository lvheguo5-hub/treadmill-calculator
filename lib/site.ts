function normalizeUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? "Example SEO Site",
  description:
    process.env.NEXT_PUBLIC_SITE_DESCRIPTION ??
    "A fast, useful website with one clear purpose.",
  url: normalizeUrl(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com",
  ),
  themeColor: process.env.NEXT_PUBLIC_THEME_COLOR ?? "#0f172a",
  backgroundColor:
    process.env.NEXT_PUBLIC_BACKGROUND_COLOR ?? "#0f172a",
};

export const productRoutes = [{ href: "/", label: "Home" }] as const;

export const trustRoutes = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

export const contactEmail =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "REPLACE_BEFORE_LAUNCH";
