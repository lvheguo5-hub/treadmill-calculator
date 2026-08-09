export const DEFAULT_PREVIEW_SITE_URL =
  "https://treadmill-calculator-free.vercel.app";

function parseSiteOrigin(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid HTTPS origin.");
  }

  if (url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS.");
  }
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (url.pathname !== "/" && url.pathname !== "")
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL must contain only the site origin.");
  }

  return url.origin;
}

export function resolveSiteUrl(environment = process.env) {
  const indexSite = environment.NEXT_PUBLIC_INDEX_SITE === "true";
  const configuredSiteUrl = environment.NEXT_PUBLIC_SITE_URL?.trim();

  if (indexSite && !configuredSiteUrl) {
    throw new Error(
      "Indexing requires an explicit NEXT_PUBLIC_SITE_URL on the verified custom domain.",
    );
  }

  const siteUrl = parseSiteOrigin(configuredSiteUrl || DEFAULT_PREVIEW_SITE_URL);
  const hostname = new URL(siteUrl).hostname.toLowerCase().replace(/\.+$/, "");
  if (indexSite && (hostname === "vercel.app" || hostname.endsWith(".vercel.app"))) {
    throw new Error(
      "Indexing requires a verified custom domain; a vercel.app preview cannot be indexed.",
    );
  }

  return siteUrl;
}
