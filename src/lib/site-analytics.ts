export const measurementId = "G-E2HXJ4XWH9";
export const analyticsPreferenceKey = "kimsfoam.analytics.v1";
export const analyticsChangeEvent = "kimsfoam:analytics-preference";
export const analyticsSettingsEvent = "kimsfoam:analytics-settings";

type Preference = "allow" | "deny" | "unset";
type AnalyticsEvent = "phone_click" | "project_link_click" | "generate_lead";
const disableField = "ga-disable-G-E2HXJ4XWH9" as const;
type GoogleWindow = Window &
  {
    [disableField]?: boolean;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };

const paths = new Set(["/home", "/project", "/contact", "/team", "/support"]);
const origins = new Set(["https://www.kimsfoam.com", "https://kimsfoam.com"]);
const sources = new Set(["jiseong_cafe", "naver_blog", "naver_search_ad", "naver_search", "instagram", "google"]);
const media = new Set(["referral", "paid_search", "organic", "social", "banner", "cpc"]);
const campaigns = new Set(["kimsfoam_site", "kimsfoam_search"]);

let configured = false;
let eligible = false;
let volatilePreference: Preference = "unset";
let lastPage = "";
let previousPage = "";

export function getAnalyticsPreference(): Preference {
  if (typeof window === "undefined") return "unset";
  try {
    const v = window.localStorage.getItem(analyticsPreferenceKey);
    return v === "allow" || v === "deny" ? v : volatilePreference;
  } catch {
    return "unset";
  }
}

export function setAnalyticsPreference(value: "allow" | "deny") {
  volatilePreference = value;
  try {
    window.localStorage.setItem(analyticsPreferenceKey, value);
  } catch {}
  const target = window as GoogleWindow;
  target[disableField] = value === "deny";
  if (configured) {
    target.gtag?.("consent", "update", { analytics_storage: value === "allow" ? "granted" : "denied" });
  }
  if (value === "deny") {
    lastPage = "";
    previousPage = "";
    // Clear cookies set by this site for Analytics, leaving sign-in and service cookies alone.
    for (const piece of document.cookie.split(";")) {
      const key = piece.split("=")[0]?.trim();
      if (key === "_ga" || key?.startsWith("_ga_")) {
        document.cookie = key + "=; Max-Age=0; Path=/; SameSite=Lax";
        document.cookie = key + "=; Max-Age=0; Path=/; Domain=kimsfoam.com; SameSite=Lax";
      }
    }
  }
  window.dispatchEvent(new Event(analyticsChangeEvent));
}

export function isAnalyticsPage(path: string) {
  return paths.has(path);
}

export function sanitizeAnalyticsLocation(value: string): string | null {
  try {
    const url = new URL(value);
    if (!origins.has(url.origin) || !paths.has(url.pathname)) return null;
    const out = new URL(url.pathname, url.origin);
    const source = url.searchParams.get("utm_source");
    const medium = url.searchParams.get("utm_medium");
    const campaign = url.searchParams.get("utm_campaign");
    const isNaverPowerlink = url.searchParams.getAll("n_campaign_type").join(",") === "1";
    if (source && sources.has(source)) {
      out.searchParams.set("utm_source", source);
      if (medium && media.has(medium)) out.searchParams.set("utm_medium", medium);
      if (campaign && campaigns.has(campaign)) out.searchParams.set("utm_campaign", campaign);
    } else if (isNaverPowerlink) {
      // Convert Naver's Powerlink flag to fixed labels. Do not forward search text, IDs, or raw query parameters.
      out.searchParams.set("utm_source", "naver_search_ad");
      out.searchParams.set("utm_medium", "cpc");
      out.searchParams.set("utm_campaign", "kimsfoam_search");
    }
    return out.toString();
  } catch {
    return null;
  }
}

function safeReferrer(): string {
  try {
    const referrer = new URL(document.referrer);
    return referrer.protocol === "https:" || referrer.protocol === "http:"
      ? referrer.origin + "/"
      : "";
  } catch {
    return "";
  }
}

export function setAnalyticsEligible(active: boolean) {
  eligible = active;
  const target = window as GoogleWindow;
  target[disableField] = !active;
  if (!active) { lastPage = ""; previousPage = ""; }
}

function analyticsContext() {
  if (typeof window === "undefined" || !eligible || getAnalyticsPreference() !== "allow") return null;
  const target = window as GoogleWindow;
  const page = sanitizeAnalyticsLocation(target.location.href);
  return page ? { target, page } : null;
}

export function recordAnalyticsPage() {
  const context = analyticsContext();
  if (!context || context.page === lastPage) return;
  const { target, page } = context;
  if (!configured) {
    target[disableField] = false;
    target.dataLayer ??= [];
    target.gtag ??= function () {
      // The Google tag expects an arguments object, as provided by its standard snippet.
      // eslint-disable-next-line prefer-rest-params
      target.dataLayer?.push(arguments);
    };
    target.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    target.gtag("js", new Date());
    target.gtag("config", measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: page,
      page_referrer: safeReferrer(),
    });
    configured = true;
  }
  target.gtag?.("event", "page_view", {
    send_to: measurementId,
    page_location: page,
    page_referrer: previousPage || safeReferrer(),
    page_title: "Kimsfoam " + new URL(page).pathname,
  });
  if (lastPage !== page) {
    previousPage = page;
    lastPage = page;
  }
}

export function trackSiteEvent(event: AnalyticsEvent) {
  const context = analyticsContext();
  if (!context || !configured) return;
  const { target, page } = context;
  target.gtag?.("event", event, {
    send_to: measurementId,
    page_location: page,
    page_referrer: safeReferrer(),
    page_title: "Kimsfoam " + new URL(page).pathname,
  });
}

export function classifyAnalyticsLink(href: string, location: string): AnalyticsEvent | null {
  if (href.startsWith("tel:")) return "phone_click";
  try {
    const url = new URL(href, location);
    if (!origins.has(url.origin)) return null;
    return url.pathname === "/project" ||
      (url.pathname === "/home" && url.hash === "#home-project-gallery")
      ? "project_link_click"
      : null;
  } catch {
    return null;
  }
}
