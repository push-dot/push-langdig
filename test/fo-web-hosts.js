// Copy of fo-web src/shared/config/hosts.ts at be609b6 (types removed). That commit is not on GitHub yet:
// once it is, take it through scripts/sync-texts.mjs instead.
const SITE_ORIGIN = "https://push.devcyjoon.tech";
const sideOf = (hostname) => hostname.startsWith("personal.") ? "personal" : hostname.startsWith("company.") ? "company" : null;
const MAIN_SITE_PATH = /^\/(terms|privacy|paid-terms|privacy-consent|marketing-consent|support|invite)(\/|$)/i;
const COMPANY_PATH = /^\/(employer|invites)(\/|$)/i;
const PERSONAL_PATH = /^\/applications\//i;
const SIGN_IN_PATH = /^\/(login|signup)\/*$/i;
const MY_PATH = /^\/me\/*$/i;
const PERSONAL_TABS = ["profile", "documents", "links"];
const PERSONAL_CHIPS = ["applications", "calendar"];
const sideFor = ({ pathname, searchParams }) => {
  if (COMPANY_PATH.test(pathname)) return "company";
  if (PERSONAL_PATH.test(pathname)) return "personal";
  if (MY_PATH.test(pathname)) {
    if (searchParams.get("tab") === "company") return "company";
    return PERSONAL_TABS.includes(searchParams.get("tab") ?? "") || PERSONAL_CHIPS.includes(searchParams.get("chip") ?? "") ? "personal" : null;
  }
  if (!SIGN_IN_PATH.test(pathname)) return null;
  const accountType = searchParams.get("accountType");
  return accountType === "EMPLOYER" ? "company" : accountType === "PERSONAL" ? "personal" : null;
};
const baseHost = (url) => url.host.slice(url.host.indexOf(".") + 1);
const sideOrigin = (url, side) => `${url.protocol}//${side}.${baseHost(url)}`;
const hostMove = (url) => {
  const side = sideOf(url.hostname);
  if (!side) return null;
  const rest = `${url.pathname}${url.search}`;
  if (MAIN_SITE_PATH.test(url.pathname)) return `${url.protocol}//${baseHost(url)}${rest}`;
  const to = sideFor(url);
  return to && to !== side ? `${sideOrigin(url, to)}${rest}` : null;
};
const pageOrigin = (url, path = "/") => {
  if (!sideOf(url.hostname)) return SITE_ORIGIN;
  return path.startsWith("/postings/") ? sideOrigin(url, "personal") : url.origin;
};
const hostHref = (path) => typeof window === "undefined" ? path : hostMove(new URL(path, window.location.origin)) ?? path;
const currentSide = () => typeof window === "undefined" ? null : sideOf(window.location.hostname);
export {
  currentSide,
  hostHref,
  hostMove,
  pageOrigin,
  sideOf,
  sideOrigin
};
