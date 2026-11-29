// ─── Event schema ─────────────────────────────────────────────────────────────
// Every custom event the site sends, defined once. `track()` only accepts these names,
// with these properties, so a typo is a compile error rather than a silently lost event.
// Page views are automatic in both tools and are not listed here.
export type AnalyticsEvents = {
  /** A "read the case study" link was clicked. */
  case_study_opened: { project: "voidauto"; from: "home" };
  /** The contact form was accepted by the API. */
  contact_submitted: Record<string, never>;
  /** The contact form failed; `reason` says why. */
  contact_failed: { reason: "validation" | "rate_limited" | "network" };
  /** The email address or GitHub link was clicked. */
  outbound_clicked: { target: "email" | "github" };
  /** The résumé PDF link was clicked; `from` says where on the site. */
  resume_downloaded: { from: "header" | "contact" };
};

export type AnalyticsEvent = keyof AnalyticsEvents;

// Events that also go to Google Analytics; mark them as key events in GA4.
const GA_EVENTS: AnalyticsEvent[] = ["contact_submitted", "case_study_opened", "resume_downloaded"];

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// ─── Setup ────────────────────────────────────────────────────────────────────
// PostHog runs for everyone but stores nothing on the visitor's device (memory only, no cookies),
// so each visit counts on its own. Google Analytics sets cookies, so it loads only after consent.
//
// PostHog's library is large (~126 KB compressed). Loading it up front blocked the page for
// ~0.8 s on a mid-range phone, so it is downloaded only after the page has loaded and the
// browser is idle. Events tracked before then wait in `queue` and are sent once it's ready.
// The "slim" build leaves out add-ons this site doesn't use (heatmaps, surveys, recording...),
// so there is less JavaScript to download and run.
type PostHogClient = typeof import("posthog-js/dist/module.slim").default;
let posthog: PostHogClient | null = null;
const queue: [AnalyticsEvent, object][] = [];

export function initAnalytics() {
  if (POSTHOG_KEY) whenIdleAfterLoad(loadPostHog);
  if (getConsent() === "granted") loadGoogleAnalytics();
}

function whenIdleAfterLoad(run: () => void) {
  const idle = () =>
    "requestIdleCallback" in window ? requestIdleCallback(run, { timeout: 3000 }) : setTimeout(run, 1500);
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}

async function loadPostHog() {
  try {
    const { default: client } = await import("posthog-js/dist/module.slim");
    client.init(POSTHOG_KEY!, {
      api_host: POSTHOG_HOST,
      defaults: "2026-05-30", // includes page views on client-side navigation
      persistence: "memory",
      // Only page views, autocaptured clicks and our own events are used.
      // These add-ons each download and run extra code, so they stay off.
      disable_session_recording: true,
      disable_surveys: true,
      disable_web_experiments: true,
      advanced_disable_flags: true, // no feature flags on this site, so skip that request
      capture_heatmaps: false,
      capture_dead_clicks: false,
      capture_performance: false,
      capture_exceptions: false,
    });
    posthog = client;
    for (const [event, props] of queue.splice(0)) client.capture(event, props);
  } catch {
    // Blocked by an ad blocker or offline: carry on without PostHog.
  }
}

/** Send one event to every analytics tool that is switched on. Never throws. */
export function track<E extends AnalyticsEvent>(event: E, props: AnalyticsEvents[E]) {
  try {
    if (POSTHOG_KEY) {
      if (posthog) posthog.capture(event, props);
      else queue.push([event, props]);
    }
    if (window.gtag && GA_EVENTS.includes(event)) window.gtag("event", event, props);
  } catch {
    // Analytics must never break the page.
  }
}

// ─── Consent (Google Analytics only) ──────────────────────────────────────────
const CONSENT_KEY = "analytics-consent";
export type Consent = "granted" | "denied";

export function getConsent(): Consent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Private mode etc.: the choice just won't be remembered.
  }
  if (value === "granted") loadGoogleAnalytics();
}

let gaLoaded = false;
function loadGoogleAnalytics() {
  if (!GA_ID || gaLoaded) return;
  gaLoaded = true;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag expects the real `arguments` object, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID); // GA4 counts page views itself, including client-side navigation
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}
