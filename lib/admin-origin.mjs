// Both production domains are explicitly assigned to this portfolio.
// Never accept wildcard subdomains, a missing Origin, or untrusted forwarded headers.
const PORTFOLIO_ORIGINS = ["https://www.ariyan.app", "https://ariyan.app"];

export function isTrustedAdminOrigin(origin, configuredOrigin) {
  if (typeof origin !== "string" || !origin) return false;
  const configured = configuredOrigin.trim().replace(/\/$/, "");
  if (origin === configured) return true;
  return PORTFOLIO_ORIGINS.includes(configured) && PORTFOLIO_ORIGINS.includes(origin);
}

export function isJsonRequest(contentType) {
  return typeof contentType === "string" &&
    contentType.split(";", 1)[0].trim().toLowerCase() === "application/json";
}
