export const DEFAULT_PREVIEW_SITE_URL =
  "https://treadmill-calculator-free.vercel.app";

const PREVIEW_HOST_SUFFIXES = [
  "vercel.app",
  "netlify.app",
  "pages.dev",
  "github.io",
];
const RESERVED_DOMAIN_SUFFIXES = [
  "example.com",
  "example.net",
  "example.org",
];
const RESERVED_HOST_SUFFIXES = ["example", "invalid", "test"];

function indexingConfigurationError(reason) {
  return new Error(
    `Indexing requires a verified custom domain with an HTTPS origin; ${reason}.`,
  );
}

function isHostOrSubdomain(hostname, suffix) {
  return hostname === suffix || hostname.endsWith(`.${suffix}`);
}

function rawAuthority(rawUrl) {
  return rawUrl.slice(rawUrl.indexOf("//") + 2).split(/[/?#]/, 1)[0];
}

function hasExplicitPort(authority) {
  const host = authority.slice(authority.lastIndexOf("@") + 1);
  if (host.startsWith("[")) {
    return host.slice(host.indexOf("]") + 1).startsWith(":");
  }
  return host.includes(":");
}

function isIpLiteral(hostname) {
  return hostname.startsWith("[") || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname);
}

function assertIndexableProductionOrigin(rawSiteUrl) {
  const url = new URL(rawSiteUrl);
  const authority = rawAuthority(rawSiteUrl);

  if (url.username || url.password || authority.includes("@")) {
    throw indexingConfigurationError("credentials are not allowed");
  }
  if (hasExplicitPort(authority)) {
    throw indexingConfigurationError("ports are not allowed");
  }
  if (
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    rawSiteUrl.includes("?") ||
    rawSiteUrl.includes("#")
  ) {
    throw indexingConfigurationError("paths, queries, and hashes are not allowed");
  }

  const hostname = url.hostname.toLowerCase();
  if (!hostname || hostname.endsWith(".")) {
    throw indexingConfigurationError("the hostname must be canonical");
  }
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    isIpLiteral(hostname)
  ) {
    throw indexingConfigurationError("local and IP hosts are not allowed");
  }
  if (
    PREVIEW_HOST_SUFFIXES.some((suffix) => isHostOrSubdomain(hostname, suffix))
  ) {
    throw indexingConfigurationError("hosted preview domains are not allowed");
  }
  if (
    RESERVED_DOMAIN_SUFFIXES.some((suffix) =>
      isHostOrSubdomain(hostname, suffix),
    ) ||
    RESERVED_HOST_SUFFIXES.some((suffix) => isHostOrSubdomain(hostname, suffix))
  ) {
    throw indexingConfigurationError("reserved domains are not allowed");
  }
  if (!hostname.includes(".")) {
    throw indexingConfigurationError("a public custom hostname is required");
  }
}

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
  if (indexSite) {
    assertIndexableProductionOrigin(configuredSiteUrl);
  }

  return siteUrl;
}
