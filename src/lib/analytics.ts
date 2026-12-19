export type PortfolioEventType = "contact_click" | "cta_click" | "project_open" | "lead_submit";

type PortfolioEvent = {
  eventType: PortfolioEventType;
  target: string;
  location: string;
};

// Public browser credentials for the dedicated analytics project. RLS permits inserts only.
const supabaseUrl = "https://gfzmtomguojwfdbflolx.supabase.co";
const supabasePublishableKey = "sb_publishable_9JTLWlok2XIH-TL-fcg-Eg_lMeSpcx-";
const recentEvents = new Map<string, number>();
const DEDUPE_WINDOW_MS = 500;

// Marketing measurement is opt-in and independent of existing first-party analytics.
const META_PIXEL_ID = "999584562764095";
const CONSENT_KEY = "portfolio_marketing_consent_v1";
export type MarketingConsent = "accepted" | "rejected" | "unset";

type Pixel = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Pixel;
  loaded: boolean;
  version: string;
};
type PixelWindow = Window & { fbq?: Pixel; _fbq?: Pixel };
let marketingAllowed = false;
let pixelInitialized = false;
let lastPage: string | undefined;

export function readMarketingConsent(): MarketingConsent {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "rejected" ? value : "unset";
  } catch {
    return "unset";
  }
}

export function saveMarketingConsent(value: Exclude<MarketingConsent, "unset">) {
  try { window.localStorage.setItem(CONSENT_KEY, value); } catch { /* Session-only choice. */ }
  applyMarketingConsent(value);
}

function loadMetaPixel(): Pixel {
  const w = window as PixelWindow;
  if (w.fbq) return w.fbq;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod.apply(fbq, args);
    else fbq.queue.push(args);
  } as Pixel;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  w.fbq = fbq;
  w._fbq = fbq;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  return fbq;
}

export function applyMarketingConsent(value: MarketingConsent) {
  const w = window as PixelWindow;
  marketingAllowed = value === "accepted";
  if (!marketingAllowed) {
    lastPage = undefined;
    if (pixelInitialized) w.fbq?.("consent", "revoke");
    return;
  }
  const fbq = loadMetaPixel();
  fbq("consent", "grant");
  if (!pixelInitialized) {
    fbq("set", "autoConfig", false, META_PIXEL_ID);
    fbq("init", META_PIXEL_ID);
    pixelInitialized = true;
  }
}

function trackMetaEvent(event: string, data?: Record<string, string>, custom = false) {
  if (!marketingAllowed || !pixelInitialized) return;
  (window as PixelWindow).fbq?.(custom ? "trackSingleCustom" : "trackSingle", META_PIXEL_ID, event, data ?? {});
}

export function trackMetaPage(path: string) {
  if (!marketingAllowed || path === lastPage) return;
  lastPage = path;
  trackMetaEvent("PageView");
  if (path.startsWith("/case/")) {
    trackMetaEvent("ViewContent", { content_name: path.slice(6), content_type: "portfolio_case" });
  }
}

function trackMetaPortfolioEvent({ eventType, target, location }: PortfolioEvent) {
  if (eventType === "lead_submit") {
    trackMetaEvent("Lead", { content_name: "Pedido de orçamento", placement: location });
  } else if (eventType === "contact_click") {
    if (["whatsapp", "booking", "email"].includes(target)) {
      trackMetaEvent("Contact", { contact_method: target, placement: location });
    } else {
      trackMetaEvent("SocialClick", { channel: target, placement: location }, true);
    }
  } else if (eventType === "project_open") {
    trackMetaEvent("ProjectClick", { project: target, placement: location }, true);
  } else {
    trackMetaEvent("PortfolioCTA", { target, placement: location }, true);
  }
}

function getReferrerHost() {
  if (typeof document === "undefined" || !document.referrer) return null;

  try {
    return new URL(document.referrer).hostname;
  } catch {
    return null;
  }
}

const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
type Attribution = Partial<Record<(typeof utmKeys)[number], string>> & {referrer_host?: string | null};
let attribution: Attribution = {};
let attributionLoaded = false;

function getAttribution(): Attribution {
  if (attributionLoaded) return attribution;
  attributionLoaded = true;
  // Only use allowlisted campaign parameters, never the full URL or personal form fields.
  const params = new URLSearchParams(window.location.search);
  try {
    const saved = JSON.parse(sessionStorage.getItem("portfolio_attribution_v1") || "{}");
    for (const key of utmKeys) if (typeof saved[key] === "string") attribution[key] = saved[key].slice(0,200);
    if (typeof saved.referrer_host === "string") attribution.referrer_host = saved.referrer_host.slice(0,253);
  } catch { /* Attribution can work without storage. */ }
  if (utmKeys.some(key => params.has(key))) {
    attribution = {};
    for (const key of utmKeys) {
      const value = params.get(key)?.trim();
      if (value && /^[\p{L}\p{N} ._+:/-]{1,200}$/u.test(value)) attribution[key] = value;
    }
  }
  const referrer = getReferrerHost();
  if (referrer && referrer !== window.location.hostname) attribution.referrer_host = referrer.slice(0,253);
  try { sessionStorage.setItem("portfolio_attribution_v1", JSON.stringify(attribution)); } catch { /* No storage. */ }
  return attribution;
}

export function capturePortfolioAttribution() { getAttribution(); }

export async function submitPortfolioLead(input: {name: string; whatsapp: string; segment: string; plan: string | null}) {
  const response = await fetch(supabaseUrl + "/rest/v1/portfolio_leads", {
    method: "POST",
    headers: {apikey: supabasePublishableKey, "Content-Type": "application/json", Prefer: "return=minimal"},
    body: JSON.stringify({...input, ...getAttribution(), contact_consent: true, consent_version: "v1"}),
  });
  if (!response.ok) throw new Error("Lead submission failed: " + response.status);
}

export function trackPortfolioEvent({ eventType, target, location }: PortfolioEvent) {
  if (typeof window === "undefined") return;

  const path = `${window.location.pathname}${window.location.hash}`;
  const eventKey = `${eventType}:${target}:${location}:${path}`;
  const now = Date.now();
  const lastTrackedAt = recentEvents.get(eventKey) ?? 0;

  if (now - lastTrackedAt < DEDUPE_WINDOW_MS) return;
  recentEvents.set(eventKey, now);

  try {
    trackMetaPortfolioEvent({ eventType, target, location });
  } catch (error) {
    console.warn("[portfolio analytics] Pixel event failed:", error);
  }

  const payload = {
    event_type: eventType,
    target,
    location,
    path,
    referrer_host: getReferrerHost(),
    ...getAttribution(),
  };

  void fetch(`${supabaseUrl}/rest/v1/portfolio_events`, {
    method: "POST",
    keepalive: true,
    headers: {
      apikey: supabasePublishableKey,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(payload),
  }).then((response) => {
    if (!response.ok) console.warn("[portfolio analytics] Event rejected:", response.status);
  }).catch((error: unknown) => {
    console.warn("[portfolio analytics] Event request failed:", error);
  });
}

const VISITOR_KEY = "portfolio_visitor_v1";
const IGNORE_KEY = "portfolio_ignore_visits";
const productionHost = "portfolio-luiz-felipe-rust.vercel.app";
const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// The database deduplicates visits across tabs, reloads and route changes.
export function observePortfolioVisits(allowed: boolean) {
  try {
    const choice = new URLSearchParams(window.location.search).get("ignorar_visitas");
    if (choice === "1") localStorage.setItem(IGNORE_KEY, "1");
    if (choice === "0") localStorage.removeItem(IGNORE_KEY);
    if (!allowed) localStorage.removeItem(VISITOR_KEY);
    if (!allowed || localStorage.getItem(IGNORE_KEY)) return;
  } catch { return; } // Without storage a reload would look like another visitor.

  const host = window.location.hostname;
  if (!window.isSecureContext || host === "localhost" || host === "127.0.0.1" ||
      (host.endsWith(".vercel.app") && host !== productionHost)) return;

  let lastSent = "";
  function record() {
    if (document.visibilityState !== "visible") return;
    try {
      if (localStorage.getItem(IGNORE_KEY)) return;
      let id = localStorage.getItem(VISITOR_KEY);
      if (!id || !uuidV4.test(id)) {
        id = crypto.randomUUID();
        localStorage.setItem(VISITOR_KEY, id);
      }
      const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format();
      if (lastSent === day) return;
      lastSent = day;
      void fetch(supabaseUrl + "/rest/v1/rpc/record_portfolio_visit", {
        method: "POST",
        keepalive: true,
        referrerPolicy: "no-referrer",
        headers: { apikey: supabasePublishableKey, "Content-Type": "application/json" },
        body: JSON.stringify({ browser_id: id }),
      }).then(response => { if (!response.ok) lastSent = ""; })
        .catch(() => { lastSent = ""; });
    } catch { /* Analytics must never interrupt navigation. */ }
  }
  record();
  document.addEventListener("visibilitychange", record);
  window.addEventListener("online", record);
  return () => {
    document.removeEventListener("visibilitychange", record);
    window.removeEventListener("online", record);
  };
}
